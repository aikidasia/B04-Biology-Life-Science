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

  // ../tmp/pf-build-phaser-shim-LIU1EH/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-LIU1EH/phaser-global-shim.cjs"(exports, module) {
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
    sfx = null;
    unlocked = false;
    muted = false;
    unlockAndStartBgm() {
      if (this.unlocked) {
        if (this.bgm && !this.bgm.playing() && !this.muted) {
          this.bgm.play();
        }
        return;
      }
      this.unlocked = true;
      this.bgm = new import_howler.Howl({
        src: ["assets/audio/manor_theme.mp3"],
        loop: true,
        volume: 0.32,
        html5: false
      });
      this.sfx = {
        pin: new import_howler.Howl({ src: ["assets/audio/sfx_pin.wav"], volume: 0.58 }),
        inspect: new import_howler.Howl({ src: ["assets/audio/sfx_inspect.wav"], volume: 0.45 }),
        nudge: new import_howler.Howl({ src: ["assets/audio/sfx_nudge.wav"], volume: 0.55 }),
        reshuffle: new import_howler.Howl({ src: ["assets/audio/sfx_reshuffle.wav"], volume: 0.52 }),
        solved: new import_howler.Howl({ src: ["assets/audio/sfx_solved.wav"], volume: 0.65 }),
        gameover: new import_howler.Howl({ src: ["assets/audio/sfx_gameover.wav"], volume: 0.55 })
      };
      import_howler.Howler.mute(this.muted);
      if (!this.muted) {
        this.bgm.play();
      }
    }
    playSfx(name) {
      if (!this.unlocked || this.muted || !this.sfx) return;
      const sound = this.sfx[name];
      if (sound) {
        sound.play();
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

  // src/data/cases.ts
  var TRAIT_CASES = [
    {
      id: "colorblindness",
      roman: "I",
      title: "Red-Green Colorblindness",
      traitName: "Colorblindness",
      mode: "x_linked_recessive",
      alleleDominant: "X^C",
      alleleRecessive: "X^c",
      isXLinked: true,
      variants: [
        {
          variantId: "cb_a",
          targetNodeId: "IV-2",
          targetQuestion: "Probability unaffected daughter IV-2 is a carrier?",
          correctProbability: 50,
          modeNudge: "Notice how unaffected parents have affected sons in every branch, while daughters remain unaffected \u2014 a hallmark of X-linked recessive inheritance via carrier mothers.",
          probNudge: "Trace III-2: she is unaffected but has affected son IV-1 with unaffected father III-3 (X^C Y). So III-2 must be X^C X^c, giving daughter IV-2 a 50% chance to inherit X^c.",
          solvedSummary: "X-Linked Recessive! Because affected son IV-1 inherited X^c from unaffected mother III-2 (X^C X^c), her unaffected daughter IV-2 has a 50% chance of being a carrier (X^C X^c).",
          nodes: [
            {
              id: "I-1",
              name: "Lord Arthur",
              generation: 1,
              xNorm: 0.36,
              sex: "male",
              affected: false,
              genotype: "X^C Y",
              portraitFrame: 4,
              note: "Patriarch with normal color vision."
            },
            {
              id: "I-2",
              name: "Lady Beatrice",
              generation: 1,
              xNorm: 0.64,
              sex: "female",
              affected: false,
              genotype: "X^C X^c",
              portraitFrame: 0,
              canBeVeiled: true,
              startsVeiled: true,
              note: "Matriarch; unaffected, yet her son II-1 shows the trait."
            },
            {
              id: "II-1",
              name: "Charles",
              generation: 2,
              xNorm: 0.16,
              sex: "male",
              affected: true,
              genotype: "X^c Y",
              portraitFrame: 5,
              parents: ["I-1", "I-2"],
              note: "Eldest son; affected by red-green colorblindness."
            },
            {
              id: "II-2",
              name: "Eleanor",
              generation: 2,
              xNorm: 0.42,
              sex: "female",
              affected: false,
              genotype: "X^C X^c",
              portraitFrame: 1,
              parents: ["I-1", "I-2"],
              note: "Unaffected daughter who passed the trait onward."
            },
            {
              id: "II-3",
              name: "Edward",
              generation: 2,
              xNorm: 0.64,
              sex: "male",
              affected: false,
              genotype: "X^C Y",
              portraitFrame: 6,
              note: "Married into the manor; normal vision."
            },
            {
              id: "II-4",
              name: "Henry",
              generation: 2,
              xNorm: 0.86,
              sex: "male",
              affected: false,
              genotype: "X^C Y",
              portraitFrame: 7,
              parents: ["I-1", "I-2"],
              canBeVeiled: true,
              note: "Youngest son of Gen I; normal color vision."
            },
            {
              id: "III-1",
              name: "George",
              generation: 3,
              xNorm: 0.18,
              sex: "male",
              affected: true,
              genotype: "X^c Y",
              portraitFrame: 7,
              parents: ["II-2", "II-3"],
              note: "Affected son of unaffected parents II-2 and II-3."
            },
            {
              id: "III-2",
              name: "Clara",
              generation: 3,
              xNorm: 0.44,
              sex: "female",
              affected: false,
              genotype: "X^C X^c",
              portraitFrame: 2,
              parents: ["II-2", "II-3"],
              note: "Unaffected mother of Gen IV children."
            },
            {
              id: "III-3",
              name: "Oliver",
              generation: 3,
              xNorm: 0.66,
              sex: "male",
              affected: false,
              genotype: "X^C Y",
              portraitFrame: 5,
              note: "Unaffected father of Gen IV."
            },
            {
              id: "III-4",
              name: "Alice",
              generation: 3,
              xNorm: 0.86,
              sex: "female",
              affected: false,
              genotype: "X^C X^C",
              acceptableGenotypes: ["X^C X^C", "X^C X^c"],
              portraitFrame: 3,
              parents: ["II-2", "II-3"],
              canBeVeiled: true,
              startsVeiled: true,
              note: "Unaffected sister of Clara."
            },
            {
              id: "IV-1",
              name: "Thomas",
              generation: 4,
              xNorm: 0.42,
              sex: "male",
              affected: true,
              genotype: "X^c Y",
              portraitFrame: 7,
              parents: ["III-2", "III-3"],
              note: "Young heir; affected by colorblindness."
            },
            {
              id: "IV-2",
              name: "Violet",
              generation: 4,
              xNorm: 0.68,
              sex: "female",
              affected: false,
              genotype: "X^C X^c",
              acceptableGenotypes: ["X^C X^C", "X^C X^c"],
              portraitFrame: 3,
              parents: ["III-2", "III-3"],
              isTarget: true,
              note: "Target individual: unaffected daughter of III-2 and III-3."
            }
          ],
          marriages: [
            { partnerA: "I-1", partnerB: "I-2", children: ["II-1", "II-2", "II-4"] },
            { partnerA: "II-2", partnerB: "II-3", children: ["III-1", "III-2", "III-4"] },
            { partnerA: "III-2", partnerB: "III-3", children: ["IV-1", "IV-2"] }
          ]
        },
        {
          variantId: "cb_b",
          targetNodeId: "IV-2",
          targetQuestion: "Probability unaffected daughter IV-2 is a carrier?",
          correctProbability: 100,
          modeNudge: "Affected males never pass the trait to their sons, yet their unaffected daughters pass it to grandsons \u2014 classic X-linked recessive inheritance!",
          probNudge: "Inspect father III-3: he is an affected male (X^c Y). Every daughter receives her father\u2019s single X chromosome, so IV-2 must inherit X^c (100% carrier).",
          solvedSummary: "X-Linked Recessive! An affected father (III-3, X^c Y) passes his X^c chromosome to 100% of his daughters, making unaffected daughter IV-2 an obligate carrier (X^C X^c).",
          nodes: [
            {
              id: "I-1",
              name: "Lord Arthur",
              generation: 1,
              xNorm: 0.36,
              sex: "male",
              affected: true,
              genotype: "X^c Y",
              portraitFrame: 4,
              note: "Affected patriarch with colorblindness."
            },
            {
              id: "I-2",
              name: "Lady Beatrice",
              generation: 1,
              xNorm: 0.64,
              sex: "female",
              affected: false,
              genotype: "X^C X^C",
              portraitFrame: 0,
              canBeVeiled: true,
              note: "Unaffected matriarch from outside the manor."
            },
            {
              id: "II-1",
              name: "Henry",
              generation: 2,
              xNorm: 0.18,
              sex: "male",
              affected: false,
              genotype: "X^C Y",
              portraitFrame: 6,
              parents: ["I-1", "I-2"],
              canBeVeiled: true,
              startsVeiled: true,
              note: "Son of affected father I-1; unaffected because he inherited Y."
            },
            {
              id: "II-2",
              name: "Eleanor",
              generation: 2,
              xNorm: 0.44,
              sex: "female",
              affected: false,
              genotype: "X^C X^c",
              portraitFrame: 1,
              parents: ["I-1", "I-2"],
              note: "Unaffected daughter of affected father I-1."
            },
            {
              id: "II-3",
              name: "Edward",
              generation: 2,
              xNorm: 0.68,
              sex: "male",
              affected: false,
              genotype: "X^C Y",
              portraitFrame: 5,
              note: "Unaffected husband of Eleanor."
            },
            {
              id: "III-1",
              name: "George",
              generation: 3,
              xNorm: 0.18,
              sex: "male",
              affected: true,
              genotype: "X^c Y",
              portraitFrame: 7,
              parents: ["II-2", "II-3"],
              note: "Affected grandson via his carrier mother II-2."
            },
            {
              id: "III-2",
              name: "Clara",
              generation: 3,
              xNorm: 0.44,
              sex: "female",
              affected: false,
              genotype: "X^C X^C",
              acceptableGenotypes: ["X^C X^C", "X^C X^c"],
              portraitFrame: 2,
              parents: ["II-2", "II-3"],
              canBeVeiled: true,
              startsVeiled: true,
              note: "Unaffected daughter of II-2 and II-3."
            },
            {
              id: "III-3",
              name: "Frederick",
              generation: 3,
              xNorm: 0.68,
              sex: "male",
              affected: true,
              genotype: "X^c Y",
              portraitFrame: 5,
              note: "Affected husband who married Clara."
            },
            {
              id: "III-4",
              name: "Walter",
              generation: 3,
              xNorm: 0.86,
              sex: "male",
              affected: false,
              genotype: "X^C Y",
              portraitFrame: 6,
              parents: ["II-2", "II-3"],
              canBeVeiled: true,
              note: "Unaffected brother of Clara."
            },
            {
              id: "IV-1",
              name: "Thomas",
              generation: 4,
              xNorm: 0.44,
              sex: "male",
              affected: false,
              genotype: "X^C Y",
              portraitFrame: 7,
              parents: ["III-2", "III-3"],
              note: "Unaffected son of affected father III-3."
            },
            {
              id: "IV-2",
              name: "Violet",
              generation: 4,
              xNorm: 0.68,
              sex: "female",
              affected: false,
              genotype: "X^C X^c",
              portraitFrame: 3,
              parents: ["III-2", "III-3"],
              isTarget: true,
              note: "Target individual: unaffected daughter of affected father III-3."
            }
          ],
          marriages: [
            { partnerA: "I-1", partnerB: "I-2", children: ["II-1", "II-2"] },
            { partnerA: "II-2", partnerB: "II-3", children: ["III-1", "III-2", "III-4"] },
            { partnerA: "III-2", partnerB: "III-3", children: ["IV-1", "IV-2"] }
          ]
        }
      ]
    },
    {
      id: "tongue_rolling",
      roman: "II",
      title: "Tongue-Rolling",
      traitName: "Tongue-Rolling",
      mode: "autosomal_dominant",
      alleleDominant: "R",
      alleleRecessive: "r",
      isXLinked: false,
      variants: [
        {
          variantId: "tr_a",
          targetNodeId: "IV-2",
          targetQuestion: "Probability veiled child IV-2 inherits Tongue-Rolling?",
          correctProbability: 50,
          modeNudge: "Look at Gen II: two affected parents (II-2 and II-3) have an unaffected son (III-1). Two affected parents producing an unaffected child proves a Dominant trait, and equal sex ratios point to Autosomal Dominant.",
          probNudge: "Mother III-2 is affected and has an unaffected child IV-1 (rr), so III-2 must be heterozygous (Rr). Crossed with unaffected father III-3 (rr), each child has a 50% chance to inherit R.",
          solvedSummary: "Autosomal Dominant! Two affected parents (II-2 \xD7 II-3) had unaffected child III-1 (rr), proving dominance. Heterozygous III-2 (Rr) \xD7 III-3 (rr) gives IV-2 a 50% chance to roll their tongue.",
          nodes: [
            {
              id: "I-1",
              name: "Duke Reginald",
              generation: 1,
              xNorm: 0.36,
              sex: "male",
              affected: true,
              genotype: "Rr",
              portraitFrame: 4,
              note: "Affected patriarch who can roll his tongue."
            },
            {
              id: "I-2",
              name: "Duchess Martha",
              generation: 1,
              xNorm: 0.64,
              sex: "female",
              affected: false,
              genotype: "rr",
              portraitFrame: 0,
              canBeVeiled: true,
              note: "Unaffected matriarch (non-roller)."
            },
            {
              id: "II-1",
              name: "Margaret",
              generation: 2,
              xNorm: 0.16,
              sex: "female",
              affected: false,
              genotype: "rr",
              portraitFrame: 2,
              parents: ["I-1", "I-2"],
              canBeVeiled: true,
              startsVeiled: true,
              note: "Unaffected daughter of Gen I."
            },
            {
              id: "II-2",
              name: "Albert",
              generation: 2,
              xNorm: 0.42,
              sex: "male",
              affected: true,
              genotype: "Rr",
              portraitFrame: 5,
              parents: ["I-1", "I-2"],
              note: "Affected son who inherited the trait from I-1."
            },
            {
              id: "II-3",
              name: "Lydia",
              generation: 2,
              xNorm: 0.64,
              sex: "female",
              affected: true,
              genotype: "Rr",
              portraitFrame: 1,
              note: "Affected wife of Albert."
            },
            {
              id: "II-4",
              name: "Helena",
              generation: 2,
              xNorm: 0.86,
              sex: "female",
              affected: true,
              genotype: "Rr",
              portraitFrame: 3,
              parents: ["I-1", "I-2"],
              canBeVeiled: true,
              note: "Affected daughter of Gen I."
            },
            {
              id: "III-1",
              name: "Edmund",
              generation: 3,
              xNorm: 0.18,
              sex: "male",
              affected: false,
              genotype: "rr",
              portraitFrame: 6,
              parents: ["II-2", "II-3"],
              note: "Key clue: unaffected son born to two affected parents!"
            },
            {
              id: "III-2",
              name: "Beatrix",
              generation: 3,
              xNorm: 0.44,
              sex: "female",
              affected: true,
              genotype: "Rr",
              portraitFrame: 1,
              parents: ["II-2", "II-3"],
              note: "Affected mother of Gen IV."
            },
            {
              id: "III-3",
              name: "Julian",
              generation: 3,
              xNorm: 0.66,
              sex: "male",
              affected: false,
              genotype: "rr",
              portraitFrame: 7,
              note: "Unaffected husband of Beatrix."
            },
            {
              id: "III-4",
              name: "Philip",
              generation: 3,
              xNorm: 0.86,
              sex: "male",
              affected: true,
              genotype: "Rr",
              acceptableGenotypes: ["RR", "Rr"],
              portraitFrame: 5,
              parents: ["II-2", "II-3"],
              canBeVeiled: true,
              startsVeiled: true,
              note: "Affected brother of Beatrix."
            },
            {
              id: "IV-1",
              name: "Rose",
              generation: 4,
              xNorm: 0.42,
              sex: "female",
              affected: false,
              genotype: "rr",
              portraitFrame: 3,
              parents: ["III-2", "III-3"],
              note: "Unaffected daughter, proving mother III-2 carries r."
            },
            {
              id: "IV-2",
              name: "Sebastian",
              generation: 4,
              xNorm: 0.68,
              sex: "male",
              affected: false,
              genotype: "Rr",
              acceptableGenotypes: ["Rr", "rr"],
              portraitFrame: 7,
              parents: ["III-2", "III-3"],
              isTarget: true,
              hideTargetPhenotype: true,
              note: "Target heir (untested): predict chance of inheriting Tongue-Rolling."
            }
          ],
          marriages: [
            { partnerA: "I-1", partnerB: "I-2", children: ["II-1", "II-2", "II-4"] },
            { partnerA: "II-2", partnerB: "II-3", children: ["III-1", "III-2", "III-4"] },
            { partnerA: "III-2", partnerB: "III-3", children: ["IV-1", "IV-2"] }
          ]
        },
        {
          variantId: "tr_b",
          targetNodeId: "IV-2",
          targetQuestion: "Probability veiled child IV-2 is unaffected (rr)?",
          correctProbability: 25,
          modeNudge: "The trait appears in every generation in both sexes, and two affected parents (I-1 \xD7 I-2 and III-1 \xD7 III-2) have unaffected children \u2014 classic Autosomal Dominant!",
          probNudge: "Both affected parents III-1 and III-2 had unaffected daughter IV-1 (rr), proving both parents are Rr. A Punnett square of Rr \xD7 Rr yields a 25% chance of rr.",
          solvedSummary: "Autosomal Dominant! Both III-1 and III-2 must be Rr because they produced unaffected daughter IV-1 (rr), giving IV-2 a 25% probability of being unaffected (rr).",
          nodes: [
            {
              id: "I-1",
              name: "Duchess Martha",
              generation: 1,
              xNorm: 0.36,
              sex: "female",
              affected: true,
              genotype: "Rr",
              portraitFrame: 0,
              note: "Affected matriarch."
            },
            {
              id: "I-2",
              name: "Duke Reginald",
              generation: 1,
              xNorm: 0.64,
              sex: "male",
              affected: true,
              genotype: "Rr",
              portraitFrame: 4,
              note: "Affected patriarch."
            },
            {
              id: "II-1",
              name: "Edmund",
              generation: 2,
              xNorm: 0.16,
              sex: "male",
              affected: false,
              genotype: "rr",
              portraitFrame: 6,
              parents: ["I-1", "I-2"],
              note: "Unaffected son of two affected parents."
            },
            {
              id: "II-2",
              name: "Lydia",
              generation: 2,
              xNorm: 0.42,
              sex: "female",
              affected: true,
              genotype: "Rr",
              portraitFrame: 1,
              parents: ["I-1", "I-2"],
              note: "Affected daughter of Gen I."
            },
            {
              id: "II-3",
              name: "Albert",
              generation: 2,
              xNorm: 0.64,
              sex: "male",
              affected: false,
              genotype: "rr",
              portraitFrame: 5,
              canBeVeiled: true,
              note: "Unaffected husband of Lydia."
            },
            {
              id: "II-4",
              name: "Philip",
              generation: 2,
              xNorm: 0.86,
              sex: "male",
              affected: true,
              genotype: "Rr",
              acceptableGenotypes: ["RR", "Rr"],
              portraitFrame: 7,
              parents: ["I-1", "I-2"],
              canBeVeiled: true,
              startsVeiled: true,
              note: "Affected brother of Lydia."
            },
            {
              id: "III-1",
              name: "Julian",
              generation: 3,
              xNorm: 0.36,
              sex: "male",
              affected: true,
              genotype: "Rr",
              portraitFrame: 5,
              parents: ["II-2", "II-3"],
              note: "Affected son of Lydia and unaffected Albert."
            },
            {
              id: "III-2",
              name: "Beatrix",
              generation: 3,
              xNorm: 0.62,
              sex: "female",
              affected: true,
              genotype: "Rr",
              portraitFrame: 2,
              note: "Affected wife of Julian."
            },
            {
              id: "III-3",
              name: "Margaret",
              generation: 3,
              xNorm: 0.84,
              sex: "female",
              affected: false,
              genotype: "rr",
              portraitFrame: 3,
              parents: ["II-2", "II-3"],
              canBeVeiled: true,
              startsVeiled: true,
              note: "Unaffected sister of Julian."
            },
            {
              id: "IV-1",
              name: "Rose",
              generation: 4,
              xNorm: 0.36,
              sex: "female",
              affected: false,
              genotype: "rr",
              portraitFrame: 3,
              parents: ["III-1", "III-2"],
              note: "Unaffected daughter of two affected parents (III-1 \xD7 III-2)."
            },
            {
              id: "IV-2",
              name: "Sebastian",
              generation: 4,
              xNorm: 0.62,
              sex: "male",
              affected: false,
              genotype: "rr",
              acceptableGenotypes: ["RR", "Rr", "rr"],
              portraitFrame: 7,
              parents: ["III-1", "III-2"],
              isTarget: true,
              hideTargetPhenotype: true,
              note: "Target heir (untested): predict probability of being unaffected (rr)."
            }
          ],
          marriages: [
            { partnerA: "I-1", partnerB: "I-2", children: ["II-1", "II-2", "II-4"] },
            { partnerA: "II-2", partnerB: "II-3", children: ["III-1", "III-3"] },
            { partnerA: "III-1", partnerB: "III-2", children: ["IV-1", "IV-2"] }
          ]
        }
      ]
    },
    {
      id: "dimples_recessive",
      roman: "III",
      title: "Manor Dimples (Recessive Study)",
      traitName: "Recessive Dimples",
      mode: "autosomal_recessive",
      alleleDominant: "D",
      alleleRecessive: "d",
      isXLinked: false,
      variants: [
        {
          variantId: "dr_a",
          targetNodeId: "IV-2",
          targetQuestion: "Probability unaffected daughter IV-2 is a carrier (Dd)?",
          correctProbability: 100,
          modeNudge: "Unaffected parents (I-1 \xD7 I-2 and II-2 \xD7 II-3) have affected daughters (II-1 and III-1)! Unaffected parents having an affected child proves Recessive, and an affected daughter with an unaffected father rules out X-linked recessive.",
          probNudge: "Father III-2 is affected (dd) and must pass a recessive d allele to every child. Since IV-2 is unaffected, she must be heterozygous Dd \u2014 100% carrier!",
          solvedSummary: "Autosomal Recessive! Unaffected parents having affected daughters proves autosomal recessive inheritance. Affected father III-2 (dd) guarantees unaffected daughter IV-2 is 100% a carrier (Dd).",
          nodes: [
            {
              id: "I-1",
              name: "Baron Alistair",
              generation: 1,
              xNorm: 0.36,
              sex: "male",
              affected: false,
              genotype: "Dd",
              portraitFrame: 4,
              note: "Unaffected patriarch."
            },
            {
              id: "I-2",
              name: "Baroness Evelyn",
              generation: 1,
              xNorm: 0.64,
              sex: "female",
              affected: false,
              genotype: "Dd",
              portraitFrame: 0,
              note: "Unaffected matriarch."
            },
            {
              id: "II-1",
              name: "Genevieve",
              generation: 2,
              xNorm: 0.16,
              sex: "female",
              affected: true,
              genotype: "dd",
              portraitFrame: 2,
              parents: ["I-1", "I-2"],
              note: "Key clue: affected daughter born to two unaffected parents!"
            },
            {
              id: "II-2",
              name: "Theodore",
              generation: 2,
              xNorm: 0.42,
              sex: "male",
              affected: false,
              genotype: "Dd",
              portraitFrame: 5,
              parents: ["I-1", "I-2"],
              note: "Unaffected son of Gen I."
            },
            {
              id: "II-3",
              name: "Constance",
              generation: 2,
              xNorm: 0.64,
              sex: "female",
              affected: false,
              genotype: "Dd",
              portraitFrame: 1,
              canBeVeiled: true,
              note: "Unaffected wife of Theodore."
            },
            {
              id: "II-4",
              name: "Barnaby",
              generation: 2,
              xNorm: 0.86,
              sex: "male",
              affected: false,
              genotype: "DD",
              acceptableGenotypes: ["DD", "Dd"],
              portraitFrame: 6,
              parents: ["I-1", "I-2"],
              canBeVeiled: true,
              startsVeiled: true,
              note: "Unaffected brother of Theodore."
            },
            {
              id: "III-1",
              name: "Amelia",
              generation: 3,
              xNorm: 0.18,
              sex: "female",
              affected: true,
              genotype: "dd",
              portraitFrame: 3,
              parents: ["II-2", "II-3"],
              note: "Affected daughter of unaffected parents II-2 and II-3."
            },
            {
              id: "III-2",
              name: "Percival",
              generation: 3,
              xNorm: 0.44,
              sex: "male",
              affected: true,
              genotype: "dd",
              portraitFrame: 5,
              parents: ["II-2", "II-3"],
              note: "Affected father of Gen IV."
            },
            {
              id: "III-3",
              name: "Florence",
              generation: 3,
              xNorm: 0.66,
              sex: "female",
              affected: false,
              genotype: "DD",
              acceptableGenotypes: ["DD", "Dd"],
              portraitFrame: 1,
              note: "Unaffected mother of Gen IV."
            },
            {
              id: "III-4",
              name: "Harriet",
              generation: 3,
              xNorm: 0.86,
              sex: "female",
              affected: false,
              genotype: "Dd",
              acceptableGenotypes: ["DD", "Dd"],
              portraitFrame: 2,
              parents: ["II-2", "II-3"],
              canBeVeiled: true,
              startsVeiled: true,
              note: "Unaffected sister of Percival."
            },
            {
              id: "IV-1",
              name: "Lucas",
              generation: 4,
              xNorm: 0.42,
              sex: "male",
              affected: false,
              genotype: "Dd",
              portraitFrame: 7,
              parents: ["III-2", "III-3"],
              note: "Unaffected son of affected father III-2."
            },
            {
              id: "IV-2",
              name: "Cordelia",
              generation: 4,
              xNorm: 0.68,
              sex: "female",
              affected: false,
              genotype: "Dd",
              portraitFrame: 3,
              parents: ["III-2", "III-3"],
              isTarget: true,
              note: "Target individual: unaffected daughter of affected father III-2."
            }
          ],
          marriages: [
            { partnerA: "I-1", partnerB: "I-2", children: ["II-1", "II-2", "II-4"] },
            { partnerA: "II-2", partnerB: "II-3", children: ["III-1", "III-2", "III-4"] },
            { partnerA: "III-2", partnerB: "III-3", children: ["IV-1", "IV-2"] }
          ]
        },
        {
          variantId: "dr_b",
          targetNodeId: "IV-2",
          targetQuestion: "Probability veiled child IV-2 inherits the trait (dd)?",
          correctProbability: 25,
          modeNudge: "Look at III-1 and IV-1: unaffected parents produce affected daughters! That proves Autosomal Recessive inheritance.",
          probNudge: "Both unaffected parents III-2 and III-3 produced affected daughter IV-1 (dd), so both must be carriers (Dd). Cross Dd \xD7 Dd gives a 25% chance of dd.",
          solvedSummary: "Autosomal Recessive! Because unaffected parents III-2 and III-3 had affected child IV-1 (dd), both are carriers (Dd), giving veiled child IV-2 a 25% probability of inheriting dd.",
          nodes: [
            {
              id: "I-1",
              name: "Baron Alistair",
              generation: 1,
              xNorm: 0.36,
              sex: "male",
              affected: true,
              genotype: "dd",
              portraitFrame: 4,
              note: "Affected patriarch."
            },
            {
              id: "I-2",
              name: "Baroness Evelyn",
              generation: 1,
              xNorm: 0.64,
              sex: "female",
              affected: false,
              genotype: "DD",
              acceptableGenotypes: ["DD", "Dd"],
              portraitFrame: 0,
              canBeVeiled: true,
              note: "Unaffected matriarch."
            },
            {
              id: "II-1",
              name: "Constance",
              generation: 2,
              xNorm: 0.36,
              sex: "female",
              affected: false,
              genotype: "Dd",
              portraitFrame: 1,
              parents: ["I-1", "I-2"],
              note: "Unaffected daughter of affected father I-1."
            },
            {
              id: "II-2",
              name: "Theodore",
              generation: 2,
              xNorm: 0.62,
              sex: "male",
              affected: false,
              genotype: "Dd",
              portraitFrame: 5,
              note: "Unaffected husband of Constance."
            },
            {
              id: "II-3",
              name: "Barnaby",
              generation: 2,
              xNorm: 0.84,
              sex: "male",
              affected: false,
              genotype: "Dd",
              portraitFrame: 6,
              parents: ["I-1", "I-2"],
              canBeVeiled: true,
              startsVeiled: true,
              note: "Unaffected son of Gen I."
            },
            {
              id: "III-1",
              name: "Amelia",
              generation: 3,
              xNorm: 0.18,
              sex: "female",
              affected: true,
              genotype: "dd",
              portraitFrame: 2,
              parents: ["II-1", "II-2"],
              note: "Affected daughter of unaffected parents II-1 and II-2!"
            },
            {
              id: "III-2",
              name: "Percival",
              generation: 3,
              xNorm: 0.44,
              sex: "male",
              affected: false,
              genotype: "Dd",
              portraitFrame: 6,
              parents: ["II-1", "II-2"],
              note: "Unaffected father of Gen IV."
            },
            {
              id: "III-3",
              name: "Florence",
              generation: 3,
              xNorm: 0.68,
              sex: "female",
              affected: false,
              genotype: "Dd",
              portraitFrame: 3,
              note: "Unaffected mother of Gen IV."
            },
            {
              id: "IV-1",
              name: "Cordelia",
              generation: 4,
              xNorm: 0.44,
              sex: "female",
              affected: true,
              genotype: "dd",
              portraitFrame: 3,
              parents: ["III-2", "III-3"],
              note: "Affected daughter, proving both III-2 and III-3 are Dd."
            },
            {
              id: "IV-2",
              name: "Lucas",
              generation: 4,
              xNorm: 0.68,
              sex: "male",
              affected: false,
              genotype: "dd",
              acceptableGenotypes: ["DD", "Dd", "dd"],
              portraitFrame: 7,
              parents: ["III-2", "III-3"],
              isTarget: true,
              hideTargetPhenotype: true,
              note: "Target heir (untested): predict probability of inheriting dd."
            }
          ],
          marriages: [
            { partnerA: "I-1", partnerB: "I-2", children: ["II-1", "II-3"] },
            { partnerA: "II-1", partnerB: "II-2", children: ["III-1", "III-2"] },
            { partnerA: "III-2", partnerB: "III-3", children: ["IV-1", "IV-2"] }
          ]
        }
      ]
    },
    {
      id: "hemophilia",
      roman: "IV",
      title: "Royal Hemophilia",
      traitName: "Hemophilia",
      mode: "x_linked_recessive",
      alleleDominant: "X^H",
      alleleRecessive: "X^h",
      isXLinked: true,
      variants: [
        {
          variantId: "hm_a",
          targetNodeId: "IV-2",
          targetQuestion: "Probability unaffected daughter IV-2 is a carrier?",
          correctProbability: 100,
          modeNudge: "Only males are affected across four generations, always inheriting the trait through unaffected carrier mothers \u2014 classic X-linked recessive Royal Hemophilia.",
          probNudge: "Look at IV-2\u2019s father (III-1): he is an affected male (X^h Y). All daughters of an affected father inherit his X^h allele, so IV-2 has a 100% carrier probability.",
          solvedSummary: "X-Linked Recessive! Affected males transmit X^h to 100% of their daughters and 0% of their sons. Therefore IV-2 (daughter of affected III-1) is guaranteed to be a carrier (X^H X^h).",
          nodes: [
            {
              id: "I-1",
              name: "King Leopold",
              generation: 1,
              xNorm: 0.36,
              sex: "male",
              affected: false,
              genotype: "X^H Y",
              portraitFrame: 4,
              note: "Unaffected royal patriarch."
            },
            {
              id: "I-2",
              name: "Queen Adelaide",
              generation: 1,
              xNorm: 0.64,
              sex: "female",
              affected: false,
              genotype: "X^H X^h",
              portraitFrame: 0,
              canBeVeiled: true,
              startsVeiled: true,
              note: "Unaffected matriarch who carried the hemophilia allele."
            },
            {
              id: "II-1",
              name: "Prince Rupert",
              generation: 2,
              xNorm: 0.16,
              sex: "male",
              affected: true,
              genotype: "X^h Y",
              portraitFrame: 5,
              parents: ["I-1", "I-2"],
              note: "Affected prince in Generation II."
            },
            {
              id: "II-2",
              name: "Princess Helena",
              generation: 2,
              xNorm: 0.42,
              sex: "female",
              affected: false,
              genotype: "X^H X^h",
              portraitFrame: 1,
              parents: ["I-1", "I-2"],
              note: "Unaffected princess; mother of affected son III-1."
            },
            {
              id: "II-3",
              name: "Count Viktor",
              generation: 2,
              xNorm: 0.64,
              sex: "male",
              affected: false,
              genotype: "X^H Y",
              portraitFrame: 6,
              note: "Unaffected husband of Helena."
            },
            {
              id: "II-4",
              name: "Lady Sophie",
              generation: 2,
              xNorm: 0.86,
              sex: "female",
              affected: false,
              genotype: "X^H X^H",
              acceptableGenotypes: ["X^H X^H", "X^H X^h"],
              portraitFrame: 2,
              parents: ["I-1", "I-2"],
              canBeVeiled: true,
              note: "Unaffected sister of Helena."
            },
            {
              id: "III-1",
              name: "Lord Cedric",
              generation: 3,
              xNorm: 0.36,
              sex: "male",
              affected: true,
              genotype: "X^h Y",
              portraitFrame: 5,
              parents: ["II-2", "II-3"],
              note: "Affected son of Helena and Count Viktor."
            },
            {
              id: "III-2",
              name: "Lady Margot",
              generation: 3,
              xNorm: 0.62,
              sex: "female",
              affected: false,
              genotype: "X^H X^H",
              portraitFrame: 2,
              note: "Unaffected wife of Lord Cedric."
            },
            {
              id: "III-3",
              name: "Lord Tristan",
              generation: 3,
              xNorm: 0.84,
              sex: "male",
              affected: false,
              genotype: "X^H Y",
              portraitFrame: 7,
              parents: ["II-2", "II-3"],
              canBeVeiled: true,
              startsVeiled: true,
              note: "Unaffected brother of Cedric."
            },
            {
              id: "IV-1",
              name: "Master Leo",
              generation: 4,
              xNorm: 0.36,
              sex: "male",
              affected: false,
              genotype: "X^H Y",
              portraitFrame: 7,
              parents: ["III-1", "III-2"],
              note: "Unaffected son (inherited Y from his affected father)."
            },
            {
              id: "IV-2",
              name: "Lady Camille",
              generation: 4,
              xNorm: 0.62,
              sex: "female",
              affected: false,
              genotype: "X^H X^h",
              portraitFrame: 3,
              parents: ["III-1", "III-2"],
              isTarget: true,
              note: "Target individual: unaffected daughter of affected father III-1."
            }
          ],
          marriages: [
            { partnerA: "I-1", partnerB: "I-2", children: ["II-1", "II-2", "II-4"] },
            { partnerA: "II-2", partnerB: "II-3", children: ["III-1", "III-3"] },
            { partnerA: "III-1", partnerB: "III-2", children: ["IV-1", "IV-2"] }
          ]
        },
        {
          variantId: "hm_b",
          targetNodeId: "IV-2",
          targetQuestion: "Probability veiled son IV-2 inherits Hemophilia?",
          correctProbability: 50,
          modeNudge: "Affected sons appear in Gen II, III, and IV from unaffected parents \u2014 classic X-linked recessive transmission through carrier mothers.",
          probNudge: "Mother III-2 is a proven carrier (X^H X^h) because she has affected son IV-1 with unaffected father III-3 (X^H Y). Each son receives X^H or X^h from his mother: 50% chance!",
          solvedSummary: "X-Linked Recessive! Carrier mother III-2 (X^H X^h) has a 50% chance of passing X^h to her son IV-2, who inherits Y from unaffected father III-3.",
          nodes: [
            {
              id: "I-1",
              name: "King Leopold",
              generation: 1,
              xNorm: 0.36,
              sex: "male",
              affected: false,
              genotype: "X^H Y",
              portraitFrame: 4,
              note: "Unaffected patriarch."
            },
            {
              id: "I-2",
              name: "Queen Adelaide",
              generation: 1,
              xNorm: 0.64,
              sex: "female",
              affected: false,
              genotype: "X^H X^h",
              portraitFrame: 0,
              canBeVeiled: true,
              note: "Unaffected carrier matriarch."
            },
            {
              id: "II-1",
              name: "Princess Helena",
              generation: 2,
              xNorm: 0.22,
              sex: "female",
              affected: false,
              genotype: "X^H X^h",
              portraitFrame: 1,
              parents: ["I-1", "I-2"],
              note: "Unaffected daughter who carried the trait."
            },
            {
              id: "II-2",
              name: "Count Viktor",
              generation: 2,
              xNorm: 0.44,
              sex: "male",
              affected: false,
              genotype: "X^H Y",
              portraitFrame: 6,
              note: "Unaffected husband of Helena."
            },
            {
              id: "II-3",
              name: "Prince Rupert",
              generation: 2,
              xNorm: 0.68,
              sex: "male",
              affected: true,
              genotype: "X^h Y",
              portraitFrame: 5,
              parents: ["I-1", "I-2"],
              note: "Affected prince in Gen II."
            },
            {
              id: "II-4",
              name: "Prince Hugh",
              generation: 2,
              xNorm: 0.86,
              sex: "male",
              affected: false,
              genotype: "X^H Y",
              portraitFrame: 7,
              parents: ["I-1", "I-2"],
              canBeVeiled: true,
              startsVeiled: true,
              note: "Unaffected brother."
            },
            {
              id: "III-1",
              name: "Lord Cedric",
              generation: 3,
              xNorm: 0.18,
              sex: "male",
              affected: true,
              genotype: "X^h Y",
              portraitFrame: 5,
              parents: ["II-1", "II-2"],
              note: "Affected son of Helena."
            },
            {
              id: "III-2",
              name: "Lady Margot",
              generation: 3,
              xNorm: 0.44,
              sex: "female",
              affected: false,
              genotype: "X^H X^h",
              portraitFrame: 2,
              parents: ["II-1", "II-2"],
              note: "Unaffected mother of Gen IV."
            },
            {
              id: "III-3",
              name: "Lord Tristan",
              generation: 3,
              xNorm: 0.68,
              sex: "male",
              affected: false,
              genotype: "X^H Y",
              portraitFrame: 6,
              note: "Unaffected father of Gen IV."
            },
            {
              id: "IV-1",
              name: "Master Leo",
              generation: 4,
              xNorm: 0.44,
              sex: "male",
              affected: true,
              genotype: "X^h Y",
              portraitFrame: 7,
              parents: ["III-2", "III-3"],
              note: "Affected son, proving mother III-2 is a carrier."
            },
            {
              id: "IV-2",
              name: "Master Hugo",
              generation: 4,
              xNorm: 0.68,
              sex: "male",
              affected: false,
              genotype: "X^h Y",
              acceptableGenotypes: ["X^H Y", "X^h Y"],
              portraitFrame: 7,
              parents: ["III-2", "III-3"],
              isTarget: true,
              hideTargetPhenotype: true,
              note: "Target son (untested): predict probability of inheriting Hemophilia."
            }
          ],
          marriages: [
            { partnerA: "I-1", partnerB: "I-2", children: ["II-1", "II-3", "II-4"] },
            { partnerA: "II-1", partnerB: "II-2", children: ["III-1", "III-2"] },
            { partnerA: "III-2", partnerB: "III-3", children: ["IV-1", "IV-2"] }
          ]
        }
      ]
    },
    {
      id: "dimples_dominant",
      roman: "V",
      title: "Manor Dimples (Dominant Heirloom)",
      traitName: "Dominant Dimples",
      mode: "autosomal_dominant",
      alleleDominant: "D",
      alleleRecessive: "d",
      isXLinked: false,
      variants: [
        {
          variantId: "dd_a",
          targetNodeId: "IV-2",
          targetQuestion: "Probability veiled daughter IV-2 inherits Dimples?",
          correctProbability: 50,
          modeNudge: "Every generation displays dimples, and two affected parents (I-1 \xD7 I-2) had an unaffected daughter (II-1). That proves Autosomal Dominant inheritance \u2014 always trust the pedigree evidence!",
          probNudge: "Affected mother III-1 has an unaffected child IV-1 (dd), so III-1 is Dd. Crossed with unaffected father III-2 (dd), IV-2 has a 50% chance to inherit D.",
          solvedSummary: "Autosomal Dominant! Two affected parents (I-1 \xD7 I-2) produced unaffected child II-1 (dd), proving dominance. Mother III-1 (Dd) \xD7 father III-2 (dd) yields a 50% chance for IV-2.",
          nodes: [
            {
              id: "I-1",
              name: "Earl Sterling",
              generation: 1,
              xNorm: 0.36,
              sex: "male",
              affected: true,
              genotype: "Dd",
              portraitFrame: 4,
              note: "Affected patriarch with cheek dimples."
            },
            {
              id: "I-2",
              name: "Countess Nora",
              generation: 1,
              xNorm: 0.64,
              sex: "female",
              affected: true,
              genotype: "Dd",
              portraitFrame: 0,
              note: "Affected matriarch with cheek dimples."
            },
            {
              id: "II-1",
              name: "Sybil",
              generation: 2,
              xNorm: 0.16,
              sex: "female",
              affected: false,
              genotype: "dd",
              portraitFrame: 2,
              parents: ["I-1", "I-2"],
              note: "Key clue: unaffected daughter of two affected parents!"
            },
            {
              id: "II-2",
              name: "Gideon",
              generation: 2,
              xNorm: 0.42,
              sex: "male",
              affected: true,
              genotype: "Dd",
              portraitFrame: 5,
              parents: ["I-1", "I-2"],
              note: "Affected son of Gen I."
            },
            {
              id: "II-3",
              name: "Millicent",
              generation: 2,
              xNorm: 0.64,
              sex: "female",
              affected: false,
              genotype: "dd",
              portraitFrame: 1,
              canBeVeiled: true,
              note: "Unaffected wife of Gideon."
            },
            {
              id: "II-4",
              name: "Rosalind",
              generation: 2,
              xNorm: 0.86,
              sex: "female",
              affected: true,
              genotype: "Dd",
              acceptableGenotypes: ["DD", "Dd"],
              portraitFrame: 3,
              parents: ["I-1", "I-2"],
              canBeVeiled: true,
              startsVeiled: true,
              note: "Affected sister of Gideon."
            },
            {
              id: "III-1",
              name: "Audrey",
              generation: 3,
              xNorm: 0.36,
              sex: "female",
              affected: true,
              genotype: "Dd",
              portraitFrame: 1,
              parents: ["II-2", "II-3"],
              note: "Affected daughter of Gideon and unaffected Millicent."
            },
            {
              id: "III-2",
              name: "Quentin",
              generation: 3,
              xNorm: 0.62,
              sex: "male",
              affected: false,
              genotype: "dd",
              portraitFrame: 6,
              note: "Unaffected husband of Audrey."
            },
            {
              id: "III-3",
              name: "Desmond",
              generation: 3,
              xNorm: 0.84,
              sex: "male",
              affected: false,
              genotype: "dd",
              portraitFrame: 7,
              parents: ["II-2", "II-3"],
              canBeVeiled: true,
              startsVeiled: true,
              note: "Unaffected brother of Audrey."
            },
            {
              id: "IV-1",
              name: "jasper",
              generation: 4,
              xNorm: 0.36,
              sex: "male",
              affected: false,
              genotype: "dd",
              portraitFrame: 7,
              parents: ["III-1", "III-2"],
              note: "Unaffected son of Audrey and Quentin."
            },
            {
              id: "IV-2",
              name: "Iris",
              generation: 4,
              xNorm: 0.62,
              sex: "female",
              affected: false,
              genotype: "Dd",
              acceptableGenotypes: ["Dd", "dd"],
              portraitFrame: 3,
              parents: ["III-1", "III-2"],
              isTarget: true,
              hideTargetPhenotype: true,
              note: "Target daughter (untested): predict probability of inheriting Dimples."
            }
          ],
          marriages: [
            { partnerA: "I-1", partnerB: "I-2", children: ["II-1", "II-2", "II-4"] },
            { partnerA: "II-2", partnerB: "II-3", children: ["III-1", "III-3"] },
            { partnerA: "III-1", partnerB: "III-2", children: ["IV-1", "IV-2"] }
          ]
        },
        {
          variantId: "dd_b",
          targetNodeId: "IV-2",
          targetQuestion: "Probability unaffected daughter IV-2 carries the dominant allele?",
          correctProbability: 0,
          modeNudge: "Affected parents II-1 and II-2 have unaffected son III-1, proving a Dominant trait. Because both sexes transmit it equally, it is Autosomal Dominant.",
          probNudge: "In an Autosomal Dominant trait, anyone who carries even one dominant allele (D) expresses the trait. Since IV-2 is unaffected, she must be dd \u2014 0% chance of carrying D!",
          solvedSummary: "Autosomal Dominant! Unaffected individuals in a dominant pedigree cannot be silent carriers \u2014 IV-2 must be dd, giving a 0% probability of carrying the dominant allele.",
          nodes: [
            {
              id: "I-1",
              name: "Countess Nora",
              generation: 1,
              xNorm: 0.36,
              sex: "female",
              affected: true,
              genotype: "Dd",
              portraitFrame: 0,
              note: "Affected matriarch."
            },
            {
              id: "I-2",
              name: "Earl Sterling",
              generation: 1,
              xNorm: 0.64,
              sex: "male",
              affected: false,
              genotype: "dd",
              portraitFrame: 4,
              canBeVeiled: true,
              note: "Unaffected patriarch."
            },
            {
              id: "II-1",
              name: "Gideon",
              generation: 2,
              xNorm: 0.36,
              sex: "male",
              affected: true,
              genotype: "Dd",
              portraitFrame: 5,
              parents: ["I-1", "I-2"],
              note: "Affected son of Gen I."
            },
            {
              id: "II-2",
              name: "Millicent",
              generation: 2,
              xNorm: 0.62,
              sex: "female",
              affected: true,
              genotype: "Dd",
              portraitFrame: 1,
              note: "Affected wife of Gideon."
            },
            {
              id: "II-3",
              name: "Sybil",
              generation: 2,
              xNorm: 0.84,
              sex: "female",
              affected: false,
              genotype: "dd",
              portraitFrame: 2,
              parents: ["I-1", "I-2"],
              canBeVeiled: true,
              startsVeiled: true,
              note: "Unaffected sister of Gideon."
            },
            {
              id: "III-1",
              name: "Desmond",
              generation: 3,
              xNorm: 0.18,
              sex: "male",
              affected: false,
              genotype: "dd",
              portraitFrame: 6,
              parents: ["II-1", "II-2"],
              note: "Key clue: unaffected son of two affected parents!"
            },
            {
              id: "III-2",
              name: "Audrey",
              generation: 3,
              xNorm: 0.44,
              sex: "female",
              affected: true,
              genotype: "Dd",
              portraitFrame: 2,
              parents: ["II-1", "II-2"],
              note: "Affected mother of Gen IV."
            },
            {
              id: "III-3",
              name: "Quentin",
              generation: 3,
              xNorm: 0.68,
              sex: "male",
              affected: false,
              genotype: "dd",
              portraitFrame: 7,
              note: "Unaffected father of Gen IV."
            },
            {
              id: "IV-1",
              name: "Jasper",
              generation: 4,
              xNorm: 0.44,
              sex: "male",
              affected: true,
              genotype: "Dd",
              portraitFrame: 7,
              parents: ["III-2", "III-3"],
              note: "Affected son of Audrey."
            },
            {
              id: "IV-2",
              name: "Iris",
              generation: 4,
              xNorm: 0.68,
              sex: "female",
              affected: false,
              genotype: "dd",
              portraitFrame: 3,
              parents: ["III-2", "III-3"],
              isTarget: true,
              note: "Target individual: unaffected daughter of Audrey and Quentin."
            }
          ],
          marriages: [
            { partnerA: "I-1", partnerB: "I-2", children: ["II-1", "II-3"] },
            { partnerA: "II-1", partnerB: "II-2", children: ["III-1", "III-2"] },
            { partnerA: "III-2", partnerB: "III-3", children: ["IV-1", "IV-2"] }
          ]
        }
      ]
    }
  ];
  function getGenotypeOptionsForNode(traitCase, sex) {
    const D = traitCase.alleleDominant;
    const r = traitCase.alleleRecessive;
    if (traitCase.isXLinked) {
      if (sex === "male") {
        return [`${D} Y`, `${r} Y`];
      }
      return [`${D} ${D}`, `${D} ${r}`, `${r} ${r}`];
    }
    return [`${D}${D}`, `${D}${r}`, `${r}${r}`];
  }

  // src/platform.ts
  var memoryFallback = /* @__PURE__ */ new Map();
  async function loadSavedBestScore() {
    try {
      if (window.pillowfort?.storage?.get) {
        const val = await Promise.race([
          window.pillowfort.storage.get("pedigree_best_score"),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        if (val) {
          const parsed = Number(val);
          if (Number.isFinite(parsed)) return parsed;
        }
      }
    } catch {
    }
    try {
      const raw = window.localStorage.getItem("pedigree_best_score");
      if (raw) {
        const parsed = Number(raw);
        if (Number.isFinite(parsed)) return parsed;
      }
    } catch {
      const mem = memoryFallback.get("pedigree_best_score");
      if (mem) return Number(mem) || 0;
    }
    return 0;
  }
  async function saveBestScore(score) {
    const str = String(Math.max(0, Math.floor(score)));
    memoryFallback.set("pedigree_best_score", str);
    try {
      if (window.pillowfort?.storage?.set) {
        await window.pillowfort.storage.set("pedigree_best_score", str);
        return;
      }
    } catch {
    }
    try {
      window.localStorage.setItem("pedigree_best_score", str);
    } catch {
    }
  }

  // src/scenes/ManorScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var ManorScene = class extends import_phaser.default.Scene {
    hooks;
    bgImage;
    threadsGfx;
    glowThreadsGfx;
    genLabels = [];
    dustMotes = [];
    currentCase = null;
    currentVariant = null;
    veiledSet = /* @__PURE__ */ new Set();
    pins = /* @__PURE__ */ new Map();
    nodeVisuals = /* @__PURE__ */ new Map();
    selectedNodeId = null;
    hoveredNodeId = null;
    boardInsetTop = 52;
    boardInsetRight = 312;
    animTime = 0;
    reshuffleTimer = 22;
    reshuffleDuration = 22;
    reshuffleActive = false;
    resizeHandler;
    constructor() {
      super({ key: "ManorScene" });
    }
    setHooks(hooks) {
      this.hooks = hooks;
    }
    preload() {
      this.load.image("parlor_board", "assets/backgrounds/parlor_board.png");
      this.load.image("frame_female", "assets/sprites/frame_female.png");
      this.load.image("frame_male", "assets/sprites/frame_male.png");
      this.load.image("portrait_veiled", "assets/sprites/portrait_veiled.png");
      this.load.image("wax_seal", "assets/sprites/wax_seal.png");
      this.load.spritesheet("portraits_sheet", "assets/sprites/portraits_sheet_4x2.png", {
        frameWidth: 512,
        frameHeight: 512
      });
    }
    create() {
      this.nodeVisuals.clear();
      this.genLabels = [];
      this.dustMotes = [];
      this.animTime = 0;
      this.bgImage = this.add.image(0, 0, "parlor_board").setOrigin(0.5, 0.5).setDepth(0);
      for (let i = 0; i < 28; i++) {
        const mote = this.add.circle(
          import_phaser.default.Math.Between(0, this.scale.width),
          import_phaser.default.Math.Between(0, this.scale.height),
          import_phaser.default.Math.FloatBetween(1.2, 2.8),
          16243084,
          import_phaser.default.Math.FloatBetween(0.15, 0.42)
        ).setDepth(2);
        this.dustMotes.push({
          sprite: mote,
          vx: import_phaser.default.Math.FloatBetween(-5, 5),
          vy: import_phaser.default.Math.FloatBetween(-9, -2.5),
          phase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2),
          baseAlpha: mote.alpha
        });
      }
      this.threadsGfx = this.add.graphics().setDepth(5);
      this.glowThreadsGfx = this.add.graphics().setDepth(6);
      const romans = ["I", "II", "III", "IV"];
      for (let i = 0; i < 4; i++) {
        const txt = this.add.text(24, 0, romans[i], {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "20px",
          fontStyle: "bold",
          color: "#d9b15e",
          stroke: "#111c16",
          strokeThickness: 4
        }).setOrigin(0.5, 0.5).setDepth(7);
        this.genLabels.push(txt);
      }
      this.resizeHandler = () => {
        this.layoutBoard();
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.layoutBoard();
      this.hooks?.onReady();
    }
    setBoardInsets(top, right) {
      this.boardInsetTop = top;
      this.boardInsetRight = right;
      this.layoutBoard();
    }
    setReshuffleActive(active, resetTimer = false) {
      this.reshuffleActive = active;
      if (resetTimer) {
        this.reshuffleTimer = this.reshuffleDuration;
      }
    }
    getReshuffleCountdown() {
      return this.reshuffleTimer;
    }
    getReshuffleDuration() {
      return this.reshuffleDuration;
    }
    loadVariant(traitCase, variant, pins, selectedNodeId, animateMutation = false) {
      this.currentCase = traitCase;
      this.currentVariant = variant;
      this.pins = pins;
      this.selectedNodeId = selectedNodeId;
      this.veiledSet.clear();
      this.reshuffleTimer = this.reshuffleDuration;
      for (const n of variant.nodes) {
        if (n.startsVeiled) {
          this.veiledSet.add(n.id);
        }
      }
      this.rebuildPortraitNodes(animateMutation);
      this.layoutBoard();
    }
    setSelectedNode(nodeId) {
      this.selectedNodeId = nodeId;
      this.refreshNodeVisualStates();
      this.drawLineageThreads();
    }
    isNodeVeiled(nodeId) {
      const pin = this.pins.get(nodeId);
      if (pin?.manuallyUnveiled) return false;
      return this.veiledSet.has(nodeId);
    }
    unveilNode(nodeId) {
      const pin = this.pins.get(nodeId) ?? {
        genotypeTag: null,
        markedCarrier: false,
        manuallyUnveiled: false
      };
      pin.manuallyUnveiled = true;
      this.pins.set(nodeId, pin);
      this.veiledSet.delete(nodeId);
      this.refreshNodeVisualStates();
      const vis = this.nodeVisuals.get(nodeId);
      if (vis) {
        this.spawnGoldenSpark(vis.screenX, vis.screenY, 12);
      }
    }
    refreshPins(pins, burstNodeId) {
      this.pins = pins;
      this.refreshNodeVisualStates();
      if (burstNodeId) {
        const vis = this.nodeVisuals.get(burstNodeId);
        if (vis) {
          this.spawnGoldenSpark(vis.screenX, vis.screenY + 26, 8);
        }
      }
    }
    /** Periodically reshuffles which eligible hidden nodes are veiled */
    performClueReshuffle() {
      if (!this.currentVariant) return;
      const eligible = this.currentVariant.nodes.filter(
        (n) => n.canBeVeiled && !n.isTarget && !this.pins.get(n.id)?.manuallyUnveiled
      );
      if (eligible.length < 2) {
        this.reshuffleTimer = this.reshuffleDuration;
        return;
      }
      const previouslyVeiled = new Set(this.veiledSet);
      this.veiledSet.clear();
      const unpreviously = eligible.filter((n) => !previouslyVeiled.has(n.id));
      const pickPool = unpreviously.length > 0 ? unpreviously : eligible;
      const chosen = pickPool[Math.floor(Math.random() * pickPool.length)];
      this.veiledSet.add(chosen.id);
      if (eligible.length >= 3) {
        const others = eligible.filter((n) => n.id !== chosen.id);
        const second = others[Math.floor(Math.random() * others.length)];
        this.veiledSet.add(second.id);
      }
      this.reshuffleTimer = this.reshuffleDuration;
      this.refreshNodeVisualStates();
      for (const n of eligible) {
        const vis = this.nodeVisuals.get(n.id);
        if (vis) {
          this.spawnGoldenSpark(vis.screenX, vis.screenY, 7);
        }
      }
    }
    playSolvedCelebration() {
      if (!this.currentVariant) return;
      const targetVis = this.nodeVisuals.get(this.currentVariant.targetNodeId);
      if (targetVis) {
        this.spawnGoldenSpark(targetVis.screenX, targetVis.screenY, 28);
      }
      for (const vis of this.nodeVisuals.values()) {
        this.tweens.add({
          targets: vis.container,
          scaleX: vis.baseScale * 1.07,
          scaleY: vis.baseScale * 1.07,
          duration: 240,
          yoyo: true,
          ease: "Sine.easeInOut"
        });
      }
    }
    playMutationPulse() {
      this.cameras.main.flash(320, 145, 42, 46, false);
      this.cameras.main.shake(220, 4e-3);
    }
    stepSimulation(dtSeconds) {
      this.animTime += dtSeconds;
      const w = this.scale.width;
      const h = this.scale.height;
      for (const m of this.dustMotes) {
        m.sprite.x += m.vx * dtSeconds;
        m.sprite.y += m.vy * dtSeconds;
        m.sprite.alpha = m.baseAlpha * (0.65 + 0.35 * Math.sin(this.animTime * 1.8 + m.phase));
        if (m.sprite.y < -8) {
          m.sprite.y = h + 8;
          m.sprite.x = import_phaser.default.Math.Between(0, Math.max(10, w));
        }
        if (m.sprite.x < -8) m.sprite.x = w + 8;
        if (m.sprite.x > w + 8) m.sprite.x = -8;
      }
      const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 3.4);
      for (const vis of this.nodeVisuals.values()) {
        if (vis.node.isTarget) {
          vis.targetRing.setAlpha(0.55 + 0.45 * pulse);
        }
        if (vis.veilSprite.visible) {
          vis.veilSprite.setScale(0.95 + 0.025 * Math.sin(this.animTime * 2.2));
        }
      }
      if (this.currentVariant) {
        this.drawLineageThreads();
      }
      if (this.reshuffleActive) {
        this.reshuffleTimer -= dtSeconds;
        if (this.reshuffleTimer <= 0) {
          this.performClueReshuffle();
          this.hooks?.onAutoReshuffle();
        }
        this.hooks?.onReshuffleTick(Math.max(0, this.reshuffleTimer / this.reshuffleDuration));
      }
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    rebuildPortraitNodes(animateMutation) {
      for (const vis of this.nodeVisuals.values()) {
        vis.container.destroy(true);
      }
      this.nodeVisuals.clear();
      if (!this.currentVariant) return;
      for (const node of this.currentVariant.nodes) {
        const container = this.add.container(0, 0).setDepth(10);
        const targetRing = this.add.graphics();
        const selectRing = this.add.graphics();
        const frameKey = node.sex === "female" ? "frame_female" : "frame_male";
        const frameSprite = this.add.image(0, 0, frameKey).setOrigin(0.5, 0.5);
        const shadeGfx = this.add.graphics();
        const portraitSprite = this.add.image(0, 8, "portraits_sheet", node.portraitFrame).setOrigin(0.5, 0.78).setScale(0.39);
        const veilSprite = this.add.image(0, 4, "portrait_veiled").setOrigin(0.5, 0.5).setScale(0.95);
        const idBadgeText = this.add.text(0, -112, node.id, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "24px",
          fontStyle: "bold",
          color: "#f4e7c8",
          backgroundColor: "#192920",
          padding: { x: 8, y: 2 }
        }).setOrigin(0.5, 0.5);
        const tagBg = this.add.graphics();
        const tagText = this.add.text(0, 128, "", {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "26px",
          fontStyle: "bold",
          color: "#231811"
        }).setOrigin(0.5, 0.5);
        const children = [
          targetRing,
          selectRing,
          frameSprite,
          shadeGfx,
          portraitSprite,
          veilSprite,
          idBadgeText,
          tagBg,
          tagText
        ];
        let targetBanner;
        if (node.isTarget) {
          targetBanner = this.add.text(0, -144, "\u2605 TARGET \u2605", {
            fontFamily: "Spectral, Georgia, serif",
            fontSize: "22px",
            fontStyle: "bold",
            color: "#fff4d2",
            backgroundColor: "#8f2229",
            padding: { x: 10, y: 2 }
          }).setOrigin(0.5, 0.5);
          children.push(targetBanner);
        }
        container.add(children);
        const hitRect = new import_phaser.default.Geom.Rectangle(-120, -120, 240, 250);
        container.setInteractive(hitRect, import_phaser.default.Geom.Rectangle.Contains);
        if (container.input) {
          container.input.cursor = "pointer";
        }
        container.on("pointerover", () => {
          this.hoveredNodeId = node.id;
          this.drawLineageThreads();
        });
        container.on("pointerout", () => {
          if (this.hoveredNodeId === node.id) {
            this.hoveredNodeId = null;
            this.drawLineageThreads();
          }
        });
        container.on("pointerdown", () => {
          this.hooks?.onSelectNode(node.id);
        });
        const vis = {
          node,
          container,
          screenX: 0,
          screenY: 0,
          baseScale: 0.4,
          frameSprite,
          portraitSprite,
          shadeGfx,
          veilSprite,
          targetRing,
          selectRing,
          tagBg,
          tagText,
          idBadgeText,
          targetBanner
        };
        this.nodeVisuals.set(node.id, vis);
        if (animateMutation) {
          container.setAlpha(0);
          this.tweens.add({
            targets: container,
            alpha: 1,
            duration: 380,
            delay: node.generation * 65,
            ease: "Quad.easeOut"
          });
        }
      }
      this.refreshNodeVisualStates();
    }
    refreshNodeVisualStates() {
      for (const vis of this.nodeVisuals.values()) {
        const { node, shadeGfx, portraitSprite, veilSprite, targetRing, selectRing, tagBg, tagText } = vis;
        const veiled = this.isNodeVeiled(node.id);
        const pin = this.pins.get(node.id);
        const isTargetHidden = Boolean(node.isTarget && node.hideTargetPhenotype);
        veilSprite.setVisible(veiled || isTargetHidden);
        portraitSprite.setVisible(!veiled && !isTargetHidden);
        shadeGfx.clear();
        if (!veiled && !isTargetHidden) {
          if (node.affected) {
            shadeGfx.fillStyle(8133668, 0.86);
            if (node.sex === "female") {
              shadeGfx.fillCircle(0, 5, 73);
            } else {
              shadeGfx.fillRect(-74, -69, 148, 148);
            }
            portraitSprite.setTint(16766424);
            portraitSprite.setAlpha(0.92);
          } else if (pin?.markedCarrier) {
            shadeGfx.fillStyle(9184300, 0.62);
            if (node.sex === "female") {
              shadeGfx.slice(0, 5, 73, import_phaser.default.Math.DegToRad(90), import_phaser.default.Math.DegToRad(270), false);
              shadeGfx.fillPath();
            } else {
              shadeGfx.fillRect(-74, -69, 74, 148);
            }
            portraitSprite.clearTint();
            portraitSprite.setAlpha(0.96);
          } else {
            portraitSprite.clearTint();
            portraitSprite.setAlpha(0.96);
          }
        }
        targetRing.clear();
        if (node.isTarget) {
          targetRing.lineStyle(10, 16174964, 0.95);
          if (node.sex === "female") {
            targetRing.strokeCircle(0, 4, 126);
          } else {
            targetRing.strokeRoundedRect(-124, -118, 248, 244, 14);
          }
        }
        selectRing.clear();
        if (this.selectedNodeId === node.id) {
          selectRing.lineStyle(8, 16773310, 1);
          if (node.sex === "female") {
            selectRing.strokeCircle(0, 4, 136);
          } else {
            selectRing.strokeRoundedRect(-132, -126, 264, 260, 16);
          }
        }
        tagBg.clear();
        const labelStr = pin?.genotypeTag ? pin.genotypeTag : pin?.markedCarrier ? "Carrier" : "";
        if (labelStr) {
          tagText.setText(labelStr).setVisible(true);
          const padW = Math.max(88, tagText.width + 26);
          const padH = 38;
          tagBg.fillStyle(16116173, 0.98);
          tagBg.fillRoundedRect(-padW / 2, 128 - padH / 2, padW, padH, 6);
          tagBg.lineStyle(3, 10187827, 1);
          tagBg.strokeRoundedRect(-padW / 2, 128 - padH / 2, padW, padH, 6);
          tagBg.fillStyle(14265938, 1);
          tagBg.fillCircle(0, 128 - padH / 2 + 2, 5);
        } else {
          tagText.setVisible(false);
        }
      }
    }
    layoutBoard() {
      const w = this.scale.width;
      const h = this.scale.height;
      if (w <= 0 || h <= 0) return;
      if (this.bgImage && this.bgImage.texture.key === "parlor_board") {
        const texW = this.bgImage.width || 2048;
        const texH = this.bgImage.height || 1024;
        const scale = Math.max(w / texW, h / texH);
        this.bgImage.setPosition(w / 2, h / 2).setScale(scale);
      }
      const padLeft = Math.max(46, w * 0.045);
      const padRight = this.boardInsetRight + 24;
      const padTop = this.boardInsetTop + 30;
      const padBottom = 46;
      const boardW = Math.max(240, w - padLeft - padRight);
      const boardH = Math.max(220, h - padTop - padBottom);
      const rowY = [
        padTop + boardH * 0.11,
        padTop + boardH * 0.37,
        padTop + boardH * 0.63,
        padTop + boardH * 0.89
      ];
      const labelX = Math.max(20, padLeft * 0.52);
      for (let i = 0; i < this.genLabels.length; i++) {
        this.genLabels[i].setPosition(labelX, rowY[i]);
        this.genLabels[i].setFontSize(h < 460 ? "15px" : "20px");
      }
      const rowSpacing = boardH * 0.255;
      const colSpacing = boardW * 0.21;
      const targetSize = Math.min(rowSpacing * 0.74, colSpacing * 0.76, 108);
      const baseScale = Math.max(0.22, Math.min(0.44, targetSize / 256));
      for (const vis of this.nodeVisuals.values()) {
        const gx = padLeft + vis.node.xNorm * boardW;
        const gy = rowY[vis.node.generation - 1];
        vis.screenX = gx;
        vis.screenY = gy;
        vis.baseScale = baseScale;
        vis.container.setPosition(gx, gy).setScale(baseScale);
      }
      this.drawLineageThreads();
    }
    drawLineageThreads() {
      this.threadsGfx.clear();
      this.glowThreadsGfx.clear();
      if (!this.currentVariant) return;
      const activeId = this.hoveredNodeId ?? this.selectedNodeId;
      const pulseAlpha = 0.55 + 0.35 * Math.sin(this.animTime * 4.2);
      for (const m of this.currentVariant.marriages) {
        const a = this.nodeVisuals.get(m.partnerA);
        const b = this.nodeVisuals.get(m.partnerB);
        if (!a || !b) continue;
        const isHighlighted = activeId !== null && (activeId === m.partnerA || activeId === m.partnerB || m.children.includes(activeId));
        const midX = (a.screenX + b.screenX) / 2;
        const midY = (a.screenY + b.screenY) / 2;
        this.threadsGfx.lineStyle(3, 13081671, 0.85);
        this.threadsGfx.lineBetween(a.screenX, a.screenY, b.screenX, b.screenY);
        if (isHighlighted) {
          this.glowThreadsGfx.lineStyle(8, 16242304, 0.35 * pulseAlpha);
          this.glowThreadsGfx.lineBetween(a.screenX, a.screenY, b.screenX, b.screenY);
          this.glowThreadsGfx.lineStyle(3.5, 16773310, 0.95);
          this.glowThreadsGfx.lineBetween(a.screenX, a.screenY, b.screenX, b.screenY);
        }
        const childVis = m.children.map((cid) => this.nodeVisuals.get(cid)).filter((v) => Boolean(v));
        if (childVis.length === 0) continue;
        const childY = childVis[0].screenY;
        const barY = midY + (childY - midY) * 0.52;
        const minChildX = Math.min(...childVis.map((c) => c.screenX), midX);
        const maxChildX = Math.max(...childVis.map((c) => c.screenX), midX);
        this.threadsGfx.lineStyle(2.5, 13081671, 0.82);
        this.threadsGfx.lineBetween(midX, midY, midX, barY);
        this.threadsGfx.lineBetween(minChildX, barY, maxChildX, barY);
        if (isHighlighted) {
          this.glowThreadsGfx.lineStyle(7, 16242304, 0.32 * pulseAlpha);
          this.glowThreadsGfx.lineBetween(midX, midY, midX, barY);
          this.glowThreadsGfx.lineBetween(minChildX, barY, maxChildX, barY);
          this.glowThreadsGfx.lineStyle(3, 16773310, 0.92);
          this.glowThreadsGfx.lineBetween(midX, midY, midX, barY);
          this.glowThreadsGfx.lineBetween(minChildX, barY, maxChildX, barY);
        }
        for (const c of childVis) {
          this.threadsGfx.lineStyle(2.5, 13081671, 0.82);
          this.threadsGfx.lineBetween(c.screenX, barY, c.screenX, c.screenY);
          if (isHighlighted) {
            this.glowThreadsGfx.lineStyle(7, 16242304, 0.32 * pulseAlpha);
            this.glowThreadsGfx.lineBetween(c.screenX, barY, c.screenX, c.screenY);
            this.glowThreadsGfx.lineStyle(3, 16773310, 0.92);
            this.glowThreadsGfx.lineBetween(c.screenX, barY, c.screenX, c.screenY);
          }
        }
        this.threadsGfx.fillStyle(isHighlighted ? 16773310 : 14726491, 1);
        this.threadsGfx.fillCircle(midX, midY, isHighlighted ? 5.5 : 4);
      }
    }
    spawnGoldenSpark(x, y, count) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + import_phaser.default.Math.FloatBetween(-0.25, 0.25);
        const dist = import_phaser.default.Math.FloatBetween(24, 66);
        const spark = this.add.circle(x, y, import_phaser.default.Math.FloatBetween(2.2, 4.2), 16375442, 0.95).setDepth(20);
        this.tweens.add({
          targets: spark,
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist,
          alpha: 0,
          scale: 0.2,
          duration: import_phaser.default.Math.Between(360, 620),
          ease: "Cubic.easeOut",
          onComplete: () => spark.destroy()
        });
      }
    }
  };

  // src/ui/DossierUI.ts
  var DossierUI = class {
    cb;
    titleOverlay;
    hudBar;
    workspaceRow;
    hudCaseNum;
    hudCaseTitle;
    hudFilesSeals;
    hudScore;
    hudReshuffleFill;
    btnMute;
    btnStart;
    inspectorId;
    inspectorName;
    inspectorMeta;
    genotypeTagsEl;
    modeButtons;
    probQuestion;
    probButtons;
    btnSubmit;
    nudgeBanner;
    nudgeText;
    nudgeTimer = null;
    modalOverlay;
    modalStamp;
    modalBody;
    modalStats;
    btnModalNext;
    currentNodeId = null;
    constructor(callbacks) {
      this.cb = callbacks;
      this.titleOverlay = document.getElementById("title-overlay");
      this.hudBar = document.getElementById("hud-bar");
      this.workspaceRow = document.getElementById("workspace-row");
      this.hudCaseNum = document.getElementById("hud-case-num");
      this.hudCaseTitle = document.getElementById("hud-case-title");
      this.hudFilesSeals = document.getElementById("hud-files-seals");
      this.hudScore = document.getElementById("hud-score");
      this.hudReshuffleFill = document.getElementById("hud-reshuffle-fill");
      this.btnMute = document.getElementById("btn-mute");
      this.btnStart = document.getElementById("btn-start");
      this.inspectorId = document.getElementById("inspector-id");
      this.inspectorName = document.getElementById("inspector-name");
      this.inspectorMeta = document.getElementById("inspector-meta");
      this.genotypeTagsEl = document.getElementById("genotype-tags");
      this.modeButtons = Array.from(
        document.querySelectorAll("#mode-choices button")
      );
      this.probQuestion = document.getElementById("prob-question");
      this.probButtons = Array.from(
        document.querySelectorAll("#prob-choices button")
      );
      this.btnSubmit = document.getElementById("btn-submit");
      this.nudgeBanner = document.getElementById("nudge-banner");
      this.nudgeText = document.getElementById("nudge-text");
      this.modalOverlay = document.getElementById("modal-overlay");
      this.modalStamp = document.getElementById("modal-stamp");
      this.modalBody = document.getElementById("modal-body");
      this.modalStats = document.getElementById("modal-stats");
      this.btnModalNext = document.getElementById("btn-modal-next");
      this.bindEvents();
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => this.cb.onStartGame());
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) {
          this.cb.onStartGame();
        }
      });
      this.btnMute.addEventListener("click", () => this.cb.onToggleMute());
      const nudgeClose = document.getElementById("btn-nudge-close");
      if (nudgeClose) {
        nudgeClose.addEventListener("click", () => this.hideNudge());
      }
      for (const btn of this.modeButtons) {
        btn.addEventListener("click", () => {
          const mode = btn.dataset.mode;
          if (mode) this.cb.onSelectMode(mode);
        });
      }
      for (const btn of this.probButtons) {
        btn.addEventListener("click", () => {
          const prob = Number(btn.dataset.prob);
          if (Number.isFinite(prob)) this.cb.onSelectProbability(prob);
        });
      }
      this.btnSubmit.addEventListener("click", () => this.cb.onSubmitDeduction());
      this.btnModalNext.addEventListener("click", () => this.cb.onModalNext());
    }
    syncScreen(screen) {
      const isTitle = screen === "title";
      const isPlaying = screen === "playing";
      const isModal = screen === "solved" || screen === "gameover" || screen === "victory";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.hudBar.classList.toggle("visible", !isTitle);
      this.workspaceRow.classList.toggle("visible", !isTitle);
      this.modalOverlay.classList.toggle("visible", isModal);
      if (isTitle || isModal) {
        this.hideNudge();
      }
      if (!isPlaying && this.nudgeTimer !== null) {
        window.clearTimeout(this.nudgeTimer);
        this.nudgeTimer = null;
      }
    }
    syncHud(state, traitCase, totalCases, variant) {
      this.hudCaseNum.textContent = `Case ${traitCase.roman} / ${totalCases}`;
      this.hudCaseTitle.textContent = traitCase.title;
      this.hudScore.textContent = String(state.score);
      this.btnMute.textContent = state.muted ? "Muted" : "Audio";
      this.hudFilesSeals.innerHTML = "";
      for (let i = 0; i < state.maxLives; i++) {
        const pip = document.createElement("span");
        pip.className = "seal-pip" + (i >= state.lives ? " spent" : "");
        this.hudFilesSeals.appendChild(pip);
      }
      this.probQuestion.textContent = variant.targetQuestion;
      for (const btn of this.modeButtons) {
        btn.classList.toggle("selected", btn.dataset.mode === state.selectedMode);
      }
      for (const btn of this.probButtons) {
        btn.classList.toggle(
          "selected",
          state.selectedProbability !== null && Number(btn.dataset.prob) === state.selectedProbability
        );
      }
      this.btnSubmit.disabled = state.selectedMode === null || state.selectedProbability === null || state.screen !== "playing";
    }
    syncReshuffleMeter(ratio) {
      const pct = Math.max(0, Math.min(100, ratio * 100));
      this.hudReshuffleFill.style.width = `${pct.toFixed(1)}%`;
    }
    syncInspector(node, isVeiled, pin, traitCase) {
      this.currentNodeId = node ? node.id : null;
      this.genotypeTagsEl.innerHTML = "";
      if (!node) {
        this.inspectorId.textContent = "\u2014";
        this.inspectorName.textContent = "Select a Portrait";
        this.inspectorMeta.textContent = "Tap any framed ancestor on the tree to inspect clues and pin a genotype tag.";
        return;
      }
      const sexLabel = node.sex === "female" ? "Female (Circle)" : "Male (Square)";
      let statusLabel = node.affected ? "Affected" : "Unaffected";
      if (node.isTarget && node.hideTargetPhenotype) {
        statusLabel = "Untested Target";
      } else if (isVeiled) {
        statusLabel = "Veiled Clue";
      }
      this.inspectorId.textContent = `${node.id} \xB7 Gen ${["I", "II", "III", "IV"][node.generation - 1]}`;
      this.inspectorName.textContent = node.name;
      this.inspectorMeta.textContent = `${sexLabel} \xB7 ${statusLabel}. ${isVeiled ? "Lifting the velvet shroud reveals this ancestor\u2019s phenotype." : node.note}`;
      if (isVeiled) {
        const unveilBtn = document.createElement("button");
        unveilBtn.type = "button";
        unveilBtn.className = "tag-chip unveil-btn";
        unveilBtn.textContent = "Unveil Portrait";
        unveilBtn.addEventListener("click", () => this.cb.onUnveilNode(node.id));
        this.genotypeTagsEl.appendChild(unveilBtn);
        return;
      }
      const options = getGenotypeOptionsForNode(traitCase, node.sex);
      for (const opt of options) {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "tag-chip" + (pin?.genotypeTag === opt ? " active" : "");
        chip.textContent = opt;
        chip.addEventListener("click", () => {
          const next = pin?.genotypeTag === opt ? null : opt;
          this.cb.onPinGenotype(node.id, next);
        });
        this.genotypeTagsEl.appendChild(chip);
      }
      if (!node.affected && !(node.isTarget && node.hideTargetPhenotype)) {
        const carrierBtn = document.createElement("button");
        carrierBtn.type = "button";
        carrierBtn.className = "tag-chip carrier-btn" + (pin?.markedCarrier ? " active" : "");
        carrierBtn.textContent = pin?.markedCarrier ? "\u2605 Carrier" : "Mark Carrier";
        carrierBtn.addEventListener("click", () => this.cb.onToggleCarrier(node.id));
        this.genotypeTagsEl.appendChild(carrierBtn);
      }
    }
    showNudge(message) {
      this.nudgeText.textContent = message;
      this.nudgeBanner.classList.add("visible");
      if (this.nudgeTimer !== null) {
        window.clearTimeout(this.nudgeTimer);
      }
      this.nudgeTimer = window.setTimeout(() => {
        this.nudgeBanner.classList.remove("visible");
        this.nudgeTimer = null;
      }, 9500);
    }
    hideNudge() {
      this.nudgeBanner.classList.remove("visible");
    }
    showModal(opts) {
      this.modalStamp.textContent = opts.stamp;
      this.modalBody.textContent = opts.body;
      this.modalStats.innerHTML = opts.stats.map((s) => `<span>${s}</span>`).join("");
      this.btnModalNext.textContent = opts.buttonLabel;
      this.modalOverlay.classList.add("visible");
    }
    getBoardRightInset() {
      if (this.workspaceRow.classList.contains("visible")) {
        const panel = document.getElementById("dossier-panel");
        if (panel) {
          return panel.getBoundingClientRect().width;
        }
      }
      return 0;
    }
    getBoardTopInset() {
      if (this.hudBar.classList.contains("visible")) {
        return this.hudBar.getBoundingClientRect().height;
      }
      return 0;
    }
    getSelectedNodeId() {
      return this.currentNodeId;
    }
  };

  // src/main.ts
  var MAX_CASE_FILES = 4;
  var PedigreeManorApp = class {
    audio = new AudioManager();
    scene = new ManorScene();
    ui;
    phaserGame;
    pins = /* @__PURE__ */ new Map();
    bestScore = 0;
    paused = false;
    state = {
      screen: "title",
      caseIndex: 0,
      variantIndex: 0,
      score: 0,
      lives: MAX_CASE_FILES,
      maxLives: MAX_CASE_FILES,
      casesSolved: 0,
      selectedNodeId: null,
      selectedMode: null,
      selectedProbability: null,
      reshuffleCountdown: 22,
      reshuffleDuration: 22,
      muted: false,
      player: {
        selectedNode: null,
        pinnedCount: 0,
        casesSolved: 0
      }
    };
    async boot() {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]);
      } catch {
      }
      loadSavedBestScore().then((val) => {
        this.bestScore = val;
      });
      this.ui = new DossierUI({
        onStartGame: () => this.startGame(),
        onToggleMute: () => this.toggleMute(),
        onPinGenotype: (nodeId, tag) => this.pinGenotype(nodeId, tag),
        onToggleCarrier: (nodeId) => this.toggleCarrier(nodeId),
        onUnveilNode: (nodeId) => this.unveilNode(nodeId),
        onSelectMode: (mode) => this.selectMode(mode),
        onSelectProbability: (prob) => this.selectProbability(prob),
        onSubmitDeduction: () => this.submitCurrentDeduction(),
        onModalNext: () => this.handleModalNext()
      });
      this.scene.setHooks({
        onReady: () => this.onSceneReady(),
        onSelectNode: (nodeId) => this.selectNode(nodeId),
        onReshuffleTick: (ratio) => {
          this.state.reshuffleCountdown = this.scene.getReshuffleCountdown();
          this.ui.syncReshuffleMeter(ratio);
        },
        onAutoReshuffle: () => {
          this.audio.playSfx("reshuffle");
          this.refreshInspector();
        }
      });
      this.phaserGame = new import_phaser2.default.Game({
        type: import_phaser2.default.AUTO,
        parent: "game-container",
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#0e1914",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          autoCenter: import_phaser2.default.Scale.NO_CENTER
        },
        render: {
          antialias: true,
          mipmapFilter: "LINEAR_MIPMAP_LINEAR"
        },
        scene: [this.scene]
      });
      this.phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "m" || e.key === "M") {
          this.toggleMute();
        } else if (e.key === "Enter" || e.key === " ") {
          if (this.state.screen === "title") {
            e.preventDefault();
            this.startGame();
          } else if (this.state.screen === "solved" || this.state.screen === "gameover" || this.state.screen === "victory") {
            e.preventDefault();
            this.handleModalNext();
          }
        }
      });
      window.addEventListener("resize", () => {
        this.syncBoardInsets();
      });
      this.registerWindowHandle();
    }
    onSceneReady() {
      this.loadCurrentCase(false);
      this.ui.syncScreen("title");
      this.syncBoardInsets();
    }
    syncBoardInsets() {
      if (!this.scene.sys || !this.scene.sys.isActive()) return;
      if (this.state.screen === "title") {
        this.scene.setBoardInsets(16, 16);
      } else {
        this.scene.setBoardInsets(this.ui.getBoardTopInset(), this.ui.getBoardRightInset());
      }
    }
    getCurrentCase() {
      return TRAIT_CASES[this.state.caseIndex % TRAIT_CASES.length];
    }
    getCurrentVariant() {
      const tc = this.getCurrentCase();
      return tc.variants[this.state.variantIndex % tc.variants.length];
    }
    startGame() {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx("inspect");
      this.state.screen = "playing";
      this.state.caseIndex = 0;
      this.state.variantIndex = 0;
      this.state.score = 0;
      this.state.lives = MAX_CASE_FILES;
      this.state.casesSolved = 0;
      this.state.player.casesSolved = 0;
      this.state.selectedMode = null;
      this.state.selectedProbability = null;
      this.ui.syncScreen("playing");
      this.syncBoardInsets();
      this.loadCurrentCase(false);
      this.scene.setReshuffleActive(true, true);
    }
    loadCurrentCase(animateMutation) {
      const tc = this.getCurrentCase();
      const variant = this.getCurrentVariant();
      this.pins.clear();
      this.state.selectedMode = null;
      this.state.selectedProbability = null;
      this.state.selectedNodeId = variant.targetNodeId;
      this.state.player.selectedNode = variant.targetNodeId;
      this.state.player.pinnedCount = 0;
      this.scene.loadVariant(tc, variant, this.pins, variant.targetNodeId, animateMutation);
      this.ui.syncHud(this.state, tc, TRAIT_CASES.length, variant);
      this.refreshInspector();
    }
    selectNode(nodeId) {
      this.audio.unlockAndStartBgm();
      if (this.state.screen !== "playing") return;
      this.audio.playSfx("inspect");
      this.state.selectedNodeId = nodeId;
      this.state.player.selectedNode = nodeId;
      this.scene.setSelectedNode(nodeId);
      this.refreshInspector();
    }
    refreshInspector() {
      const tc = this.getCurrentCase();
      const variant = this.getCurrentVariant();
      const node = variant.nodes.find((n) => n.id === this.state.selectedNodeId) ?? null;
      const isVeiled = node ? this.scene.isNodeVeiled(node.id) : false;
      const pin = node ? this.pins.get(node.id) ?? null : null;
      this.ui.syncInspector(node, isVeiled, pin, tc);
    }
    pinGenotype(nodeId, tag) {
      this.audio.unlockAndStartBgm();
      if (this.state.screen !== "playing") return;
      const pin = this.pins.get(nodeId) ?? {
        genotypeTag: null,
        markedCarrier: false,
        manuallyUnveiled: false
      };
      pin.genotypeTag = tag;
      this.pins.set(nodeId, pin);
      this.state.player.pinnedCount = Array.from(this.pins.values()).filter(
        (p) => p.genotypeTag !== null || p.markedCarrier
      ).length;
      this.audio.playSfx("pin");
      this.scene.refreshPins(this.pins, nodeId);
      this.refreshInspector();
    }
    toggleCarrier(nodeId) {
      this.audio.unlockAndStartBgm();
      if (this.state.screen !== "playing") return;
      const pin = this.pins.get(nodeId) ?? {
        genotypeTag: null,
        markedCarrier: false,
        manuallyUnveiled: false
      };
      pin.markedCarrier = !pin.markedCarrier;
      this.pins.set(nodeId, pin);
      this.state.player.pinnedCount = Array.from(this.pins.values()).filter(
        (p) => p.genotypeTag !== null || p.markedCarrier
      ).length;
      this.audio.playSfx("pin");
      this.scene.refreshPins(this.pins, nodeId);
      this.refreshInspector();
    }
    unveilNode(nodeId) {
      this.audio.unlockAndStartBgm();
      if (this.state.screen !== "playing") return;
      this.audio.playSfx("reshuffle");
      this.scene.unveilNode(nodeId);
      this.refreshInspector();
    }
    selectMode(mode) {
      this.audio.unlockAndStartBgm();
      if (this.state.screen !== "playing") return;
      this.audio.playSfx("pin");
      this.state.selectedMode = mode;
      this.ui.syncHud(this.state, this.getCurrentCase(), TRAIT_CASES.length, this.getCurrentVariant());
    }
    selectProbability(prob) {
      this.audio.unlockAndStartBgm();
      if (this.state.screen !== "playing") return;
      this.audio.playSfx("pin");
      this.state.selectedProbability = prob;
      this.ui.syncHud(this.state, this.getCurrentCase(), TRAIT_CASES.length, this.getCurrentVariant());
    }
    submitCurrentDeduction() {
      if (this.state.screen !== "playing" || this.state.selectedMode === null || this.state.selectedProbability === null) {
        return false;
      }
      return this.evaluateDeduction(this.state.selectedMode, this.state.selectedProbability);
    }
    evaluateDeduction(mode, probability) {
      this.audio.unlockAndStartBgm();
      if (this.state.screen !== "playing") return false;
      const tc = this.getCurrentCase();
      const variant = this.getCurrentVariant();
      const modeCorrect = mode === tc.mode;
      const probCorrect = probability === variant.correctProbability;
      if (modeCorrect && probCorrect) {
        let correctPins = 0;
        for (const node of variant.nodes) {
          const pin = this.pins.get(node.id);
          if (!pin?.genotypeTag) continue;
          const valid = node.acceptableGenotypes ?? [node.genotype];
          if (valid.includes(pin.genotypeTag)) {
            correctPins++;
          }
        }
        const caseBonus = 250;
        const pinBonus = correctPins * 35;
        this.state.score += caseBonus + pinBonus;
        this.state.casesSolved += 1;
        this.state.player.casesSolved = this.state.casesSolved;
        if (this.state.score > this.bestScore) {
          this.bestScore = this.state.score;
          saveBestScore(this.bestScore);
        }
        this.scene.setReshuffleActive(false);
        this.scene.playSolvedCelebration();
        this.audio.playSfx("solved");
        this.ui.hideNudge();
        const isLastCase = this.state.caseIndex >= TRAIT_CASES.length - 1;
        this.state.screen = isLastCase ? "victory" : "solved";
        this.ui.syncScreen(this.state.screen);
        this.ui.syncHud(this.state, tc, TRAIT_CASES.length, variant);
        this.ui.showModal({
          stamp: isLastCase ? "Archive Mastered" : "Case Solved",
          body: variant.solvedSummary,
          stats: [
            `Case +${caseBonus}`,
            `Pin Bonus +${pinBonus} (${correctPins})`,
            `Total: ${this.state.score}`
          ],
          buttonLabel: isLastCase ? "Begin New Investigation" : "Next Case"
        });
        return true;
      }
      this.state.lives = Math.max(0, this.state.lives - 1);
      const nudgeMsg = !modeCorrect ? variant.modeNudge : variant.probNudge;
      if (this.state.lives <= 0) {
        this.scene.setReshuffleActive(false);
        this.audio.playSfx("gameover");
        this.state.screen = "gameover";
        this.ui.syncScreen("gameover");
        this.ui.syncHud(this.state, tc, TRAIT_CASES.length, variant);
        this.ui.showModal({
          stamp: "Case Files Exhausted",
          body: `${nudgeMsg} Your parlor archive has run out of Case Files \u2014 open a fresh ledger to continue your inquiry.`,
          stats: [`Cases Solved: ${this.state.casesSolved} / ${TRAIT_CASES.length}`, `Score: ${this.state.score}`],
          buttonLabel: "Retry Archive"
        });
        return false;
      }
      this.audio.playSfx("nudge");
      this.scene.playMutationPulse();
      this.state.variantIndex = (this.state.variantIndex + 1) % tc.variants.length;
      this.loadCurrentCase(true);
      this.ui.showNudge(nudgeMsg);
      return false;
    }
    handleModalNext() {
      this.audio.unlockAndStartBgm();
      if (this.state.screen === "solved") {
        this.state.caseIndex += 1;
        this.state.variantIndex = 0;
        this.state.screen = "playing";
        this.ui.syncScreen("playing");
        this.syncBoardInsets();
        this.loadCurrentCase(true);
        this.scene.setReshuffleActive(true, true);
        this.audio.playSfx("inspect");
      } else if (this.state.screen === "gameover" || this.state.screen === "victory") {
        this.startGame();
      }
    }
    toggleMute() {
      this.state.muted = this.audio.toggleMute();
      this.ui.syncHud(this.state, this.getCurrentCase(), TRAIT_CASES.length, this.getCurrentVariant());
    }
    registerWindowHandle() {
      window.game = {
        state: this.state,
        sim: (seconds) => {
          if (this.paused) return;
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.scene.stepSimulation(dt);
          }
        },
        pause: () => {
          this.paused = true;
          this.scene.setReshuffleActive(false);
        },
        resume: () => {
          this.paused = false;
          if (this.state.screen === "playing") {
            this.scene.setReshuffleActive(true);
          }
        },
        startGame: () => this.startGame(),
        selectNode: (nodeId) => this.selectNode(nodeId),
        submitDeduction: (mode, prob) => {
          this.state.selectedMode = mode;
          this.state.selectedProbability = prob;
          return this.evaluateDeduction(mode, prob);
        },
        triggerReshuffle: () => {
          this.scene.performClueReshuffle();
          this.refreshInspector();
        }
      };
    }
  };
  var app = new PedigreeManorApp();
  app.boot();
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUxJVTFFSC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvaG93bGVyL2Rpc3QvaG93bGVyLmpzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS9jYXNlcy50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lcy9NYW5vclNjZW5lLnRzIiwgIi4uL3NyYy91aS9Eb3NzaWVyVUkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiLyohXG4gKiAgaG93bGVyLmpzIHYyLjIuNFxuICogIGhvd2xlcmpzLmNvbVxuICpcbiAqICAoYykgMjAxMy0yMDIwLCBKYW1lcyBTaW1wc29uIG9mIEdvbGRGaXJlIFN0dWRpb3NcbiAqICBnb2xkZmlyZXN0dWRpb3MuY29tXG4gKlxuICogIE1JVCBMaWNlbnNlXG4gKi9cblxuKGZ1bmN0aW9uKCkge1xuXG4gICd1c2Ugc3RyaWN0JztcblxuICAvKiogR2xvYmFsIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSB0aGUgZ2xvYmFsIGNvbnRyb2xsZXIuIEFsbCBjb250YWluZWQgbWV0aG9kcyBhbmQgcHJvcGVydGllcyBhcHBseVxuICAgKiB0byBhbGwgc291bmRzIHRoYXQgYXJlIGN1cnJlbnRseSBwbGF5aW5nIG9yIHdpbGwgYmUgaW4gdGhlIGZ1dHVyZS5cbiAgICovXG4gIHZhciBIb3dsZXJHbG9iYWwgPSBmdW5jdGlvbigpIHtcbiAgICB0aGlzLmluaXQoKTtcbiAgfTtcbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIHRoZSBnbG9iYWwgSG93bGVyIG9iamVjdC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBDcmVhdGUgYSBnbG9iYWwgSUQgY291bnRlci5cbiAgICAgIHNlbGYuX2NvdW50ZXIgPSAxMDAwO1xuXG4gICAgICAvLyBQb29sIG9mIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdHMuXG4gICAgICBzZWxmLl9odG1sNUF1ZGlvUG9vbCA9IFtdO1xuICAgICAgc2VsZi5odG1sNVBvb2xTaXplID0gMTA7XG5cbiAgICAgIC8vIEludGVybmFsIHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9jb2RlY3MgPSB7fTtcbiAgICAgIHNlbGYuX2hvd2xzID0gW107XG4gICAgICBzZWxmLl9tdXRlZCA9IGZhbHNlO1xuICAgICAgc2VsZi5fdm9sdW1lID0gMTtcbiAgICAgIHNlbGYuX2NhblBsYXlFdmVudCA9ICdjYW5wbGF5dGhyb3VnaCc7XG4gICAgICBzZWxmLl9uYXZpZ2F0b3IgPSAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiYgd2luZG93Lm5hdmlnYXRvcikgPyB3aW5kb3cubmF2aWdhdG9yIDogbnVsbDtcblxuICAgICAgLy8gUHVibGljIHByb3BlcnRpZXMuXG4gICAgICBzZWxmLm1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgc2VsZi5ub0F1ZGlvID0gZmFsc2U7XG4gICAgICBzZWxmLnVzaW5nV2ViQXVkaW8gPSB0cnVlO1xuICAgICAgc2VsZi5hdXRvU3VzcGVuZCA9IHRydWU7XG4gICAgICBzZWxmLmN0eCA9IG51bGw7XG5cbiAgICAgIC8vIFNldCB0byBmYWxzZSB0byBkaXNhYmxlIHRoZSBhdXRvIGF1ZGlvIHVubG9ja2VyLlxuICAgICAgc2VsZi5hdXRvVW5sb2NrID0gdHJ1ZTtcblxuICAgICAgLy8gU2V0dXAgdGhlIHZhcmlvdXMgc3RhdGUgdmFsdWVzIGZvciBnbG9iYWwgdHJhY2tpbmcuXG4gICAgICBzZWxmLl9zZXR1cCgpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgZ2xvYmFsIHZvbHVtZSBmb3IgYWxsIHNvdW5kcy5cbiAgICAgKiBAcGFyYW0gIHtGbG9hdH0gdm9sIFZvbHVtZSBmcm9tIDAuMCB0byAxLjAuXG4gICAgICogQHJldHVybiB7SG93bGVyL0Zsb2F0fSAgICAgUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqL1xuICAgIHZvbHVtZTogZnVuY3Rpb24odm9sKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuICAgICAgdm9sID0gcGFyc2VGbG9hdCh2b2wpO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghc2VsZi5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHR5cGVvZiB2b2wgIT09ICd1bmRlZmluZWQnICYmIHZvbCA+PSAwICYmIHZvbCA8PSAxKSB7XG4gICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcblxuICAgICAgICAvLyBEb24ndCB1cGRhdGUgYW55IG9mIHRoZSBub2RlcyBpZiB3ZSBhcmUgbXV0ZWQuXG4gICAgICAgIGlmIChzZWxmLl9tdXRlZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gV2hlbiB1c2luZyBXZWIgQXVkaW8sIHdlIGp1c3QgbmVlZCB0byBhZGp1c3QgdGhlIG1hc3RlciBnYWluLlxuICAgICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgICAgc2VsZi5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbmQgY2hhbmdlIHZvbHVtZSBmb3IgYWxsIEhUTUw1IGF1ZGlvIG5vZGVzLlxuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGNoYW5nZSB0aGUgdm9sdW1lcy5cbiAgICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnZvbHVtZSA9IHNvdW5kLl92b2x1bWUgKiB2b2w7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGYuX3ZvbHVtZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSGFuZGxlIG11dGluZyBhbmQgdW5tdXRpbmcgZ2xvYmFsbHkuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gbXV0ZWQgSXMgbXV0ZWQgb3Igbm90LlxuICAgICAqL1xuICAgIG11dGU6IGZ1bmN0aW9uKG11dGVkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghc2VsZi5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fbXV0ZWQgPSBtdXRlZDtcblxuICAgICAgLy8gV2l0aCBXZWIgQXVkaW8sIHdlIGp1c3QgbmVlZCB0byBtdXRlIHRoZSBtYXN0ZXIgZ2Fpbi5cbiAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgc2VsZi5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUobXV0ZWQgPyAwIDogc2VsZi5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFuZCBtdXRlIGFsbCBIVE1MNSBBdWRpbyBub2Rlcy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2hvd2xzW2ldLl9nZXRTb3VuZElkcygpO1xuXG4gICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIG1hcmsgdGhlIGF1ZGlvIG5vZGUgYXMgbXV0ZWQuXG4gICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUubXV0ZWQgPSAobXV0ZWQpID8gdHJ1ZSA6IHNvdW5kLl9tdXRlZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhhbmRsZSBzdG9wcGluZyBhbGwgc291bmRzIGdsb2JhbGx5LlxuICAgICAqL1xuICAgIHN0b3A6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBIb3dscyBhbmQgc3RvcCB0aGVtLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHNlbGYuX2hvd2xzW2ldLnN0b3AoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFVubG9hZCBhbmQgZGVzdHJveSBhbGwgY3VycmVudGx5IGxvYWRlZCBIb3dsIG9iamVjdHMuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIHVubG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICBmb3IgKHZhciBpPXNlbGYuX2hvd2xzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgc2VsZi5faG93bHNbaV0udW5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENyZWF0ZSBhIG5ldyBBdWRpb0NvbnRleHQgdG8gbWFrZSBzdXJlIGl0IGlzIGZ1bGx5IHJlc2V0LlxuICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbyAmJiBzZWxmLmN0eCAmJiB0eXBlb2Ygc2VsZi5jdHguY2xvc2UgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4LmNsb3NlKCk7XG4gICAgICAgIHNlbGYuY3R4ID0gbnVsbDtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGZvciBjb2RlYyBzdXBwb3J0IG9mIHNwZWNpZmljIGV4dGVuc2lvbi5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9IGV4dCBBdWRpbyBmaWxlIGV4dGVudGlvbi5cbiAgICAgKiBAcmV0dXJuIHtCb29sZWFufVxuICAgICAqL1xuICAgIGNvZGVjczogZnVuY3Rpb24oZXh0KSB7XG4gICAgICByZXR1cm4gKHRoaXMgfHwgSG93bGVyKS5fY29kZWNzW2V4dC5yZXBsYWNlKC9eeC0vLCAnJyldO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTZXR1cCB2YXJpb3VzIHN0YXRlIHZhbHVlcyBmb3IgZ2xvYmFsIHRyYWNraW5nLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfc2V0dXA6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gS2VlcHMgdHJhY2sgb2YgdGhlIHN1c3BlbmQvcmVzdW1lIHN0YXRlIG9mIHRoZSBBdWRpb0NvbnRleHQuXG4gICAgICBzZWxmLnN0YXRlID0gc2VsZi5jdHggPyBzZWxmLmN0eC5zdGF0ZSB8fCAnc3VzcGVuZGVkJyA6ICdzdXNwZW5kZWQnO1xuXG4gICAgICAvLyBBdXRvbWF0aWNhbGx5IGJlZ2luIHRoZSAzMC1zZWNvbmQgc3VzcGVuZCBwcm9jZXNzXG4gICAgICBzZWxmLl9hdXRvU3VzcGVuZCgpO1xuXG4gICAgICAvLyBDaGVjayBpZiBhdWRpbyBpcyBhdmFpbGFibGUuXG4gICAgICBpZiAoIXNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICAvLyBObyBhdWRpbyBpcyBhdmFpbGFibGUgb24gdGhpcyBzeXN0ZW0gaWYgbm9BdWRpbyBpcyBzZXQgdG8gdHJ1ZS5cbiAgICAgICAgaWYgKHR5cGVvZiBBdWRpbyAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIHRlc3QgPSBuZXcgQXVkaW8oKTtcblxuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlIGNhbnBsYXl0aHJvdWdoIGV2ZW50IGlzIGF2YWlsYWJsZS5cbiAgICAgICAgICAgIGlmICh0eXBlb2YgdGVzdC5vbmNhbnBsYXl0aHJvdWdoID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzZWxmLl9jYW5QbGF5RXZlbnQgPSAnY2FucGxheSc7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBjYXRjaChlKSB7XG4gICAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFRlc3QgdG8gbWFrZSBzdXJlIGF1ZGlvIGlzbid0IGRpc2FibGVkIGluIEludGVybmV0IEV4cGxvcmVyLlxuICAgICAgdHJ5IHtcbiAgICAgICAgdmFyIHRlc3QgPSBuZXcgQXVkaW8oKTtcbiAgICAgICAgaWYgKHRlc3QubXV0ZWQpIHtcbiAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9IGNhdGNoIChlKSB7fVxuXG4gICAgICAvLyBDaGVjayBmb3Igc3VwcG9ydGVkIGNvZGVjcy5cbiAgICAgIGlmICghc2VsZi5ub0F1ZGlvKSB7XG4gICAgICAgIHNlbGYuX3NldHVwQ29kZWNzKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBmb3IgYnJvd3NlciBzdXBwb3J0IGZvciB2YXJpb3VzIGNvZGVjcyBhbmQgY2FjaGUgdGhlIHJlc3VsdHMuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9zZXR1cENvZGVjczogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuICAgICAgdmFyIGF1ZGlvVGVzdCA9IG51bGw7XG5cbiAgICAgIC8vIE11c3Qgd3JhcCBpbiBhIHRyeS9jYXRjaCBiZWNhdXNlIElFMTEgaW4gc2VydmVyIG1vZGUgdGhyb3dzIGFuIGVycm9yLlxuICAgICAgdHJ5IHtcbiAgICAgICAgYXVkaW9UZXN0ID0gKHR5cGVvZiBBdWRpbyAhPT0gJ3VuZGVmaW5lZCcpID8gbmV3IEF1ZGlvKCkgOiBudWxsO1xuICAgICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWF1ZGlvVGVzdCB8fCB0eXBlb2YgYXVkaW9UZXN0LmNhblBsYXlUeXBlICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICB2YXIgbXBlZ1Rlc3QgPSBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wZWc7JykucmVwbGFjZSgvXm5vJC8sICcnKTtcblxuICAgICAgLy8gT3BlcmEgdmVyc2lvbiA8MzMgaGFzIG1peGVkIE1QMyBzdXBwb3J0LCBzbyB3ZSBuZWVkIHRvIGNoZWNrIGZvciBhbmQgYmxvY2sgaXQuXG4gICAgICB2YXIgdWEgPSBzZWxmLl9uYXZpZ2F0b3IgPyBzZWxmLl9uYXZpZ2F0b3IudXNlckFnZW50IDogJyc7XG4gICAgICB2YXIgY2hlY2tPcGVyYSA9IHVhLm1hdGNoKC9PUFJcXC8oXFxkKykvZyk7XG4gICAgICB2YXIgaXNPbGRPcGVyYSA9IChjaGVja09wZXJhICYmIHBhcnNlSW50KGNoZWNrT3BlcmFbMF0uc3BsaXQoJy8nKVsxXSwgMTApIDwgMzMpO1xuICAgICAgdmFyIGNoZWNrU2FmYXJpID0gdWEuaW5kZXhPZignU2FmYXJpJykgIT09IC0xICYmIHVhLmluZGV4T2YoJ0Nocm9tZScpID09PSAtMTtcbiAgICAgIHZhciBzYWZhcmlWZXJzaW9uID0gdWEubWF0Y2goL1ZlcnNpb25cXC8oLio/KSAvKTtcbiAgICAgIHZhciBpc09sZFNhZmFyaSA9IChjaGVja1NhZmFyaSAmJiBzYWZhcmlWZXJzaW9uICYmIHBhcnNlSW50KHNhZmFyaVZlcnNpb25bMV0sIDEwKSA8IDE1KTtcblxuICAgICAgc2VsZi5fY29kZWNzID0ge1xuICAgICAgICBtcDM6ICEhKCFpc09sZE9wZXJhICYmIChtcGVnVGVzdCB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wMzsnKS5yZXBsYWNlKC9ebm8kLywgJycpKSksXG4gICAgICAgIG1wZWc6ICEhbXBlZ1Rlc3QsXG4gICAgICAgIG9wdXM6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cIm9wdXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG9nZzogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL29nZzsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBvZ2E6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgd2F2OiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dhdjsgY29kZWNzPVwiMVwiJykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93YXYnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgYWFjOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGNhZjogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtY2FmOycpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG00YTogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW00YTsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL200YTsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbTRiOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbTRiOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbTRiOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtcDQ6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tcDQ7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDQ7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIHdlYmE6ICEhKCFpc09sZFNhZmFyaSAmJiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dlYm07IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSksXG4gICAgICAgIHdlYm06ICEhKCFpc09sZFNhZmFyaSAmJiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dlYm07IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSksXG4gICAgICAgIGRvbGJ5OiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXA0OyBjb2RlY3M9XCJlYy0zXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBmbGFjOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtZmxhYzsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2ZsYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJylcbiAgICAgIH07XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTb21lIGJyb3dzZXJzL2RldmljZXMgd2lsbCBvbmx5IGFsbG93IGF1ZGlvIHRvIGJlIHBsYXllZCBhZnRlciBhIHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICogQXR0ZW1wdCB0byBhdXRvbWF0aWNhbGx5IHVubG9jayBhdWRpbyBvbiB0aGUgZmlyc3QgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgKiBDb25jZXB0IGZyb206IGh0dHA6Ly9wYXVsYmFrYXVzLmNvbS90dXRvcmlhbHMvaHRtbDUvd2ViLWF1ZGlvLW9uLWlvcy9cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3VubG9ja0F1ZGlvOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIE9ubHkgcnVuIHRoaXMgaWYgV2ViIEF1ZGlvIGlzIHN1cHBvcnRlZCBhbmQgaXQgaGFzbid0IGFscmVhZHkgYmVlbiB1bmxvY2tlZC5cbiAgICAgIGlmIChzZWxmLl9hdWRpb1VubG9ja2VkIHx8ICFzZWxmLmN0eCkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX2F1ZGlvVW5sb2NrZWQgPSBmYWxzZTtcbiAgICAgIHNlbGYuYXV0b1VubG9jayA9IGZhbHNlO1xuXG4gICAgICAvLyBTb21lIG1vYmlsZSBkZXZpY2VzL3BsYXRmb3JtcyBoYXZlIGRpc3RvcnRpb24gaXNzdWVzIHdoZW4gb3BlbmluZy9jbG9zaW5nIHRhYnMgYW5kL29yIHdlYiB2aWV3cy5cbiAgICAgIC8vIEJ1Z3MgaW4gdGhlIGJyb3dzZXIgKGVzcGVjaWFsbHkgTW9iaWxlIFNhZmFyaSkgY2FuIGNhdXNlIHRoZSBzYW1wbGVSYXRlIHRvIGNoYW5nZSBmcm9tIDQ0MTAwIHRvIDQ4MDAwLlxuICAgICAgLy8gQnkgY2FsbGluZyBIb3dsZXIudW5sb2FkKCksIHdlIGNyZWF0ZSBhIG5ldyBBdWRpb0NvbnRleHQgd2l0aCB0aGUgY29ycmVjdCBzYW1wbGVSYXRlLlxuICAgICAgaWYgKCFzZWxmLl9tb2JpbGVVbmxvYWRlZCAmJiBzZWxmLmN0eC5zYW1wbGVSYXRlICE9PSA0NDEwMCkge1xuICAgICAgICBzZWxmLl9tb2JpbGVVbmxvYWRlZCA9IHRydWU7XG4gICAgICAgIHNlbGYudW5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNjcmF0Y2ggYnVmZmVyIGZvciBlbmFibGluZyBpT1MgdG8gZGlzcG9zZSBvZiB3ZWIgYXVkaW8gYnVmZmVycyBjb3JyZWN0bHksIGFzIHBlcjpcbiAgICAgIC8vIGh0dHA6Ly9zdGFja292ZXJmbG93LmNvbS9xdWVzdGlvbnMvMjQxMTk2ODRcbiAgICAgIHNlbGYuX3NjcmF0Y2hCdWZmZXIgPSBzZWxmLmN0eC5jcmVhdGVCdWZmZXIoMSwgMSwgMjIwNTApO1xuXG4gICAgICAvLyBDYWxsIHRoaXMgbWV0aG9kIG9uIHRvdWNoIHN0YXJ0IHRvIGNyZWF0ZSBhbmQgcGxheSBhIGJ1ZmZlcixcbiAgICAgIC8vIHRoZW4gY2hlY2sgaWYgdGhlIGF1ZGlvIGFjdHVhbGx5IHBsYXllZCB0byBkZXRlcm1pbmUgaWZcbiAgICAgIC8vIGF1ZGlvIGhhcyBub3cgYmVlbiB1bmxvY2tlZCBvbiBpT1MsIEFuZHJvaWQsIGV0Yy5cbiAgICAgIHZhciB1bmxvY2sgPSBmdW5jdGlvbihlKSB7XG4gICAgICAgIC8vIENyZWF0ZSBhIHBvb2wgb2YgdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0cyB0aGF0IGNhblxuICAgICAgICAvLyBiZSB1c2VkIGZvciBwbGF5aW5nIHNvdW5kcyB3aXRob3V0IHVzZXIgaW50ZXJhY3Rpb24uIEhUTUw1XG4gICAgICAgIC8vIEF1ZGlvIG9iamVjdHMgbXVzdCBiZSBpbmRpdmlkdWFsbHkgdW5sb2NrZWQsIGFzIG9wcG9zZWRcbiAgICAgICAgLy8gdG8gdGhlIFdlYkF1ZGlvIEFQSSB3aGljaCBvbmx5IG5lZWRzIGEgc2luZ2xlIGFjdGl2YXRpb24uXG4gICAgICAgIC8vIFRoaXMgbXVzdCBvY2N1ciBiZWZvcmUgV2ViQXVkaW8gc2V0dXAgb3IgdGhlIHNvdXJjZS5vbmVuZGVkXG4gICAgICAgIC8vIGV2ZW50IHdpbGwgbm90IGZpcmUuXG4gICAgICAgIHdoaWxlIChzZWxmLl9odG1sNUF1ZGlvUG9vbC5sZW5ndGggPCBzZWxmLmh0bWw1UG9vbFNpemUpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIGF1ZGlvTm9kZSA9IG5ldyBBdWRpbygpO1xuXG4gICAgICAgICAgICAvLyBNYXJrIHRoaXMgQXVkaW8gb2JqZWN0IGFzIHVubG9ja2VkIHRvIGVuc3VyZSBpdCBjYW4gZ2V0IHJldHVybmVkXG4gICAgICAgICAgICAvLyB0byB0aGUgdW5sb2NrZWQgcG9vbCB3aGVuIHJlbGVhc2VkLlxuICAgICAgICAgICAgYXVkaW9Ob2RlLl91bmxvY2tlZCA9IHRydWU7XG5cbiAgICAgICAgICAgIC8vIEFkZCB0aGUgYXVkaW8gbm9kZSB0byB0aGUgcG9vbC5cbiAgICAgICAgICAgIHNlbGYuX3JlbGVhc2VIdG1sNUF1ZGlvKGF1ZGlvTm9kZSk7XG4gICAgICAgICAgfSBjYXRjaCAoZSkge1xuICAgICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbnkgYXNzaWduZWQgYXVkaW8gbm9kZXMgYW5kIHVubG9jayB0aGVtLlxuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIHVubG9jayB0aGUgYXVkaW8gbm9kZXMuXG4gICAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9ub2RlLl91bmxvY2tlZCkge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLl91bmxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUubG9hZCgpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gRml4IEFuZHJvaWQgY2FuIG5vdCBwbGF5IGluIHN1c3BlbmQgc3RhdGUuXG4gICAgICAgIHNlbGYuX2F1dG9SZXN1bWUoKTtcblxuICAgICAgICAvLyBDcmVhdGUgYW4gZW1wdHkgYnVmZmVyLlxuICAgICAgICB2YXIgc291cmNlID0gc2VsZi5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBzZWxmLl9zY3JhdGNoQnVmZmVyO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChzZWxmLmN0eC5kZXN0aW5hdGlvbik7XG5cbiAgICAgICAgLy8gUGxheSB0aGUgZW1wdHkgYnVmZmVyLlxuICAgICAgICBpZiAodHlwZW9mIHNvdXJjZS5zdGFydCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzb3VyY2Uubm90ZU9uKDApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNvdXJjZS5zdGFydCgwKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENhbGxpbmcgcmVzdW1lKCkgb24gYSBzdGFjayBpbml0aWF0ZWQgYnkgdXNlciBnZXN0dXJlIGlzIHdoYXQgYWN0dWFsbHkgdW5sb2NrcyB0aGUgYXVkaW8gb24gQW5kcm9pZCBDaHJvbWUgPj0gNTUuXG4gICAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgucmVzdW1lID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgICAgc2VsZi5jdHgucmVzdW1lKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXR1cCBhIHRpbWVvdXQgdG8gY2hlY2sgdGhhdCB3ZSBhcmUgdW5sb2NrZWQgb24gdGhlIG5leHQgZXZlbnQgbG9vcC5cbiAgICAgICAgc291cmNlLm9uZW5kZWQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzb3VyY2UuZGlzY29ubmVjdCgwKTtcblxuICAgICAgICAgIC8vIFVwZGF0ZSB0aGUgdW5sb2NrZWQgc3RhdGUgYW5kIHByZXZlbnQgdGhpcyBjaGVjayBmcm9tIGhhcHBlbmluZyBhZ2Fpbi5cbiAgICAgICAgICBzZWxmLl9hdWRpb1VubG9ja2VkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFJlbW92ZSB0aGUgdG91Y2ggc3RhcnQgbGlzdGVuZXIuXG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigndG91Y2hzdGFydCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigndG91Y2hlbmQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrLCB0cnVlKTtcblxuICAgICAgICAgIC8vIExldCBhbGwgc291bmRzIGtub3cgdGhhdCBhdWRpbyBoYXMgYmVlbiB1bmxvY2tlZC5cbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIHNlbGYuX2hvd2xzW2ldLl9lbWl0KCd1bmxvY2snKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBhIHRvdWNoIHN0YXJ0IGxpc3RlbmVyIHRvIGF0dGVtcHQgYW4gdW5sb2NrIGluLlxuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigndG91Y2hzdGFydCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCd0b3VjaGVuZCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrLCB0cnVlKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldCBhbiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3QgZnJvbSB0aGUgcG9vbC4gSWYgbm9uZSBhcmUgbGVmdCxcbiAgICAgKiByZXR1cm4gYSBuZXcgQXVkaW8gb2JqZWN0IGFuZCB0aHJvdyBhIHdhcm5pbmcuXG4gICAgICogQHJldHVybiB7QXVkaW99IEhUTUw1IEF1ZGlvIG9iamVjdC5cbiAgICAgKi9cbiAgICBfb2J0YWluSHRtbDVBdWRpbzogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBSZXR1cm4gdGhlIG5leHQgb2JqZWN0IGZyb20gdGhlIHBvb2wgaWYgb25lIGV4aXN0cy5cbiAgICAgIGlmIChzZWxmLl9odG1sNUF1ZGlvUG9vbC5sZW5ndGgpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX2h0bWw1QXVkaW9Qb29sLnBvcCgpO1xuICAgICAgfVxuXG4gICAgICAvLy5DaGVjayBpZiB0aGUgYXVkaW8gaXMgbG9ja2VkIGFuZCB0aHJvdyBhIHdhcm5pbmcuXG4gICAgICB2YXIgdGVzdFBsYXkgPSBuZXcgQXVkaW8oKS5wbGF5KCk7XG4gICAgICBpZiAodGVzdFBsYXkgJiYgdHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmICh0ZXN0UGxheSBpbnN0YW5jZW9mIFByb21pc2UgfHwgdHlwZW9mIHRlc3RQbGF5LnRoZW4gPT09ICdmdW5jdGlvbicpKSB7XG4gICAgICAgIHRlc3RQbGF5LmNhdGNoKGZ1bmN0aW9uKCkge1xuICAgICAgICAgIGNvbnNvbGUud2FybignSFRNTDUgQXVkaW8gcG9vbCBleGhhdXN0ZWQsIHJldHVybmluZyBwb3RlbnRpYWxseSBsb2NrZWQgYXVkaW8gb2JqZWN0LicpO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIG5ldyBBdWRpbygpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gYW4gYWN0aXZhdGVkIEhUTUw1IEF1ZGlvIG9iamVjdCB0byB0aGUgcG9vbC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3JlbGVhc2VIdG1sNUF1ZGlvOiBmdW5jdGlvbihhdWRpbykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gRG9uJ3QgYWRkIGF1ZGlvIHRvIHRoZSBwb29sIGlmIHdlIGRvbid0IGtub3cgaWYgaXQgaGFzIGJlZW4gdW5sb2NrZWQuXG4gICAgICBpZiAoYXVkaW8uX3VubG9ja2VkKSB7XG4gICAgICAgIHNlbGYuX2h0bWw1QXVkaW9Qb29sLnB1c2goYXVkaW8pO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQXV0b21hdGljYWxseSBzdXNwZW5kIHRoZSBXZWIgQXVkaW8gQXVkaW9Db250ZXh0IGFmdGVyIG5vIHNvdW5kIGhhcyBwbGF5ZWQgZm9yIDMwIHNlY29uZHMuXG4gICAgICogVGhpcyBzYXZlcyBwcm9jZXNzaW5nL2VuZXJneSBhbmQgZml4ZXMgdmFyaW91cyBicm93c2VyLXNwZWNpZmljIGJ1Z3Mgd2l0aCBhdWRpbyBnZXR0aW5nIHN0dWNrLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfYXV0b1N1c3BlbmQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoIXNlbGYuYXV0b1N1c3BlbmQgfHwgIXNlbGYuY3R4IHx8IHR5cGVvZiBzZWxmLmN0eC5zdXNwZW5kID09PSAndW5kZWZpbmVkJyB8fCAhSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBpZiBhbnkgc291bmRzIGFyZSBwbGF5aW5nLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8c2VsZi5faG93bHNbaV0uX3NvdW5kcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fc291bmRzW2pdLl9wYXVzZWQpIHtcbiAgICAgICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIHNvdW5kIGhhcyBwbGF5ZWQgYWZ0ZXIgMzAgc2Vjb25kcywgc3VzcGVuZCB0aGUgY29udGV4dC5cbiAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IHNldFRpbWVvdXQoZnVuY3Rpb24oKSB7XG4gICAgICAgIGlmICghc2VsZi5hdXRvU3VzcGVuZCkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICAgIHNlbGYuc3RhdGUgPSAnc3VzcGVuZGluZyc7XG5cbiAgICAgICAgLy8gSGFuZGxlIHVwZGF0aW5nIHRoZSBzdGF0ZSBvZiB0aGUgYXVkaW8gY29udGV4dCBhZnRlciBzdXNwZW5kaW5nLlxuICAgICAgICB2YXIgaGFuZGxlU3VzcGVuc2lvbiA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RhdGUgPSAnc3VzcGVuZGVkJztcblxuICAgICAgICAgIGlmIChzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQpIHtcbiAgICAgICAgICAgIGRlbGV0ZSBzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQ7XG4gICAgICAgICAgICBzZWxmLl9hdXRvUmVzdW1lKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIEVpdGhlciB0aGUgc3RhdGUgZ2V0cyBzdXNwZW5kZWQgb3IgaXQgaXMgaW50ZXJydXB0ZWQuXG4gICAgICAgIC8vIEVpdGhlciB3YXksIHdlIG5lZWQgdG8gdXBkYXRlIHRoZSBzdGF0ZSB0byBzdXNwZW5kZWQuXG4gICAgICAgIHNlbGYuY3R4LnN1c3BlbmQoKS50aGVuKGhhbmRsZVN1c3BlbnNpb24sIGhhbmRsZVN1c3BlbnNpb24pO1xuICAgICAgfSwgMzAwMDApO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQXV0b21hdGljYWxseSByZXN1bWUgdGhlIFdlYiBBdWRpbyBBdWRpb0NvbnRleHQgd2hlbiBhIG5ldyBzb3VuZCBpcyBwbGF5ZWQuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9hdXRvUmVzdW1lOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKCFzZWxmLmN0eCB8fCB0eXBlb2Ygc2VsZi5jdHgucmVzdW1lID09PSAndW5kZWZpbmVkJyB8fCAhSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIHNlbGYuY3R4LnN0YXRlICE9PSAnaW50ZXJydXB0ZWQnICYmIHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgc2VsZi5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIHNlbGYuY3R4LnN0YXRlID09PSAnaW50ZXJydXB0ZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4LnJlc3VtZSgpLnRoZW4oZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGF0ZSA9ICdydW5uaW5nJztcblxuICAgICAgICAgIC8vIEVtaXQgdG8gYWxsIEhvd2xzIHRoYXQgdGhlIGF1ZGlvIGhhcyByZXN1bWVkLlxuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgc2VsZi5faG93bHNbaV0uX2VtaXQoJ3Jlc3VtZScpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgaWYgKHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3N1c3BlbmRpbmcnKSB7XG4gICAgICAgIHNlbGYuX3Jlc3VtZUFmdGVyU3VzcGVuZCA9IHRydWU7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cbiAgfTtcblxuICAvLyBTZXR1cCB0aGUgZ2xvYmFsIGF1ZGlvIGNvbnRyb2xsZXIuXG4gIHZhciBIb3dsZXIgPSBuZXcgSG93bGVyR2xvYmFsKCk7XG5cbiAgLyoqIEdyb3VwIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSBhbiBhdWRpbyBncm91cCBjb250cm9sbGVyLlxuICAgKiBAcGFyYW0ge09iamVjdH0gbyBQYXNzZWQgaW4gcHJvcGVydGllcyBmb3IgdGhpcyBncm91cC5cbiAgICovXG4gIHZhciBIb3dsID0gZnVuY3Rpb24obykge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFRocm93IGFuIGVycm9yIGlmIG5vIHNvdXJjZSBpcyBwcm92aWRlZC5cbiAgICBpZiAoIW8uc3JjIHx8IG8uc3JjLmxlbmd0aCA9PT0gMCkge1xuICAgICAgY29uc29sZS5lcnJvcignQW4gYXJyYXkgb2Ygc291cmNlIGZpbGVzIG11c3QgYmUgcGFzc2VkIHdpdGggYW55IG5ldyBIb3dsLicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHNlbGYuaW5pdChvKTtcbiAgfTtcbiAgSG93bC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSBhIG5ldyBIb3dsIGdyb3VwIG9iamVjdC5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG8gUGFzc2VkIGluIHByb3BlcnRpZXMgZm9yIHRoaXMgZ3JvdXAuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbihvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHdlIGRvbid0IGhhdmUgYW4gQXVkaW9Db250ZXh0IGNyZWF0ZWQgeWV0LCBydW4gdGhlIHNldHVwLlxuICAgICAgaWYgKCFIb3dsZXIuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9hdXRvcGxheSA9IG8uYXV0b3BsYXkgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9mb3JtYXQgPSAodHlwZW9mIG8uZm9ybWF0ICE9PSAnc3RyaW5nJykgPyBvLmZvcm1hdCA6IFtvLmZvcm1hdF07XG4gICAgICBzZWxmLl9odG1sNSA9IG8uaHRtbDUgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9tdXRlZCA9IG8ubXV0ZSB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX2xvb3AgPSBvLmxvb3AgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9wb29sID0gby5wb29sIHx8IDU7XG4gICAgICBzZWxmLl9wcmVsb2FkID0gKHR5cGVvZiBvLnByZWxvYWQgPT09ICdib29sZWFuJyB8fCBvLnByZWxvYWQgPT09ICdtZXRhZGF0YScpID8gby5wcmVsb2FkIDogdHJ1ZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBvLnJhdGUgfHwgMTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9IG8uc3ByaXRlIHx8IHt9O1xuICAgICAgc2VsZi5fc3JjID0gKHR5cGVvZiBvLnNyYyAhPT0gJ3N0cmluZycpID8gby5zcmMgOiBbby5zcmNdO1xuICAgICAgc2VsZi5fdm9sdW1lID0gby52b2x1bWUgIT09IHVuZGVmaW5lZCA/IG8udm9sdW1lIDogMTtcbiAgICAgIHNlbGYuX3hociA9IHtcbiAgICAgICAgbWV0aG9kOiBvLnhociAmJiBvLnhoci5tZXRob2QgPyBvLnhoci5tZXRob2QgOiAnR0VUJyxcbiAgICAgICAgaGVhZGVyczogby54aHIgJiYgby54aHIuaGVhZGVycyA/IG8ueGhyLmhlYWRlcnMgOiBudWxsLFxuICAgICAgICB3aXRoQ3JlZGVudGlhbHM6IG8ueGhyICYmIG8ueGhyLndpdGhDcmVkZW50aWFscyA/IG8ueGhyLndpdGhDcmVkZW50aWFscyA6IGZhbHNlLFxuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgYWxsIG90aGVyIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gMDtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ3VubG9hZGVkJztcbiAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgc2VsZi5fZW5kVGltZXJzID0ge307XG4gICAgICBzZWxmLl9xdWV1ZSA9IFtdO1xuICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcblxuICAgICAgLy8gU2V0dXAgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgc2VsZi5fb25lbmQgPSBvLm9uZW5kID8gW3tmbjogby5vbmVuZH1dIDogW107XG4gICAgICBzZWxmLl9vbmZhZGUgPSBvLm9uZmFkZSA/IFt7Zm46IG8ub25mYWRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubG9hZCA9IG8ub25sb2FkID8gW3tmbjogby5vbmxvYWR9XSA6IFtdO1xuICAgICAgc2VsZi5fb25sb2FkZXJyb3IgPSBvLm9ubG9hZGVycm9yID8gW3tmbjogby5vbmxvYWRlcnJvcn1dIDogW107XG4gICAgICBzZWxmLl9vbnBsYXllcnJvciA9IG8ub25wbGF5ZXJyb3IgPyBbe2ZuOiBvLm9ucGxheWVycm9yfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGF1c2UgPSBvLm9ucGF1c2UgPyBbe2ZuOiBvLm9ucGF1c2V9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wbGF5ID0gby5vbnBsYXkgPyBbe2ZuOiBvLm9ucGxheX1dIDogW107XG4gICAgICBzZWxmLl9vbnN0b3AgPSBvLm9uc3RvcCA/IFt7Zm46IG8ub25zdG9wfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubXV0ZSA9IG8ub25tdXRlID8gW3tmbjogby5vbm11dGV9XSA6IFtdO1xuICAgICAgc2VsZi5fb252b2x1bWUgPSBvLm9udm9sdW1lID8gW3tmbjogby5vbnZvbHVtZX1dIDogW107XG4gICAgICBzZWxmLl9vbnJhdGUgPSBvLm9ucmF0ZSA/IFt7Zm46IG8ub25yYXRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29uc2VlayA9IG8ub25zZWVrID8gW3tmbjogby5vbnNlZWt9XSA6IFtdO1xuICAgICAgc2VsZi5fb251bmxvY2sgPSBvLm9udW5sb2NrID8gW3tmbjogby5vbnVubG9ja31dIDogW107XG4gICAgICBzZWxmLl9vbnJlc3VtZSA9IFtdO1xuXG4gICAgICAvLyBXZWIgQXVkaW8gb3IgSFRNTDUgQXVkaW8/XG4gICAgICBzZWxmLl93ZWJBdWRpbyA9IEhvd2xlci51c2luZ1dlYkF1ZGlvICYmICFzZWxmLl9odG1sNTtcblxuICAgICAgLy8gQXV0b21hdGljYWxseSB0cnkgdG8gZW5hYmxlIGF1ZGlvLlxuICAgICAgaWYgKHR5cGVvZiBIb3dsZXIuY3R4ICE9PSAndW5kZWZpbmVkJyAmJiBIb3dsZXIuY3R4ICYmIEhvd2xlci5hdXRvVW5sb2NrKSB7XG4gICAgICAgIEhvd2xlci5fdW5sb2NrQXVkaW8oKTtcbiAgICAgIH1cblxuICAgICAgLy8gS2VlcCB0cmFjayBvZiB0aGlzIEhvd2wgZ3JvdXAgaW4gdGhlIGdsb2JhbCBjb250cm9sbGVyLlxuICAgICAgSG93bGVyLl9ob3dscy5wdXNoKHNlbGYpO1xuXG4gICAgICAvLyBJZiB0aGV5IHNlbGVjdGVkIGF1dG9wbGF5LCBhZGQgYSBwbGF5IGV2ZW50IHRvIHRoZSBsb2FkIHF1ZXVlLlxuICAgICAgaWYgKHNlbGYuX2F1dG9wbGF5KSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGxheScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGxheSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExvYWQgdGhlIHNvdXJjZSBmaWxlIHVubGVzcyBvdGhlcndpc2Ugc3BlY2lmaWVkLlxuICAgICAgaWYgKHNlbGYuX3ByZWxvYWQgJiYgc2VsZi5fcHJlbG9hZCAhPT0gJ25vbmUnKSB7XG4gICAgICAgIHNlbGYubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTG9hZCB0aGUgYXVkaW8gZmlsZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgbG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgdXJsID0gbnVsbDtcblxuICAgICAgLy8gSWYgbm8gYXVkaW8gaXMgYXZhaWxhYmxlLCBxdWl0IGltbWVkaWF0ZWx5LlxuICAgICAgaWYgKEhvd2xlci5ub0F1ZGlvKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdObyBhdWRpbyBzdXBwb3J0LicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSBvdXIgc291cmNlIGlzIGluIGFuIGFycmF5LlxuICAgICAgaWYgKHR5cGVvZiBzZWxmLl9zcmMgPT09ICdzdHJpbmcnKSB7XG4gICAgICAgIHNlbGYuX3NyYyA9IFtzZWxmLl9zcmNdO1xuICAgICAgfVxuXG4gICAgICAvLyBMb29wIHRocm91Z2ggdGhlIHNvdXJjZXMgYW5kIHBpY2sgdGhlIGZpcnN0IG9uZSB0aGF0IGlzIGNvbXBhdGlibGUuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc3JjLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHZhciBleHQsIHN0cjtcblxuICAgICAgICBpZiAoc2VsZi5fZm9ybWF0ICYmIHNlbGYuX2Zvcm1hdFtpXSkge1xuICAgICAgICAgIC8vIElmIGFuIGV4dGVuc2lvbiB3YXMgc3BlY2lmaWVkLCB1c2UgdGhhdCBpbnN0ZWFkLlxuICAgICAgICAgIGV4dCA9IHNlbGYuX2Zvcm1hdFtpXTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdXJjZSBpcyBhIHN0cmluZy5cbiAgICAgICAgICBzdHIgPSBzZWxmLl9zcmNbaV07XG4gICAgICAgICAgaWYgKHR5cGVvZiBzdHIgIT09ICdzdHJpbmcnKSB7XG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm9uLXN0cmluZyBmb3VuZCBpbiBzZWxlY3RlZCBhdWRpbyBzb3VyY2VzIC0gaWdub3JpbmcuJyk7XG4gICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBFeHRyYWN0IHRoZSBmaWxlIGV4dGVuc2lvbiBmcm9tIHRoZSBVUkwgb3IgYmFzZTY0IGRhdGEgVVJJLlxuICAgICAgICAgIGV4dCA9IC9eZGF0YTphdWRpb1xcLyhbXjssXSspOy9pLmV4ZWMoc3RyKTtcbiAgICAgICAgICBpZiAoIWV4dCkge1xuICAgICAgICAgICAgZXh0ID0gL1xcLihbXi5dKykkLy5leGVjKHN0ci5zcGxpdCgnPycsIDEpWzBdKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoZXh0KSB7XG4gICAgICAgICAgICBleHQgPSBleHRbMV0udG9Mb3dlckNhc2UoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb2cgYSB3YXJuaW5nIGlmIG5vIGV4dGVuc2lvbiB3YXMgZm91bmQuXG4gICAgICAgIGlmICghZXh0KSB7XG4gICAgICAgICAgY29uc29sZS53YXJuKCdObyBmaWxlIGV4dGVuc2lvbiB3YXMgZm91bmQuIENvbnNpZGVyIHVzaW5nIHRoZSBcImZvcm1hdFwiIHByb3BlcnR5IG9yIHNwZWNpZnkgYW4gZXh0ZW5zaW9uLicpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2hlY2sgaWYgdGhpcyBleHRlbnNpb24gaXMgYXZhaWxhYmxlLlxuICAgICAgICBpZiAoZXh0ICYmIEhvd2xlci5jb2RlY3MoZXh0KSkge1xuICAgICAgICAgIHVybCA9IHNlbGYuX3NyY1tpXTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoIXVybCkge1xuICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm8gY29kZWMgc3VwcG9ydCBmb3Igc2VsZWN0ZWQgYXVkaW8gc291cmNlcy4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9zcmMgPSB1cmw7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkaW5nJztcblxuICAgICAgLy8gSWYgdGhlIGhvc3RpbmcgcGFnZSBpcyBIVFRQUyBhbmQgdGhlIHNvdXJjZSBpc24ndCxcbiAgICAgIC8vIGRyb3AgZG93biB0byBIVE1MNSBBdWRpbyB0byBhdm9pZCBNaXhlZCBDb250ZW50IGVycm9ycy5cbiAgICAgIGlmICh3aW5kb3cubG9jYXRpb24ucHJvdG9jb2wgPT09ICdodHRwczonICYmIHVybC5zbGljZSgwLCA1KSA9PT0gJ2h0dHA6Jykge1xuICAgICAgICBzZWxmLl9odG1sNSA9IHRydWU7XG4gICAgICAgIHNlbGYuX3dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIC8vIENyZWF0ZSBhIG5ldyBzb3VuZCBvYmplY3QgYW5kIGFkZCBpdCB0byB0aGUgcG9vbC5cbiAgICAgIG5ldyBTb3VuZChzZWxmKTtcblxuICAgICAgLy8gTG9hZCBhbmQgZGVjb2RlIHRoZSBhdWRpbyBkYXRhIGZvciBwbGF5YmFjay5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICBsb2FkQnVmZmVyKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUGxheSBhIHNvdW5kIG9yIHJlc3VtZSBwcmV2aW91cyBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmcvTnVtYmVyfSBzcHJpdGUgICBTcHJpdGUgbmFtZSBmb3Igc3ByaXRlIHBsYXliYWNrIG9yIHNvdW5kIGlkIHRvIGNvbnRpbnVlIHByZXZpb3VzLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGludGVybmFsIEludGVybmFsIFVzZTogdHJ1ZSBwcmV2ZW50cyBldmVudCBmaXJpbmcuXG4gICAgICogQHJldHVybiB7TnVtYmVyfSAgICAgICAgICBTb3VuZCBJRC5cbiAgICAgKi9cbiAgICBwbGF5OiBmdW5jdGlvbihzcHJpdGUsIGludGVybmFsKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgaWQgPSBudWxsO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgaWYgYSBzcHJpdGUsIHNvdW5kIGlkIG9yIG5vdGhpbmcgd2FzIHBhc3NlZFxuICAgICAgaWYgKHR5cGVvZiBzcHJpdGUgPT09ICdudW1iZXInKSB7XG4gICAgICAgIGlkID0gc3ByaXRlO1xuICAgICAgICBzcHJpdGUgPSBudWxsO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygc3ByaXRlID09PSAnc3RyaW5nJyAmJiBzZWxmLl9zdGF0ZSA9PT0gJ2xvYWRlZCcgJiYgIXNlbGYuX3Nwcml0ZVtzcHJpdGVdKSB7XG4gICAgICAgIC8vIElmIHRoZSBwYXNzZWQgc3ByaXRlIGRvZXNuJ3QgZXhpc3QsIGRvIG5vdGhpbmcuXG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygc3ByaXRlID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAvLyBVc2UgdGhlIGRlZmF1bHQgc291bmQgc3ByaXRlIChwbGF5cyB0aGUgZnVsbCBhdWRpbyBsZW5ndGgpLlxuICAgICAgICBzcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHNpbmdsZSBwYXVzZWQgc291bmQgdGhhdCBpc24ndCBlbmRlZC5cbiAgICAgICAgLy8gSWYgdGhlcmUgaXMsIHBsYXkgdGhhdCBzb3VuZC4gSWYgbm90LCBjb250aW51ZSBhcyB1c3VhbC5cbiAgICAgICAgaWYgKCFzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHZhciBudW0gPSAwO1xuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX3BhdXNlZCAmJiAhc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgICAgICBudW0rKztcbiAgICAgICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbaV0uX2lkO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChudW0gPT09IDEpIHtcbiAgICAgICAgICAgIHNwcml0ZSA9IG51bGw7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGlkID0gbnVsbDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gR2V0IHRoZSBzZWxlY3RlZCBub2RlLCBvciBnZXQgb25lIGZyb20gdGhlIHBvb2wuXG4gICAgICB2YXIgc291bmQgPSBpZCA/IHNlbGYuX3NvdW5kQnlJZChpZCkgOiBzZWxmLl9pbmFjdGl2ZVNvdW5kKCk7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBkb2Vzbid0IGV4aXN0LCBkbyBub3RoaW5nLlxuICAgICAgaWYgKCFzb3VuZCkge1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH1cblxuICAgICAgLy8gU2VsZWN0IHRoZSBzcHJpdGUgZGVmaW5pdGlvbi5cbiAgICAgIGlmIChpZCAmJiAhc3ByaXRlKSB7XG4gICAgICAgIHNwcml0ZSA9IHNvdW5kLl9zcHJpdGUgfHwgJ19fZGVmYXVsdCc7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCB3ZSBtdXN0IHdhaXQgdG8gZ2V0IHRoZSBhdWRpbydzIGR1cmF0aW9uLlxuICAgICAgLy8gV2UgYWxzbyBuZWVkIHRvIHdhaXQgdG8gbWFrZSBzdXJlIHdlIGRvbid0IHJ1biBpbnRvIHJhY2UgY29uZGl0aW9ucyB3aXRoXG4gICAgICAvLyB0aGUgb3JkZXIgb2YgZnVuY3Rpb24gY2FsbHMuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICAgIC8vIFNldCB0aGUgc3ByaXRlIHZhbHVlIG9uIHRoaXMgc291bmQuXG4gICAgICAgIHNvdW5kLl9zcHJpdGUgPSBzcHJpdGU7XG5cbiAgICAgICAgLy8gTWFyayB0aGlzIHNvdW5kIGFzIG5vdCBlbmRlZCBpbiBjYXNlIGFub3RoZXIgc291bmQgaXMgcGxheWVkIGJlZm9yZSB0aGlzIG9uZSBsb2Fkcy5cbiAgICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG5cbiAgICAgICAgLy8gQWRkIHRoZSBzb3VuZCB0byB0aGUgcXVldWUgdG8gYmUgcGxheWVkIG9uIGxvYWQuXG4gICAgICAgIHZhciBzb3VuZElkID0gc291bmQuX2lkO1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BsYXknLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBsYXkoc291bmRJZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc291bmRJZDtcbiAgICAgIH1cblxuICAgICAgLy8gRG9uJ3QgcGxheSB0aGUgc291bmQgaWYgYW4gaWQgd2FzIHBhc3NlZCBhbmQgaXQgaXMgYWxyZWFkeSBwbGF5aW5nLlxuICAgICAgaWYgKGlkICYmICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgIC8vIFRyaWdnZXIgdGhlIHBsYXkgZXZlbnQsIGluIG9yZGVyIHRvIGtlZXAgaXRlcmF0aW5nIHRocm91Z2ggcXVldWUuXG4gICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoJ3BsYXknKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBzb3VuZC5faWQ7XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgQXVkaW9Db250ZXh0IGlzbid0IHN1c3BlbmRlZCwgYW5kIHJlc3VtZSBpdCBpZiBpdCBpcy5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICBIb3dsZXIuX2F1dG9SZXN1bWUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGV0ZXJtaW5lIGhvdyBsb25nIHRvIHBsYXkgZm9yIGFuZCB3aGVyZSB0byBzdGFydCBwbGF5aW5nLlxuICAgICAgdmFyIHNlZWsgPSBNYXRoLm1heCgwLCBzb3VuZC5fc2VlayA+IDAgPyBzb3VuZC5fc2VlayA6IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdIC8gMTAwMCk7XG4gICAgICB2YXIgZHVyYXRpb24gPSBNYXRoLm1heCgwLCAoKHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdICsgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMV0pIC8gMTAwMCkgLSBzZWVrKTtcbiAgICAgIHZhciB0aW1lb3V0ID0gKGR1cmF0aW9uICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG4gICAgICB2YXIgc3RhcnQgPSBzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSAvIDEwMDA7XG4gICAgICB2YXIgc3RvcCA9IChzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzFdKSAvIDEwMDA7XG4gICAgICBzb3VuZC5fc3ByaXRlID0gc3ByaXRlO1xuXG4gICAgICAvLyBNYXJrIHRoZSBzb3VuZCBhcyBlbmRlZCBpbnN0YW50bHkgc28gdGhhdCB0aGlzIGFzeW5jIHBsYXliYWNrXG4gICAgICAvLyBkb2Vzbid0IGdldCBncmFiYmVkIGJ5IGFub3RoZXIgY2FsbCB0byBwbGF5IHdoaWxlIHRoaXMgb25lIHdhaXRzIHRvIHN0YXJ0LlxuICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgcGFyYW1ldGVycyBvZiB0aGUgc291bmQuXG4gICAgICB2YXIgc2V0UGFyYW1zID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIHNvdW5kLl9wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgc291bmQuX3NlZWsgPSBzZWVrO1xuICAgICAgICBzb3VuZC5fc3RhcnQgPSBzdGFydDtcbiAgICAgICAgc291bmQuX3N0b3AgPSBzdG9wO1xuICAgICAgICBzb3VuZC5fbG9vcCA9ICEhKHNvdW5kLl9sb29wIHx8IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzJdKTtcbiAgICAgIH07XG5cbiAgICAgIC8vIEVuZCB0aGUgc291bmQgaW5zdGFudGx5IGlmIHNlZWsgaXMgYXQgdGhlIGVuZC5cbiAgICAgIGlmIChzZWVrID49IHN0b3ApIHtcbiAgICAgICAgc2VsZi5fZW5kZWQoc291bmQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIEJlZ2luIHRoZSBhY3R1YWwgcGxheWJhY2suXG4gICAgICB2YXIgbm9kZSA9IHNvdW5kLl9ub2RlO1xuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIEZpcmUgdGhpcyB3aGVuIHRoZSBzb3VuZCBpcyByZWFkeSB0byBwbGF5IHRvIGJlZ2luIFdlYiBBdWRpbyBwbGF5YmFjay5cbiAgICAgICAgdmFyIHBsYXlXZWJBdWRpbyA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgc2V0UGFyYW1zKCk7XG4gICAgICAgICAgc2VsZi5fcmVmcmVzaEJ1ZmZlcihzb3VuZCk7XG5cbiAgICAgICAgICAvLyBTZXR1cCB0aGUgcGxheWJhY2sgcGFyYW1zLlxuICAgICAgICAgIHZhciB2b2wgPSAoc291bmQuX211dGVkIHx8IHNlbGYuX211dGVkKSA/IDAgOiBzb3VuZC5fdm9sdW1lO1xuICAgICAgICAgIG5vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2wsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgICAgICAgLy8gUGxheSB0aGUgc291bmQgdXNpbmcgdGhlIHN1cHBvcnRlZCBtZXRob2QuXG4gICAgICAgICAgaWYgKHR5cGVvZiBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgIHNvdW5kLl9sb29wID8gbm9kZS5idWZmZXJTb3VyY2Uubm90ZUdyYWluT24oMCwgc2VlaywgODY0MDApIDogbm9kZS5idWZmZXJTb3VyY2Uubm90ZUdyYWluT24oMCwgc2VlaywgZHVyYXRpb24pO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzb3VuZC5fbG9vcCA/IG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0KDAsIHNlZWssIDg2NDAwKSA6IG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0KDAsIHNlZWssIGR1cmF0aW9uKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBTdGFydCBhIG5ldyB0aW1lciBpZiBub25lIGlzIHByZXNlbnQuXG4gICAgICAgICAgaWYgKHRpbWVvdXQgIT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgIHNldFRpbWVvdXQoZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgICAgIH0sIDApO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICBpZiAoSG93bGVyLnN0YXRlID09PSAncnVubmluZycgJiYgSG93bGVyLmN0eC5zdGF0ZSAhPT0gJ2ludGVycnVwdGVkJykge1xuICAgICAgICAgIHBsYXlXZWJBdWRpbygpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFdhaXQgZm9yIHRoZSBhdWRpbyBjb250ZXh0IHRvIHJlc3VtZSBiZWZvcmUgcGxheWluZy5cbiAgICAgICAgICBzZWxmLm9uY2UoJ3Jlc3VtZScsIHBsYXlXZWJBdWRpbyk7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEZpcmUgdGhpcyB3aGVuIHRoZSBzb3VuZCBpcyByZWFkeSB0byBwbGF5IHRvIGJlZ2luIEhUTUw1IEF1ZGlvIHBsYXliYWNrLlxuICAgICAgICB2YXIgcGxheUh0bWw1ID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgbm9kZS5jdXJyZW50VGltZSA9IHNlZWs7XG4gICAgICAgICAgbm9kZS5tdXRlZCA9IHNvdW5kLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCB8fCBIb3dsZXIuX211dGVkIHx8IG5vZGUubXV0ZWQ7XG4gICAgICAgICAgbm9kZS52b2x1bWUgPSBzb3VuZC5fdm9sdW1lICogSG93bGVyLnZvbHVtZSgpO1xuICAgICAgICAgIG5vZGUucGxheWJhY2tSYXRlID0gc291bmQuX3JhdGU7XG5cbiAgICAgICAgICAvLyBTb21lIGJyb3dzZXJzIHdpbGwgdGhyb3cgYW4gZXJyb3IgaWYgdGhpcyBpcyBjYWxsZWQgd2l0aG91dCB1c2VyIGludGVyYWN0aW9uLlxuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICB2YXIgcGxheSA9IG5vZGUucGxheSgpO1xuXG4gICAgICAgICAgICAvLyBTdXBwb3J0IG9sZGVyIGJyb3dzZXJzIHRoYXQgZG9uJ3Qgc3VwcG9ydCBwcm9taXNlcywgYW5kIHRodXMgZG9uJ3QgaGF2ZSB0aGlzIGlzc3VlLlxuICAgICAgICAgICAgaWYgKHBsYXkgJiYgdHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmIChwbGF5IGluc3RhbmNlb2YgUHJvbWlzZSB8fCB0eXBlb2YgcGxheS50aGVuID09PSAnZnVuY3Rpb24nKSkge1xuICAgICAgICAgICAgICAvLyBJbXBsZW1lbnRzIGEgbG9jayB0byBwcmV2ZW50IERPTUV4Y2VwdGlvbjogVGhlIHBsYXkoKSByZXF1ZXN0IHdhcyBpbnRlcnJ1cHRlZCBieSBhIGNhbGwgdG8gcGF1c2UoKS5cbiAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSB0cnVlO1xuXG4gICAgICAgICAgICAgIC8vIFNldCBwYXJhbSB2YWx1ZXMgaW1tZWRpYXRlbHkuXG4gICAgICAgICAgICAgIHNldFBhcmFtcygpO1xuXG4gICAgICAgICAgICAgIC8vIFJlbGVhc2VzIHRoZSBsb2NrIGFuZCBleGVjdXRlcyBxdWV1ZWQgYWN0aW9ucy5cbiAgICAgICAgICAgICAgcGxheVxuICAgICAgICAgICAgICAgIC50aGVuKGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgICAgIG5vZGUuX3VubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgIC5jYXRjaChmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsICdQbGF5YmFjayB3YXMgdW5hYmxlIHRvIHN0YXJ0LiBUaGlzIGlzIG1vc3QgY29tbW9ubHkgYW4gaXNzdWUgJyArXG4gICAgICAgICAgICAgICAgICAgICdvbiBtb2JpbGUgZGV2aWNlcyBhbmQgQ2hyb21lIHdoZXJlIHBsYXliYWNrIHdhcyBub3Qgd2l0aGluIGEgdXNlciBpbnRlcmFjdGlvbi4nKTtcblxuICAgICAgICAgICAgICAgICAgLy8gUmVzZXQgdGhlIGVuZGVkIGFuZCBwYXVzZWQgdmFsdWVzLlxuICAgICAgICAgICAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgfSBlbHNlIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgc2V0UGFyYW1zKCk7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBTZXR0aW5nIHJhdGUgYmVmb3JlIHBsYXlpbmcgd29uJ3Qgd29yayBpbiBJRSwgc28gd2Ugc2V0IGl0IGFnYWluIGhlcmUuXG4gICAgICAgICAgICBub2RlLnBsYXliYWNrUmF0ZSA9IHNvdW5kLl9yYXRlO1xuXG4gICAgICAgICAgICAvLyBJZiB0aGUgbm9kZSBpcyBzdGlsbCBwYXVzZWQsIHRoZW4gd2UgY2FuIGFzc3VtZSB0aGVyZSB3YXMgYSBwbGF5YmFjayBpc3N1ZS5cbiAgICAgICAgICAgIGlmIChub2RlLnBhdXNlZCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsICdQbGF5YmFjayB3YXMgdW5hYmxlIHRvIHN0YXJ0LiBUaGlzIGlzIG1vc3QgY29tbW9ubHkgYW4gaXNzdWUgJyArXG4gICAgICAgICAgICAgICAgJ29uIG1vYmlsZSBkZXZpY2VzIGFuZCBDaHJvbWUgd2hlcmUgcGxheWJhY2sgd2FzIG5vdCB3aXRoaW4gYSB1c2VyIGludGVyYWN0aW9uLicpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFNldHVwIHRoZSBlbmQgdGltZXIgb24gc3ByaXRlcyBvciBsaXN0ZW4gZm9yIHRoZSBlbmRlZCBldmVudC5cbiAgICAgICAgICAgIGlmIChzcHJpdGUgIT09ICdfX2RlZmF1bHQnIHx8IHNvdW5kLl9sb29wKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgIC8vIEZpcmUgZW5kZWQgb24gdGhpcyBhdWRpbyBub2RlLlxuICAgICAgICAgICAgICAgIHNlbGYuX2VuZGVkKHNvdW5kKTtcblxuICAgICAgICAgICAgICAgIC8vIENsZWFyIHRoaXMgbGlzdGVuZXIuXG4gICAgICAgICAgICAgICAgbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdLCBmYWxzZSk7XG4gICAgICAgICAgICAgIH07XG4gICAgICAgICAgICAgIG5vZGUuYWRkRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSwgZmFsc2UpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCBlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICAvLyBJZiB0aGlzIGlzIHN0cmVhbWluZyBhdWRpbywgbWFrZSBzdXJlIHRoZSBzcmMgaXMgc2V0IGFuZCBsb2FkIGFnYWluLlxuICAgICAgICBpZiAobm9kZS5zcmMgPT09ICdkYXRhOmF1ZGlvL3dhdjtiYXNlNjQsVWtsR1JpZ0FBQUJYUVZaRlptMTBJQklBQUFBQkFBRUFSS3dBQUloWUFRQUNBQkFBQUFCa1lYUmhBZ0FBQUFFQScpIHtcbiAgICAgICAgICBub2RlLnNyYyA9IHNlbGYuX3NyYztcbiAgICAgICAgICBub2RlLmxvYWQoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFBsYXkgaW1tZWRpYXRlbHkgaWYgcmVhZHksIG9yIHdhaXQgZm9yIHRoZSAnY2FucGxheXRocm91Z2gnZSB2ZW50LlxuICAgICAgICB2YXIgbG9hZGVkTm9SZWFkeVN0YXRlID0gKHdpbmRvdyAmJiB3aW5kb3cuZWplY3RhKSB8fCAoIW5vZGUucmVhZHlTdGF0ZSAmJiBIb3dsZXIuX25hdmlnYXRvci5pc0NvY29vbkpTKTtcbiAgICAgICAgaWYgKG5vZGUucmVhZHlTdGF0ZSA+PSAzIHx8IGxvYWRlZE5vUmVhZHlTdGF0ZSkge1xuICAgICAgICAgIHBsYXlIdG1sNSgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcbiAgICAgICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkaW5nJztcblxuICAgICAgICAgIHZhciBsaXN0ZW5lciA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgICAgICAgIFxuICAgICAgICAgICAgLy8gQmVnaW4gcGxheWJhY2suXG4gICAgICAgICAgICBwbGF5SHRtbDUoKTtcblxuICAgICAgICAgICAgLy8gQ2xlYXIgdGhpcyBsaXN0ZW5lci5cbiAgICAgICAgICAgIG5vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgbGlzdGVuZXIsIGZhbHNlKTtcbiAgICAgICAgICB9O1xuICAgICAgICAgIG5vZGUuYWRkRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgbGlzdGVuZXIsIGZhbHNlKTtcblxuICAgICAgICAgIC8vIENhbmNlbCB0aGUgZW5kIHRpbWVyLlxuICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc291bmQuX2lkO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQYXVzZSBwbGF5YmFjayBhbmQgc2F2ZSBjdXJyZW50IHBvc2l0aW9uLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElEIChlbXB0eSB0byBwYXVzZSBhbGwgaW4gZ3JvdXApLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgcGF1c2U6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkIG9yIGEgcGxheSgpIHByb21pc2UgaXMgcGVuZGluZywgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHBhdXNlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwYXVzZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGF1c2UoaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIHBhdXNlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZHNbaV0pO1xuXG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCAmJiAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAgIC8vIFJlc2V0IHRoZSBzZWVrIHBvc2l0aW9uLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc2VsZi5zZWVrKGlkc1tpXSk7XG4gICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291bmQgaGFzIGJlZW4gY3JlYXRlZC5cbiAgICAgICAgICAgICAgaWYgKCFzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLm5vdGVPZmYoMCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AoMCk7XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmICghaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pIHx8IHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wYXVzZSgpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEZpcmUgdGhlIHBhdXNlIGV2ZW50LCB1bmxlc3MgYHRydWVgIGlzIHBhc3NlZCBhcyB0aGUgMm5kIGFyZ3VtZW50LlxuICAgICAgICBpZiAoIWFyZ3VtZW50c1sxXSkge1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ3BhdXNlJywgc291bmQgPyBzb3VuZC5faWQgOiBudWxsKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU3RvcCBwbGF5YmFjayBhbmQgcmVzZXQgdG8gc3RhcnQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgSUQgKGVtcHR5IHRvIHN0b3AgYWxsIGluIGdyb3VwKS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpbnRlcm5hbCBJbnRlcm5hbCBVc2U6IHRydWUgcHJldmVudHMgZXZlbnQgZmlyaW5nLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgc3RvcDogZnVuY3Rpb24oaWQsIGludGVybmFsKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gc3RvcCB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnc3RvcCcsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuc3RvcChpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgc3RvcHBlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZHNbaV0pO1xuXG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIC8vIFJlc2V0IHRoZSBzZWVrIHBvc2l0aW9uLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VuZCdzIEF1ZGlvQnVmZmVyU291cmNlTm9kZSBoYXMgYmVlbiBjcmVhdGVkLlxuICAgICAgICAgICAgICBpZiAoc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5ub3RlT2ZmKDApO1xuICAgICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCgwKTtcbiAgICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgICAgICAgICBzZWxmLl9jbGVhbkJ1ZmZlcihzb3VuZC5fbm9kZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSB8fCBzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuY3VycmVudFRpbWUgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGF1c2UoKTtcblxuICAgICAgICAgICAgICAvLyBJZiB0aGlzIGlzIGEgbGl2ZSBzdHJlYW0sIHN0b3AgZG93bmxvYWQgb25jZSB0aGUgYXVkaW8gaXMgc3RvcHBlZC5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICAgIHNlbGYuX2NsZWFyU291bmQoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgnc3RvcCcsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBNdXRlL3VubXV0ZSBhIHNpbmdsZSBzb3VuZCBvciBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBtdXRlZCBTZXQgdG8gdHJ1ZSB0byBtdXRlIGFuZCBmYWxzZSB0byB1bm11dGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgICBUaGUgc291bmQgSUQgdG8gdXBkYXRlIChvbWl0IHRvIG11dGUvdW5tdXRlIGFsbCkuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBtdXRlOiBmdW5jdGlvbihtdXRlZCwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBtdXRlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCd8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ211dGUnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLm11dGUobXV0ZWQsIGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBhcHBseWluZyBtdXRlL3VubXV0ZSB0byBhbGwgc291bmRzLCB1cGRhdGUgdGhlIGdyb3VwJ3MgdmFsdWUuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICBpZiAodHlwZW9mIG11dGVkID09PSAnYm9vbGVhbicpIHtcbiAgICAgICAgICBzZWxmLl9tdXRlZCA9IG11dGVkO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9tdXRlZDtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBtdXRlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgc291bmQuX211dGVkID0gbXV0ZWQ7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgYWN0aXZlIGZhZGUgYW5kIHNldCB0aGUgdm9sdW1lIHRvIHRoZSBlbmQgdmFsdWUuXG4gICAgICAgICAgaWYgKHNvdW5kLl9pbnRlcnZhbCkge1xuICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoc291bmQuX2lkKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUobXV0ZWQgPyAwIDogc291bmQuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUubXV0ZWQgPSBIb3dsZXIuX211dGVkID8gdHJ1ZSA6IG11dGVkO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ211dGUnLCBzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSB2b2x1bWUgb2YgdGhpcyBzb3VuZCBvciBvZiB0aGUgSG93bCBncm91cC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgdm9sdW1lKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyB2b2x1bWUgdmFsdWUuXG4gICAgICogICB2b2x1bWUoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCB2b2x1bWUuXG4gICAgICogICB2b2x1bWUodm9sKSAtPiBTZXRzIHRoZSB2b2x1bWUgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICB2b2x1bWUodm9sLCBpZCkgLT4gU2V0cyB0aGUgdm9sdW1lIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqL1xuICAgIHZvbHVtZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciB2b2wsIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoZSB2YWx1ZSBvZiB0aGUgZ3JvdXBzJyB2b2x1bWUuXG4gICAgICAgIHJldHVybiBzZWxmLl92b2x1bWU7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxIHx8IGFyZ3MubGVuZ3RoID09PSAyICYmIHR5cGVvZiBhcmdzWzFdID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgdm9sdW1lLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdm9sID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA+PSAyKSB7XG4gICAgICAgIHZvbCA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSBvciByZXR1cm4gdGhlIGN1cnJlbnQgdm9sdW1lLlxuICAgICAgdmFyIHNvdW5kO1xuICAgICAgaWYgKHR5cGVvZiB2b2wgIT09ICd1bmRlZmluZWQnICYmIHZvbCA+PSAwICYmIHZvbCA8PSAxKSB7XG4gICAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHZvbHVtZSB3aGVuIGNhcGFibGUuXG4gICAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCd8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgICAgZXZlbnQ6ICd2b2x1bWUnLFxuICAgICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgc2VsZi52b2x1bWUuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG5cbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAgdm9sdW1lLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBvbmUgb3IgYWxsIHZvbHVtZXMuXG4gICAgICAgIGlkID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8aWQubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgICAgc291bmQuX3ZvbHVtZSA9IHZvbDtcblxuICAgICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICAgIGlmICghYXJnc1syXSkge1xuICAgICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZFtpXSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUgJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS52b2x1bWUgPSB2b2wgKiBIb3dsZXIudm9sdW1lKCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3ZvbHVtZScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZCA9IGlkID8gc2VsZi5fc291bmRCeUlkKGlkKSA6IHNlbGYuX3NvdW5kc1swXTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3ZvbHVtZSA6IDA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBGYWRlIGEgY3VycmVudGx5IHBsYXlpbmcgc291bmQgYmV0d2VlbiB0d28gdm9sdW1lcyAoaWYgbm8gaWQgaXMgcGFzc2VkLCBhbGwgc291bmRzIHdpbGwgZmFkZSkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBmcm9tIFRoZSB2YWx1ZSB0byBmYWRlIGZyb20gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gdG8gICBUaGUgdm9sdW1lIHRvIGZhZGUgdG8gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbGVuICBUaW1lIGluIG1pbGxpc2Vjb25kcyB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICBUaGUgc291bmQgaWQgKG9taXQgdG8gZmFkZSBhbGwgc291bmRzKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIGZhZGU6IGZ1bmN0aW9uKGZyb20sIHRvLCBsZW4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gZmFkZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnZmFkZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuZmFkZShmcm9tLCB0bywgbGVuLCBpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gTWFrZSBzdXJlIHRoZSB0by9mcm9tL2xlbiB2YWx1ZXMgYXJlIG51bWJlcnMuXG4gICAgICBmcm9tID0gTWF0aC5taW4oTWF0aC5tYXgoMCwgcGFyc2VGbG9hdChmcm9tKSksIDEpO1xuICAgICAgdG8gPSBNYXRoLm1pbihNYXRoLm1heCgwLCBwYXJzZUZsb2F0KHRvKSksIDEpO1xuICAgICAgbGVuID0gcGFyc2VGbG9hdChsZW4pO1xuXG4gICAgICAvLyBTZXQgdGhlIHZvbHVtZSB0byB0aGUgc3RhcnQgcG9zaXRpb24uXG4gICAgICBzZWxmLnZvbHVtZShmcm9tLCBpZCk7XG5cbiAgICAgIC8vIEZhZGUgdGhlIHZvbHVtZSBvZiBvbmUgb3IgYWxsIHNvdW5kcy5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIC8vIENyZWF0ZSBhIGxpbmVhciBmYWRlIG9yIGZhbGwgYmFjayB0byB0aW1lb3V0cyB3aXRoIEhUTUw1IEF1ZGlvLlxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAvLyBTdG9wIHRoZSBwcmV2aW91cyBmYWRlIGlmIG5vIHNwcml0ZSBpcyBiZWluZyB1c2VkIChvdGhlcndpc2UsIHZvbHVtZSBoYW5kbGVzIHRoaXMpLlxuICAgICAgICAgIGlmICghaWQpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gSWYgd2UgYXJlIHVzaW5nIFdlYiBBdWRpbywgbGV0IHRoZSBuYXRpdmUgbWV0aG9kcyBkbyB0aGUgYWN0dWFsIGZhZGUuXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgIHZhciBjdXJyZW50VGltZSA9IEhvd2xlci5jdHguY3VycmVudFRpbWU7XG4gICAgICAgICAgICB2YXIgZW5kID0gY3VycmVudFRpbWUgKyAobGVuIC8gMTAwMCk7XG4gICAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gZnJvbTtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUoZnJvbSwgY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0bywgZW5kKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9zdGFydEZhZGVJbnRlcnZhbChzb3VuZCwgZnJvbSwgdG8sIGxlbiwgaWRzW2ldLCB0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU3RhcnRzIHRoZSBpbnRlcm5hbCBpbnRlcnZhbCB0byBmYWRlIGEgc291bmQuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBzb3VuZCBSZWZlcmVuY2UgdG8gc291bmQgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGZyb20gVGhlIHZhbHVlIHRvIGZhZGUgZnJvbSAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSB0byAgIFRoZSB2b2x1bWUgdG8gZmFkZSB0byAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBsZW4gIFRpbWUgaW4gbWlsbGlzZWNvbmRzIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgIFRoZSBzb3VuZCBpZCB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGlzR3JvdXAgICBJZiB0cnVlLCBzZXQgdGhlIHZvbHVtZSBvbiB0aGUgZ3JvdXAuXG4gICAgICovXG4gICAgX3N0YXJ0RmFkZUludGVydmFsOiBmdW5jdGlvbihzb3VuZCwgZnJvbSwgdG8sIGxlbiwgaWQsIGlzR3JvdXApIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciB2b2wgPSBmcm9tO1xuICAgICAgdmFyIGRpZmYgPSB0byAtIGZyb207XG4gICAgICB2YXIgc3RlcHMgPSBNYXRoLmFicyhkaWZmIC8gMC4wMSk7XG4gICAgICB2YXIgc3RlcExlbiA9IE1hdGgubWF4KDQsIChzdGVwcyA+IDApID8gbGVuIC8gc3RlcHMgOiBsZW4pO1xuICAgICAgdmFyIGxhc3RUaWNrID0gRGF0ZS5ub3coKTtcblxuICAgICAgLy8gU3RvcmUgdGhlIHZhbHVlIGJlaW5nIGZhZGVkIHRvLlxuICAgICAgc291bmQuX2ZhZGVUbyA9IHRvO1xuXG4gICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSB2YWx1ZSBvbiBlYWNoIGludGVydmFsIHRpY2suXG4gICAgICBzb3VuZC5faW50ZXJ2YWwgPSBzZXRJbnRlcnZhbChmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgYmFzZWQgb24gdGhlIHRpbWUgc2luY2UgdGhlIGxhc3QgdGljay5cbiAgICAgICAgdmFyIHRpY2sgPSAoRGF0ZS5ub3coKSAtIGxhc3RUaWNrKSAvIGxlbjtcbiAgICAgICAgbGFzdFRpY2sgPSBEYXRlLm5vdygpO1xuICAgICAgICB2b2wgKz0gZGlmZiAqIHRpY2s7XG5cbiAgICAgICAgLy8gUm91bmQgdG8gd2l0aGluIDIgZGVjaW1hbCBwb2ludHMuXG4gICAgICAgIHZvbCA9IE1hdGgucm91bmQodm9sICogMTAwKSAvIDEwMDtcblxuICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHZvbHVtZSBpcyBpbiB0aGUgcmlnaHQgYm91bmRzLlxuICAgICAgICBpZiAoZGlmZiA8IDApIHtcbiAgICAgICAgICB2b2wgPSBNYXRoLm1heCh0bywgdm9sKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2b2wgPSBNYXRoLm1pbih0bywgdm9sKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENoYW5nZSB0aGUgdm9sdW1lLlxuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYudm9sdW1lKHZvbCwgc291bmQuX2lkLCB0cnVlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAncyB2b2x1bWUuXG4gICAgICAgIGlmIChpc0dyb3VwKSB7XG4gICAgICAgICAgc2VsZi5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gV2hlbiB0aGUgZmFkZSBpcyBjb21wbGV0ZSwgc3RvcCBpdCBhbmQgZmlyZSBldmVudC5cbiAgICAgICAgaWYgKCh0byA8IGZyb20gJiYgdm9sIDw9IHRvKSB8fCAodG8gPiBmcm9tICYmIHZvbCA+PSB0bykpIHtcbiAgICAgICAgICBjbGVhckludGVydmFsKHNvdW5kLl9pbnRlcnZhbCk7XG4gICAgICAgICAgc291bmQuX2ludGVydmFsID0gbnVsbDtcbiAgICAgICAgICBzb3VuZC5fZmFkZVRvID0gbnVsbDtcbiAgICAgICAgICBzZWxmLnZvbHVtZSh0bywgc291bmQuX2lkKTtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdmYWRlJywgc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfSwgc3RlcExlbik7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEludGVybmFsIG1ldGhvZCB0aGF0IHN0b3BzIHRoZSBjdXJyZW50bHkgcGxheWluZyBmYWRlIHdoZW5cbiAgICAgKiBhIG5ldyBmYWRlIHN0YXJ0cywgdm9sdW1lIGlzIGNoYW5nZWQgb3IgdGhlIHNvdW5kIGlzIHN0b3BwZWQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfc3RvcEZhZGU6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuXG4gICAgICBpZiAoc291bmQgJiYgc291bmQuX2ludGVydmFsKSB7XG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzKEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgY2xlYXJJbnRlcnZhbChzb3VuZC5faW50ZXJ2YWwpO1xuICAgICAgICBzb3VuZC5faW50ZXJ2YWwgPSBudWxsO1xuICAgICAgICBzZWxmLnZvbHVtZShzb3VuZC5fZmFkZVRvLCBpZCk7XG4gICAgICAgIHNvdW5kLl9mYWRlVG8gPSBudWxsO1xuICAgICAgICBzZWxmLl9lbWl0KCdmYWRlJywgaWQpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgbG9vcCBwYXJhbWV0ZXIgb24gYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgbG9vcCgpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3MgbG9vcCB2YWx1ZS5cbiAgICAgKiAgIGxvb3AoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgbG9vcCB2YWx1ZS5cbiAgICAgKiAgIGxvb3AobG9vcCkgLT4gU2V0cyB0aGUgbG9vcCB2YWx1ZSBmb3IgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICBsb29wKGxvb3AsIGlkKSAtPiBTZXRzIHRoZSBsb29wIHZhbHVlIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL0Jvb2xlYW59IFJldHVybnMgc2VsZiBvciBjdXJyZW50IGxvb3AgdmFsdWUuXG4gICAgICovXG4gICAgbG9vcDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciBsb29wLCBpZCwgc291bmQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGZvciBsb29wIGFuZCBpZC5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBSZXR1cm4gdGhlIGdyb3UncyBsb29wIHZhbHVlLlxuICAgICAgICByZXR1cm4gc2VsZi5fbG9vcDtcbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBhcmdzWzBdID09PSAnYm9vbGVhbicpIHtcbiAgICAgICAgICBsb29wID0gYXJnc1swXTtcbiAgICAgICAgICBzZWxmLl9sb29wID0gbG9vcDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBSZXR1cm4gdGhpcyBzb3VuZCdzIGxvb3AgdmFsdWUuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQocGFyc2VJbnQoYXJnc1swXSwgMTApKTtcbiAgICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fbG9vcCA6IGZhbHNlO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIGxvb3AgPSBhcmdzWzBdO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgbG9vcGVkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICBzb3VuZC5fbG9vcCA9IGxvb3A7XG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3AgPSBsb29wO1xuICAgICAgICAgICAgaWYgKGxvb3ApIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BTdGFydCA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcEVuZCA9IHNvdW5kLl9zdG9wO1xuXG4gICAgICAgICAgICAgIC8vIElmIHBsYXlpbmcsIHJlc3RhcnQgcGxheWJhY2sgdG8gZW5zdXJlIGxvb3BpbmcgdXBkYXRlcy5cbiAgICAgICAgICAgICAgaWYgKHNlbGYucGxheWluZyhpZHNbaV0pKSB7XG4gICAgICAgICAgICAgICAgc2VsZi5wYXVzZShpZHNbaV0sIHRydWUpO1xuICAgICAgICAgICAgICAgIHNlbGYucGxheShpZHNbaV0sIHRydWUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBwbGF5YmFjayByYXRlIG9mIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHJhdGUoKSAtPiBSZXR1cm5zIHRoZSBmaXJzdCBzb3VuZCBub2RlJ3MgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqICAgcmF0ZShpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICogICByYXRlKHJhdGUpIC0+IFNldHMgdGhlIHBsYXliYWNrIHJhdGUgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICByYXRlKHJhdGUsIGlkKSAtPiBTZXRzIHRoZSBwbGF5YmFjayByYXRlIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICovXG4gICAgcmF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciByYXRlLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFdlIHdpbGwgc2ltcGx5IHJldHVybiB0aGUgY3VycmVudCByYXRlIG9mIHRoZSBmaXJzdCBub2RlLlxuICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIC8vIEZpcnN0IGNoZWNrIGlmIHRoaXMgaXMgYW4gSUQsIGFuZCBpZiBub3QsIGFzc3VtZSBpdCBpcyBhIG5ldyByYXRlIHZhbHVlLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmF0ZSA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgcmF0ZSA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgdGhlIHBsYXliYWNrIHJhdGUgb3IgcmV0dXJuIHRoZSBjdXJyZW50IHZhbHVlLlxuICAgICAgdmFyIHNvdW5kO1xuICAgICAgaWYgKHR5cGVvZiByYXRlID09PSAnbnVtYmVyJykge1xuICAgICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBwbGF5YmFjayByYXRlIHdoZW4gY2FwYWJsZS5cbiAgICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgICAgZXZlbnQ6ICdyYXRlJyxcbiAgICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYucmF0ZS5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcblxuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91cCByYXRlLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNlbGYuX3JhdGUgPSByYXRlO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIG9uZSBvciBhbGwgdm9sdW1lcy5cbiAgICAgICAgaWQgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxpZC5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgICAvLyBLZWVwIHRyYWNrIG9mIG91ciBwb3NpdGlvbiB3aGVuIHRoZSByYXRlIGNoYW5nZWQgYW5kIHVwZGF0ZSB0aGUgcGxheWJhY2tcbiAgICAgICAgICAgIC8vIHN0YXJ0IHBvc2l0aW9uIHNvIHdlIGNhbiBwcm9wZXJseSBhZGp1c3QgdGhlIHNlZWsgcG9zaXRpb24gZm9yIHRpbWUgZWxhcHNlZC5cbiAgICAgICAgICAgIGlmIChzZWxmLnBsYXlpbmcoaWRbaV0pKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IHNlbGYuc2VlayhpZFtpXSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBzZWxmLl93ZWJBdWRpbyA/IEhvd2xlci5jdHguY3VycmVudFRpbWUgOiBzb3VuZC5fcGxheVN0YXJ0O1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgc291bmQuX3JhdGUgPSByYXRlO1xuXG4gICAgICAgICAgICAvLyBDaGFuZ2UgdGhlIHBsYXliYWNrIHJhdGUuXG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5wbGF5YmFja1JhdGUuc2V0VmFsdWVBdFRpbWUocmF0ZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBsYXliYWNrUmF0ZSA9IHJhdGU7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFJlc2V0IHRoZSB0aW1lcnMuXG4gICAgICAgICAgICB2YXIgc2VlayA9IHNlbGYuc2VlayhpZFtpXSk7XG4gICAgICAgICAgICB2YXIgZHVyYXRpb24gPSAoKHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVsxXSkgLyAxMDAwKSAtIHNlZWs7XG4gICAgICAgICAgICB2YXIgdGltZW91dCA9IChkdXJhdGlvbiAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuXG4gICAgICAgICAgICAvLyBTdGFydCBhIG5ldyBlbmQgdGltZXIgaWYgc291bmQgaXMgYWxyZWFkeSBwbGF5aW5nLlxuICAgICAgICAgICAgaWYgKHNlbGYuX2VuZFRpbWVyc1tpZFtpXV0gfHwgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZFtpXSk7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tpZFtpXV0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgncmF0ZScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9yYXRlIDogc2VsZi5fcmF0ZTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIHNlZWsgcG9zaXRpb24gb2YgYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgc2VlaygpIC0+IFJldHVybnMgdGhlIGZpcnN0IHNvdW5kIG5vZGUncyBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICogICBzZWVrKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKiAgIHNlZWsoc2VlaykgLT4gU2V0cyB0aGUgc2VlayBwb3NpdGlvbiBvZiB0aGUgZmlyc3Qgc291bmQgbm9kZS5cbiAgICAgKiAgIHNlZWsoc2VlaywgaWQpIC0+IFNldHMgdGhlIHNlZWsgcG9zaXRpb24gb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKi9cbiAgICBzZWVrOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIHNlZWssIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gV2Ugd2lsbCBzaW1wbHkgcmV0dXJuIHRoZSBjdXJyZW50IHBvc2l0aW9uIG9mIHRoZSBmaXJzdCBub2RlLlxuICAgICAgICBpZiAoc2VsZi5fc291bmRzLmxlbmd0aCkge1xuICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzWzBdLl9pZDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2UgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGgpIHtcbiAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICAgICAgc2VlayA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgc2VlayA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGVyZSBpcyBubyBJRCwgYmFpbCBvdXQuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICByZXR1cm4gMDtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBzZWVrIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmICh0eXBlb2Ygc2VlayA9PT0gJ251bWJlcicgJiYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykpIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdzZWVrJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5zZWVrLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBzZWVrID09PSAnbnVtYmVyJyAmJiBzZWVrID49IDApIHtcbiAgICAgICAgICAvLyBQYXVzZSB0aGUgc291bmQgYW5kIHVwZGF0ZSBwb3NpdGlvbiBmb3IgcmVzdGFydGluZyBwbGF5YmFjay5cbiAgICAgICAgICB2YXIgcGxheWluZyA9IHNlbGYucGxheWluZyhpZCk7XG4gICAgICAgICAgaWYgKHBsYXlpbmcpIHtcbiAgICAgICAgICAgIHNlbGYucGF1c2UoaWQsIHRydWUpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIE1vdmUgdGhlIHBvc2l0aW9uIG9mIHRoZSB0cmFjayBhbmQgY2FuY2VsIHRpbWVyLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc2VlaztcbiAgICAgICAgICBzb3VuZC5fZW5kZWQgPSBmYWxzZTtcbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkKTtcblxuICAgICAgICAgIC8vIFVwZGF0ZSB0aGUgc2VlayBwb3NpdGlvbiBmb3IgSFRNTDUgQXVkaW8uXG4gICAgICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA9IHNlZWs7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gU2VlayBhbmQgZW1pdCB3aGVuIHJlYWR5LlxuICAgICAgICAgIHZhciBzZWVrQW5kRW1pdCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgLy8gUmVzdGFydCB0aGUgcGxheWJhY2sgaWYgdGhlIHNvdW5kIHdhcyBwbGF5aW5nLlxuICAgICAgICAgICAgaWYgKHBsYXlpbmcpIHtcbiAgICAgICAgICAgICAgc2VsZi5wbGF5KGlkLCB0cnVlKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgnc2VlaycsIGlkKTtcbiAgICAgICAgICB9O1xuXG4gICAgICAgICAgLy8gV2FpdCBmb3IgdGhlIHBsYXkgbG9jayB0byBiZSB1bnNldCBiZWZvcmUgZW1pdHRpbmcgKEhUTUw1IEF1ZGlvKS5cbiAgICAgICAgICBpZiAocGxheWluZyAmJiAhc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIHZhciBlbWl0U2VlayA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBpZiAoIXNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgICAgICAgc2Vla0FuZEVtaXQoKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzZXRUaW1lb3V0KGVtaXRTZWVrLCAwKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfTtcbiAgICAgICAgICAgIHNldFRpbWVvdXQoZW1pdFNlZWssIDApO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzZWVrQW5kRW1pdCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIHZhciByZWFsVGltZSA9IHNlbGYucGxheWluZyhpZCkgPyBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lIC0gc291bmQuX3BsYXlTdGFydCA6IDA7XG4gICAgICAgICAgICB2YXIgcmF0ZVNlZWsgPSBzb3VuZC5fcmF0ZVNlZWsgPyBzb3VuZC5fcmF0ZVNlZWsgLSBzb3VuZC5fc2VlayA6IDA7XG4gICAgICAgICAgICByZXR1cm4gc291bmQuX3NlZWsgKyAocmF0ZVNlZWsgKyByZWFsVGltZSAqIE1hdGguYWJzKHNvdW5kLl9yYXRlKSk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHJldHVybiBzb3VuZC5fbm9kZS5jdXJyZW50VGltZTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGlmIGEgc3BlY2lmaWMgc291bmQgaXMgY3VycmVudGx5IHBsYXlpbmcgb3Igbm90IChpZiBpZCBpcyBwcm92aWRlZCksIG9yIGNoZWNrIGlmIGF0IGxlYXN0IG9uZSBvZiB0aGUgc291bmRzIGluIHRoZSBncm91cCBpcyBwbGF5aW5nIG9yIG5vdC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICBpZCBUaGUgc291bmQgaWQgdG8gY2hlY2suIElmIG5vbmUgaXMgcGFzc2VkLCB0aGUgd2hvbGUgc291bmQgZ3JvdXAgaXMgY2hlY2tlZC5cbiAgICAgKiBAcmV0dXJuIHtCb29sZWFufSBUcnVlIGlmIHBsYXlpbmcgYW5kIGZhbHNlIGlmIG5vdC5cbiAgICAgKi9cbiAgICBwbGF5aW5nOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBDaGVjayB0aGUgcGFzc2VkIHNvdW5kIElEIChpZiBhbnkpLlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gIXNvdW5kLl9wYXVzZWQgOiBmYWxzZTtcbiAgICAgIH1cblxuICAgICAgLy8gT3RoZXJ3aXNlLCBsb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgY2hlY2sgaWYgYW55IGFyZSBwbGF5aW5nLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoIXNlbGYuX3NvdW5kc1tpXS5fcGF1c2VkKSB7XG4gICAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgdGhlIGR1cmF0aW9uIG9mIHRoaXMgc291bmQuIFBhc3NpbmcgYSBzb3VuZCBpZCB3aWxsIHJldHVybiB0aGUgc3ByaXRlIGR1cmF0aW9uLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIGlkIHRvIGNoZWNrLiBJZiBub25lIGlzIHBhc3NlZCwgcmV0dXJuIGZ1bGwgc291cmNlIGR1cmF0aW9uLlxuICAgICAqIEByZXR1cm4ge051bWJlcn0gQXVkaW8gZHVyYXRpb24gaW4gc2Vjb25kcy5cbiAgICAgKi9cbiAgICBkdXJhdGlvbjogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBkdXJhdGlvbiA9IHNlbGYuX2R1cmF0aW9uO1xuXG4gICAgICAvLyBJZiB3ZSBwYXNzIGFuIElELCBnZXQgdGhlIHNvdW5kIGFuZCByZXR1cm4gdGhlIHNwcml0ZSBsZW5ndGguXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGR1cmF0aW9uID0gc2VsZi5fc3ByaXRlW3NvdW5kLl9zcHJpdGVdWzFdIC8gMTAwMDtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIGR1cmF0aW9uO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm5zIHRoZSBjdXJyZW50IGxvYWRlZCBzdGF0ZSBvZiB0aGlzIEhvd2wuXG4gICAgICogQHJldHVybiB7U3RyaW5nfSAndW5sb2FkZWQnLCAnbG9hZGluZycsICdsb2FkZWQnXG4gICAgICovXG4gICAgc3RhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgcmV0dXJuIHRoaXMuX3N0YXRlO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBVbmxvYWQgYW5kIGRlc3Ryb3kgdGhlIGN1cnJlbnQgSG93bCBvYmplY3QuXG4gICAgICogVGhpcyB3aWxsIGltbWVkaWF0ZWx5IHN0b3AgYWxsIHNvdW5kIGluc3RhbmNlcyBhdHRhY2hlZCB0byB0aGlzIGdyb3VwLlxuICAgICAqL1xuICAgIHVubG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFN0b3AgcGxheWluZyBhbnkgYWN0aXZlIHNvdW5kcy5cbiAgICAgIHZhciBzb3VuZHMgPSBzZWxmLl9zb3VuZHM7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8c291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIFN0b3AgdGhlIHNvdW5kIGlmIGl0IGlzIGN1cnJlbnRseSBwbGF5aW5nLlxuICAgICAgICBpZiAoIXNvdW5kc1tpXS5fcGF1c2VkKSB7XG4gICAgICAgICAgc2VsZi5zdG9wKHNvdW5kc1tpXS5faWQpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUmVtb3ZlIHRoZSBzb3VyY2Ugb3IgZGlzY29ubmVjdC5cbiAgICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIC8vIFNldCB0aGUgc291cmNlIHRvIDAtc2Vjb25kIHNpbGVuY2UgdG8gc3RvcCBhbnkgZG93bmxvYWRpbmcgKGV4Y2VwdCBpbiBJRSkuXG4gICAgICAgICAgc2VsZi5fY2xlYXJTb3VuZChzb3VuZHNbaV0uX25vZGUpO1xuXG4gICAgICAgICAgLy8gUmVtb3ZlIGFueSBldmVudCBsaXN0ZW5lcnMuXG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc291bmRzW2ldLl9lcnJvckZuLCBmYWxzZSk7XG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNvdW5kc1tpXS5fbG9hZEZuLCBmYWxzZSk7XG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc291bmRzW2ldLl9lbmRGbiwgZmFsc2UpO1xuXG4gICAgICAgICAgLy8gUmVsZWFzZSB0aGUgQXVkaW8gb2JqZWN0IGJhY2sgdG8gdGhlIHBvb2wuXG4gICAgICAgICAgSG93bGVyLl9yZWxlYXNlSHRtbDVBdWRpbyhzb3VuZHNbaV0uX25vZGUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gRW1wdHkgb3V0IGFsbCBvZiB0aGUgbm9kZXMuXG4gICAgICAgIGRlbGV0ZSBzb3VuZHNbaV0uX25vZGU7XG5cbiAgICAgICAgLy8gTWFrZSBzdXJlIGFsbCB0aW1lcnMgYXJlIGNsZWFyZWQgb3V0LlxuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kc1tpXS5faWQpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZW1vdmUgdGhlIHJlZmVyZW5jZXMgaW4gdGhlIGdsb2JhbCBIb3dsZXIgb2JqZWN0LlxuICAgICAgdmFyIGluZGV4ID0gSG93bGVyLl9ob3dscy5pbmRleE9mKHNlbGYpO1xuICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgSG93bGVyLl9ob3dscy5zcGxpY2UoaW5kZXgsIDEpO1xuICAgICAgfVxuXG4gICAgICAvLyBEZWxldGUgdGhpcyBzb3VuZCBmcm9tIHRoZSBjYWNoZSAoaWYgbm8gb3RoZXIgSG93bCBpcyB1c2luZyBpdCkuXG4gICAgICB2YXIgcmVtQ2FjaGUgPSB0cnVlO1xuICAgICAgZm9yIChpPTA7IGk8SG93bGVyLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoSG93bGVyLl9ob3dsc1tpXS5fc3JjID09PSBzZWxmLl9zcmMgfHwgc2VsZi5fc3JjLmluZGV4T2YoSG93bGVyLl9ob3dsc1tpXS5fc3JjKSA+PSAwKSB7XG4gICAgICAgICAgcmVtQ2FjaGUgPSBmYWxzZTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoY2FjaGUgJiYgcmVtQ2FjaGUpIHtcbiAgICAgICAgZGVsZXRlIGNhY2hlW3NlbGYuX3NyY107XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIGdsb2JhbCBlcnJvcnMuXG4gICAgICBIb3dsZXIubm9BdWRpbyA9IGZhbHNlO1xuXG4gICAgICAvLyBDbGVhciBvdXQgYHNlbGZgLlxuICAgICAgc2VsZi5fc3RhdGUgPSAndW5sb2FkZWQnO1xuICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICBzZWxmID0gbnVsbDtcblxuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExpc3RlbiB0byBhIGN1c3RvbSBldmVudC5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9ICAgZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gZm4gICAgTGlzdGVuZXIgdG8gY2FsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IGxpc3RlbiB0byBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIG9uY2UgIChJTlRFUk5BTCkgTWFya3MgZXZlbnQgdG8gZmlyZSBvbmx5IG9uY2UuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvbjogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCwgb25jZSkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGV2ZW50cyA9IHNlbGZbJ19vbicgKyBldmVudF07XG5cbiAgICAgIGlmICh0eXBlb2YgZm4gPT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgZXZlbnRzLnB1c2gob25jZSA/IHtpZDogaWQsIGZuOiBmbiwgb25jZTogb25jZX0gOiB7aWQ6IGlkLCBmbjogZm59KTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJlbW92ZSBhIGN1c3RvbSBldmVudC4gQ2FsbCB3aXRob3V0IHBhcmFtZXRlcnMgdG8gcmVtb3ZlIGFsbCBldmVudHMuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIHJlbW92ZS4gTGVhdmUgZW1wdHkgdG8gcmVtb3ZlIGFsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IHJlbW92ZSBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvZmY6IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuICAgICAgdmFyIGkgPSAwO1xuXG4gICAgICAvLyBBbGxvdyBwYXNzaW5nIGp1c3QgYW4gZXZlbnQgYW5kIElELlxuICAgICAgaWYgKHR5cGVvZiBmbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgaWQgPSBmbjtcbiAgICAgICAgZm4gPSBudWxsO1xuICAgICAgfVxuXG4gICAgICBpZiAoZm4gfHwgaWQpIHtcbiAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGV2ZW50IHN0b3JlIGFuZCByZW1vdmUgdGhlIHBhc3NlZCBmdW5jdGlvbi5cbiAgICAgICAgZm9yIChpPTA7IGk8ZXZlbnRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgdmFyIGlzSWQgPSAoaWQgPT09IGV2ZW50c1tpXS5pZCk7XG4gICAgICAgICAgaWYgKGZuID09PSBldmVudHNbaV0uZm4gJiYgaXNJZCB8fCAhZm4gJiYgaXNJZCkge1xuICAgICAgICAgICAgZXZlbnRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChldmVudCkge1xuICAgICAgICAvLyBDbGVhciBvdXQgYWxsIGV2ZW50cyBvZiB0aGlzIHR5cGUuXG4gICAgICAgIHNlbGZbJ19vbicgKyBldmVudF0gPSBbXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIENsZWFyIG91dCBhbGwgZXZlbnRzIG9mIGV2ZXJ5IHR5cGUuXG4gICAgICAgIHZhciBrZXlzID0gT2JqZWN0LmtleXMoc2VsZik7XG4gICAgICAgIGZvciAoaT0wOyBpPGtleXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoKGtleXNbaV0uaW5kZXhPZignX29uJykgPT09IDApICYmIEFycmF5LmlzQXJyYXkoc2VsZltrZXlzW2ldXSkpIHtcbiAgICAgICAgICAgIHNlbGZba2V5c1tpXV0gPSBbXTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExpc3RlbiB0byBhIGN1c3RvbSBldmVudCBhbmQgcmVtb3ZlIGl0IG9uY2UgZmlyZWQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIGNhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSBsaXN0ZW4gdG8gZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb25jZTogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTZXR1cCB0aGUgZXZlbnQgbGlzdGVuZXIuXG4gICAgICBzZWxmLm9uKGV2ZW50LCBmbiwgaWQsIDEpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRW1pdCBhbGwgZXZlbnRzIG9mIGEgc3BlY2lmaWMgdHlwZSBhbmQgcGFzcyB0aGUgc291bmQgaWQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICAgU291bmQgSUQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBtc2cgICBNZXNzYWdlIHRvIGdvIHdpdGggZXZlbnQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfZW1pdDogZnVuY3Rpb24oZXZlbnQsIGlkLCBtc2cpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuXG4gICAgICAvLyBMb29wIHRocm91Z2ggZXZlbnQgc3RvcmUgYW5kIGZpcmUgYWxsIGZ1bmN0aW9ucy5cbiAgICAgIGZvciAodmFyIGk9ZXZlbnRzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgLy8gT25seSBmaXJlIHRoZSBsaXN0ZW5lciBpZiB0aGUgY29ycmVjdCBJRCBpcyB1c2VkLlxuICAgICAgICBpZiAoIWV2ZW50c1tpXS5pZCB8fCBldmVudHNbaV0uaWQgPT09IGlkIHx8IGV2ZW50ID09PSAnbG9hZCcpIHtcbiAgICAgICAgICBzZXRUaW1lb3V0KGZ1bmN0aW9uKGZuKSB7XG4gICAgICAgICAgICBmbi5jYWxsKHRoaXMsIGlkLCBtc2cpO1xuICAgICAgICAgIH0uYmluZChzZWxmLCBldmVudHNbaV0uZm4pLCAwKTtcblxuICAgICAgICAgIC8vIElmIHRoaXMgZXZlbnQgd2FzIHNldHVwIHdpdGggYG9uY2VgLCByZW1vdmUgaXQuXG4gICAgICAgICAgaWYgKGV2ZW50c1tpXS5vbmNlKSB7XG4gICAgICAgICAgICBzZWxmLm9mZihldmVudCwgZXZlbnRzW2ldLmZuLCBldmVudHNbaV0uaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBQYXNzIHRoZSBldmVudCB0eXBlIGludG8gbG9hZCBxdWV1ZSBzbyB0aGF0IGl0IGNhbiBjb250aW51ZSBzdGVwcGluZy5cbiAgICAgIHNlbGYuX2xvYWRRdWV1ZShldmVudCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBRdWV1ZSBvZiBhY3Rpb25zIGluaXRpYXRlZCBiZWZvcmUgdGhlIHNvdW5kIGhhcyBsb2FkZWQuXG4gICAgICogVGhlc2Ugd2lsbCBiZSBjYWxsZWQgaW4gc2VxdWVuY2UsIHdpdGggdGhlIG5leHQgb25seSBmaXJpbmdcbiAgICAgKiBhZnRlciB0aGUgcHJldmlvdXMgaGFzIGZpbmlzaGVkIGV4ZWN1dGluZyAoZXZlbiBpZiBhc3luYyBsaWtlIHBsYXkpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2xvYWRRdWV1ZTogZnVuY3Rpb24oZXZlbnQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHNlbGYuX3F1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICAgICAgdmFyIHRhc2sgPSBzZWxmLl9xdWV1ZVswXTtcblxuICAgICAgICAvLyBSZW1vdmUgdGhpcyB0YXNrIGlmIGEgbWF0Y2hpbmcgZXZlbnQgd2FzIHBhc3NlZC5cbiAgICAgICAgaWYgKHRhc2suZXZlbnQgPT09IGV2ZW50KSB7XG4gICAgICAgICAgc2VsZi5fcXVldWUuc2hpZnQoKTtcbiAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJ1biB0aGUgdGFzayBpZiBubyBldmVudCB0eXBlIGlzIHBhc3NlZC5cbiAgICAgICAgaWYgKCFldmVudCkge1xuICAgICAgICAgIHRhc2suYWN0aW9uKCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEZpcmVkIHdoZW4gcGxheWJhY2sgZW5kcyBhdCB0aGUgZW5kIG9mIHRoZSBkdXJhdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgVGhlIHNvdW5kIG9iamVjdCB0byB3b3JrIHdpdGguXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfZW5kZWQ6IGZ1bmN0aW9uKHNvdW5kKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgc3ByaXRlID0gc291bmQuX3Nwcml0ZTtcblxuICAgICAgLy8gSWYgd2UgYXJlIHVzaW5nIElFIGFuZCB0aGVyZSB3YXMgbmV0d29yayBsYXRlbmN5IHdlIG1heSBiZSBjbGlwcGluZ1xuICAgICAgLy8gYXVkaW8gYmVmb3JlIGl0IGNvbXBsZXRlcyBwbGF5aW5nLiBMZXRzIGNoZWNrIHRoZSBub2RlIHRvIG1ha2Ugc3VyZSBpdFxuICAgICAgLy8gYmVsaWV2ZXMgaXQgaGFzIGNvbXBsZXRlZCwgYmVmb3JlIGVuZGluZyB0aGUgcGxheWJhY2suXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbm9kZS5wYXVzZWQgJiYgIXNvdW5kLl9ub2RlLmVuZGVkICYmIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lIDwgc291bmQuX3N0b3ApIHtcbiAgICAgICAgc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgMTAwKTtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIFNob3VsZCB0aGlzIHNvdW5kIGxvb3A/XG4gICAgICB2YXIgbG9vcCA9ICEhKHNvdW5kLl9sb29wIHx8IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzJdKTtcblxuICAgICAgLy8gRmlyZSB0aGUgZW5kZWQgZXZlbnQuXG4gICAgICBzZWxmLl9lbWl0KCdlbmQnLCBzb3VuZC5faWQpO1xuXG4gICAgICAvLyBSZXN0YXJ0IHRoZSBwbGF5YmFjayBmb3IgSFRNTDUgQXVkaW8gbG9vcC5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgbG9vcCkge1xuICAgICAgICBzZWxmLnN0b3Aoc291bmQuX2lkLCB0cnVlKS5wbGF5KHNvdW5kLl9pZCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFJlc3RhcnQgdGhpcyB0aW1lciBpZiBvbiBhIFdlYiBBdWRpbyBsb29wLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIGxvb3ApIHtcbiAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgICAgIHZhciB0aW1lb3V0ID0gKChzb3VuZC5fc3RvcCAtIHNvdW5kLl9zdGFydCkgKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcbiAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgIH1cblxuICAgICAgLy8gTWFyayB0aGUgbm9kZSBhcyBwYXVzZWQuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgIWxvb3ApIHtcbiAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcblxuICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuXG4gICAgICAgIC8vIEF0dGVtcHQgdG8gYXV0by1zdXNwZW5kIEF1ZGlvQ29udGV4dCBpZiBubyBzb3VuZHMgYXJlIHN0aWxsIHBsYXlpbmcuXG4gICAgICAgIEhvd2xlci5fYXV0b1N1c3BlbmQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gV2hlbiB1c2luZyBhIHNwcml0ZSwgZW5kIHRoZSB0cmFjay5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgIWxvb3ApIHtcbiAgICAgICAgc2VsZi5zdG9wKHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDbGVhciB0aGUgZW5kIHRpbWVyIGZvciBhIHNvdW5kIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElELlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2NsZWFyVGltZXI6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmIChzZWxmLl9lbmRUaW1lcnNbaWRdKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSB0aW1lb3V0IG9yIHJlbW92ZSB0aGUgZW5kZWQgbGlzdGVuZXIuXG4gICAgICAgIGlmICh0eXBlb2Ygc2VsZi5fZW5kVGltZXJzW2lkXSAhPT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9lbmRUaW1lcnNbaWRdKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbaWRdLCBmYWxzZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgZGVsZXRlIHNlbGYuX2VuZFRpbWVyc1tpZF07XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gdGhlIHNvdW5kIGlkZW50aWZpZWQgYnkgdGhpcyBJRCwgb3IgcmV0dXJuIG51bGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBTb3VuZCBJRFxuICAgICAqIEByZXR1cm4ge09iamVjdH0gICAgU291bmQgb2JqZWN0IG9yIG51bGwuXG4gICAgICovXG4gICAgX3NvdW5kQnlJZDogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGZpbmQgdGhlIG9uZSB3aXRoIHRoaXMgSUQuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChpZCA9PT0gc2VsZi5fc291bmRzW2ldLl9pZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9zb3VuZHNbaV07XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybiBhbiBpbmFjdGl2ZSBzb3VuZCBmcm9tIHRoZSBwb29sIG9yIGNyZWF0ZSBhIG5ldyBvbmUuXG4gICAgICogQHJldHVybiB7U291bmR9IFNvdW5kIHBsYXliYWNrIG9iamVjdC5cbiAgICAgKi9cbiAgICBfaW5hY3RpdmVTb3VuZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIHNlbGYuX2RyYWluKCk7XG5cbiAgICAgIC8vIEZpbmQgdGhlIGZpcnN0IGluYWN0aXZlIG5vZGUgdG8gcmVjeWNsZS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fc291bmRzW2ldLnJlc2V0KCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaW5hY3RpdmUgbm9kZSB3YXMgZm91bmQsIGNyZWF0ZSBhIG5ldyBvbmUuXG4gICAgICByZXR1cm4gbmV3IFNvdW5kKHNlbGYpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBEcmFpbiBleGNlc3MgaW5hY3RpdmUgc291bmRzIGZyb20gdGhlIHBvb2wuXG4gICAgICovXG4gICAgX2RyYWluOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBsaW1pdCA9IHNlbGYuX3Bvb2w7XG4gICAgICB2YXIgY250ID0gMDtcbiAgICAgIHZhciBpID0gMDtcblxuICAgICAgLy8gSWYgdGhlcmUgYXJlIGxlc3Mgc291bmRzIHRoYW4gdGhlIG1heCBwb29sIHNpemUsIHdlIGFyZSBkb25lLlxuICAgICAgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGggPCBsaW1pdCkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIENvdW50IHRoZSBudW1iZXIgb2YgaW5hY3RpdmUgc291bmRzLlxuICAgICAgZm9yIChpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgY250Kys7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUmVtb3ZlIGV4Y2VzcyBpbmFjdGl2ZSBzb3VuZHMsIGdvaW5nIGluIHJldmVyc2Ugb3JkZXIuXG4gICAgICBmb3IgKGk9c2VsZi5fc291bmRzLmxlbmd0aCAtIDE7IGk+PTA7IGktLSkge1xuICAgICAgICBpZiAoY250IDw9IGxpbWl0KSB7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICAvLyBEaXNjb25uZWN0IHRoZSBhdWRpbyBzb3VyY2Ugd2hlbiB1c2luZyBXZWIgQXVkaW8uXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNlbGYuX3NvdW5kc1tpXS5fbm9kZSkge1xuICAgICAgICAgICAgc2VsZi5fc291bmRzW2ldLl9ub2RlLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gUmVtb3ZlIHNvdW5kcyB1bnRpbCB3ZSBoYXZlIHRoZSBwb29sIHNpemUuXG4gICAgICAgICAgc2VsZi5fc291bmRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICBjbnQtLTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgYWxsIElEJ3MgZnJvbSB0aGUgc291bmRzIHBvb2wuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBPbmx5IHJldHVybiBvbmUgSUQgaWYgb25lIGlzIHBhc3NlZC5cbiAgICAgKiBAcmV0dXJuIHtBcnJheX0gICAgQXJyYXkgb2YgSURzLlxuICAgICAqL1xuICAgIF9nZXRTb3VuZElkczogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgdmFyIGlkcyA9IFtdO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWRzLnB1c2goc2VsZi5fc291bmRzW2ldLl9pZCk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gaWRzO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIFtpZF07XG4gICAgICB9XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExvYWQgdGhlIHNvdW5kIGJhY2sgaW50byB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgVGhlIHNvdW5kIG9iamVjdCB0byB3b3JrIHdpdGguXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfcmVmcmVzaEJ1ZmZlcjogZnVuY3Rpb24oc291bmQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdGhlIGJ1ZmZlciBzb3VyY2UgZm9yIHBsYXliYWNrLlxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlID0gSG93bGVyLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5idWZmZXIgPSBjYWNoZVtzZWxmLl9zcmNdO1xuXG4gICAgICAvLyBDb25uZWN0IHRvIHRoZSBjb3JyZWN0IG5vZGUuXG4gICAgICBpZiAoc291bmQuX3Bhbm5lcikge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuY29ubmVjdChzb3VuZC5fcGFubmVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5jb25uZWN0KHNvdW5kLl9ub2RlKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2V0dXAgbG9vcGluZyBhbmQgcGxheWJhY2sgcmF0ZS5cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wID0gc291bmQuX2xvb3A7XG4gICAgICBpZiAoc291bmQuX2xvb3ApIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BTdGFydCA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcEVuZCA9IHNvdW5kLl9zdG9wIHx8IDA7XG4gICAgICB9XG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UucGxheWJhY2tSYXRlLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9yYXRlLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFByZXZlbnQgbWVtb3J5IGxlYWtzIGJ5IGNsZWFuaW5nIHVwIHRoZSBidWZmZXIgc291cmNlIGFmdGVyIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gbm9kZSBTb3VuZCdzIGF1ZGlvIG5vZGUgY29udGFpbmluZyB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9jbGVhbkJ1ZmZlcjogZnVuY3Rpb24obm9kZSkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGlzSU9TID0gSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudmVuZG9yLmluZGV4T2YoJ0FwcGxlJykgPj0gMDtcblxuICAgICAgaWYgKCFub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgaWYgKEhvd2xlci5fc2NyYXRjaEJ1ZmZlciAmJiBub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICBub2RlLmJ1ZmZlclNvdXJjZS5vbmVuZGVkID0gbnVsbDtcbiAgICAgICAgbm9kZS5idWZmZXJTb3VyY2UuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgaWYgKGlzSU9TKSB7XG4gICAgICAgICAgdHJ5IHsgbm9kZS5idWZmZXJTb3VyY2UuYnVmZmVyID0gSG93bGVyLl9zY3JhdGNoQnVmZmVyOyB9IGNhdGNoKGUpIHt9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIG5vZGUuYnVmZmVyU291cmNlID0gbnVsbDtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFNldCB0aGUgc291cmNlIHRvIGEgMC1zZWNvbmQgc2lsZW5jZSB0byBzdG9wIGFueSBkb3dubG9hZGluZyAoZXhjZXB0IGluIElFKS5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG5vZGUgQXVkaW8gbm9kZSB0byBjbGVhci5cbiAgICAgKi9cbiAgICBfY2xlYXJTb3VuZDogZnVuY3Rpb24obm9kZSkge1xuICAgICAgdmFyIGNoZWNrSUUgPSAvTVNJRSB8VHJpZGVudFxcLy8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci51c2VyQWdlbnQpO1xuICAgICAgaWYgKCFjaGVja0lFKSB7XG4gICAgICAgIG5vZGUuc3JjID0gJ2RhdGE6YXVkaW8vd2F2O2Jhc2U2NCxVa2xHUmlnQUFBQlhRVlpGWm0xMElCSUFBQUFCQUFFQVJLd0FBSWhZQVFBQ0FCQUFBQUJrWVhSaEFnQUFBQUVBJztcbiAgICAgIH1cbiAgICB9XG4gIH07XG5cbiAgLyoqIFNpbmdsZSBTb3VuZCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBTZXR1cCB0aGUgc291bmQgb2JqZWN0LCB3aGljaCBlYWNoIG5vZGUgYXR0YWNoZWQgdG8gYSBIb3dsIGdyb3VwIGlzIGNvbnRhaW5lZCBpbi5cbiAgICogQHBhcmFtIHtPYmplY3R9IGhvd2wgVGhlIEhvd2wgcGFyZW50IGdyb3VwLlxuICAgKi9cbiAgdmFyIFNvdW5kID0gZnVuY3Rpb24oaG93bCkge1xuICAgIHRoaXMuX3BhcmVudCA9IGhvd2w7XG4gICAgdGhpcy5pbml0KCk7XG4gIH07XG4gIFNvdW5kLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIGEgbmV3IFNvdW5kIG9iamVjdC5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBkZWZhdWx0IHBhcmFtZXRlcnMuXG4gICAgICBzZWxmLl9tdXRlZCA9IHBhcmVudC5fbXV0ZWQ7XG4gICAgICBzZWxmLl9sb29wID0gcGFyZW50Ll9sb29wO1xuICAgICAgc2VsZi5fdm9sdW1lID0gcGFyZW50Ll92b2x1bWU7XG4gICAgICBzZWxmLl9yYXRlID0gcGFyZW50Ll9yYXRlO1xuICAgICAgc2VsZi5fc2VlayA9IDA7XG4gICAgICBzZWxmLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fZW5kZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgIC8vIEdlbmVyYXRlIGEgdW5pcXVlIElEIGZvciB0aGlzIHNvdW5kLlxuICAgICAgc2VsZi5faWQgPSArK0hvd2xlci5fY291bnRlcjtcblxuICAgICAgLy8gQWRkIGl0c2VsZiB0byB0aGUgcGFyZW50J3MgcG9vbC5cbiAgICAgIHBhcmVudC5fc291bmRzLnB1c2goc2VsZik7XG5cbiAgICAgIC8vIENyZWF0ZSB0aGUgbmV3IG5vZGUuXG4gICAgICBzZWxmLmNyZWF0ZSgpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ3JlYXRlIGFuZCBzZXR1cCBhIG5ldyBzb3VuZCBvYmplY3QsIHdoZXRoZXIgSFRNTDUgQXVkaW8gb3IgV2ViIEF1ZGlvLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfVxuICAgICAqL1xuICAgIGNyZWF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuICAgICAgdmFyIHZvbHVtZSA9IChIb3dsZXIuX211dGVkIHx8IHNlbGYuX211dGVkIHx8IHNlbGYuX3BhcmVudC5fbXV0ZWQpID8gMCA6IHNlbGYuX3ZvbHVtZTtcblxuICAgICAgaWYgKHBhcmVudC5fd2ViQXVkaW8pIHtcbiAgICAgICAgLy8gQ3JlYXRlIHRoZSBnYWluIG5vZGUgZm9yIGNvbnRyb2xsaW5nIHZvbHVtZSAodGhlIHNvdXJjZSB3aWxsIGNvbm5lY3QgdG8gdGhpcykuXG4gICAgICAgIHNlbGYuX25vZGUgPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlR2FpbiA9PT0gJ3VuZGVmaW5lZCcpID8gSG93bGVyLmN0eC5jcmVhdGVHYWluTm9kZSgpIDogSG93bGVyLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNlbGYuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzZWxmLl9ub2RlLnBhdXNlZCA9IHRydWU7XG4gICAgICAgIHNlbGYuX25vZGUuY29ubmVjdChIb3dsZXIubWFzdGVyR2Fpbik7XG4gICAgICB9IGVsc2UgaWYgKCFIb3dsZXIubm9BdWRpbykge1xuICAgICAgICAvLyBHZXQgYW4gdW5sb2NrZWQgQXVkaW8gb2JqZWN0IGZyb20gdGhlIHBvb2wuXG4gICAgICAgIHNlbGYuX25vZGUgPSBIb3dsZXIuX29idGFpbkh0bWw1QXVkaW8oKTtcblxuICAgICAgICAvLyBMaXN0ZW4gZm9yIGVycm9ycyAoaHR0cDovL2Rldi53My5vcmcvaHRtbDUvc3BlYy1hdXRob3Itdmlldy9zcGVjLmh0bWwjbWVkaWFlcnJvcikuXG4gICAgICAgIHNlbGYuX2Vycm9yRm4gPSBzZWxmLl9lcnJvckxpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzZWxmLl9lcnJvckZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciAnY2FucGxheXRocm91Z2gnIGV2ZW50IHRvIGxldCB1cyBrbm93IHRoZSBzb3VuZCBpcyByZWFkeS5cbiAgICAgICAgc2VsZi5fbG9hZEZuID0gc2VsZi5fbG9hZExpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc2VsZi5fbG9hZEZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciB0aGUgJ2VuZGVkJyBldmVudCBvbiB0aGUgc291bmQgdG8gYWNjb3VudCBmb3IgZWRnZS1jYXNlIHdoZXJlXG4gICAgICAgIC8vIGEgZmluaXRlIHNvdW5kIGhhcyBhIGR1cmF0aW9uIG9mIEluZmluaXR5LlxuICAgICAgICBzZWxmLl9lbmRGbiA9IHNlbGYuX2VuZExpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIFNldHVwIHRoZSBuZXcgYXVkaW8gbm9kZS5cbiAgICAgICAgc2VsZi5fbm9kZS5zcmMgPSBwYXJlbnQuX3NyYztcbiAgICAgICAgc2VsZi5fbm9kZS5wcmVsb2FkID0gcGFyZW50Ll9wcmVsb2FkID09PSB0cnVlID8gJ2F1dG8nIDogcGFyZW50Ll9wcmVsb2FkO1xuICAgICAgICBzZWxmLl9ub2RlLnZvbHVtZSA9IHZvbHVtZSAqIEhvd2xlci52b2x1bWUoKTtcblxuICAgICAgICAvLyBCZWdpbiBsb2FkaW5nIHRoZSBzb3VyY2UuXG4gICAgICAgIHNlbGYuX25vZGUubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmVzZXQgdGhlIHBhcmFtZXRlcnMgb2YgdGhpcyBzb3VuZCB0byB0aGUgb3JpZ2luYWwgc3RhdGUgKGZvciByZWN5Y2xlKS5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICByZXNldDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSZXNldCBhbGwgb2YgdGhlIHBhcmFtZXRlcnMgb2YgdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX211dGVkID0gcGFyZW50Ll9tdXRlZDtcbiAgICAgIHNlbGYuX2xvb3AgPSBwYXJlbnQuX2xvb3A7XG4gICAgICBzZWxmLl92b2x1bWUgPSBwYXJlbnQuX3ZvbHVtZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBwYXJlbnQuX3JhdGU7XG4gICAgICBzZWxmLl9zZWVrID0gMDtcbiAgICAgIHNlbGYuX3JhdGVTZWVrID0gMDtcbiAgICAgIHNlbGYuX3BhdXNlZCA9IHRydWU7XG4gICAgICBzZWxmLl9lbmRlZCA9IHRydWU7XG4gICAgICBzZWxmLl9zcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgLy8gR2VuZXJhdGUgYSBuZXcgSUQgc28gdGhhdCBpdCBpc24ndCBjb25mdXNlZCB3aXRoIHRoZSBwcmV2aW91cyBzb3VuZC5cbiAgICAgIHNlbGYuX2lkID0gKytIb3dsZXIuX2NvdW50ZXI7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIVE1MNSBBdWRpbyBlcnJvciBsaXN0ZW5lciBjYWxsYmFjay5cbiAgICAgKi9cbiAgICBfZXJyb3JMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIEZpcmUgYW4gZXJyb3IgZXZlbnQgYW5kIHBhc3MgYmFjayB0aGUgY29kZS5cbiAgICAgIHNlbGYuX3BhcmVudC5fZW1pdCgnbG9hZGVycm9yJywgc2VsZi5faWQsIHNlbGYuX25vZGUuZXJyb3IgPyBzZWxmLl9ub2RlLmVycm9yLmNvZGUgOiAwKTtcblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlcnJvcicsIHNlbGYuX2Vycm9yRm4sIGZhbHNlKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gY2FucGxheXRocm91Z2ggbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2xvYWRMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSb3VuZCB1cCB0aGUgZHVyYXRpb24gdG8gYWNjb3VudCBmb3IgdGhlIGxvd2VyIHByZWNpc2lvbiBpbiBIVE1MNSBBdWRpby5cbiAgICAgIHBhcmVudC5fZHVyYXRpb24gPSBNYXRoLmNlaWwoc2VsZi5fbm9kZS5kdXJhdGlvbiAqIDEwKSAvIDEwO1xuXG4gICAgICAvLyBTZXR1cCBhIHNwcml0ZSBpZiBub25lIGlzIGRlZmluZWQuXG4gICAgICBpZiAoT2JqZWN0LmtleXMocGFyZW50Ll9zcHJpdGUpLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICBwYXJlbnQuX3Nwcml0ZSA9IHtfX2RlZmF1bHQ6IFswLCBwYXJlbnQuX2R1cmF0aW9uICogMTAwMF19O1xuICAgICAgfVxuXG4gICAgICBpZiAocGFyZW50Ll9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgICAgcGFyZW50Ll9zdGF0ZSA9ICdsb2FkZWQnO1xuICAgICAgICBwYXJlbnQuX2VtaXQoJ2xvYWQnKTtcbiAgICAgICAgcGFyZW50Ll9sb2FkUXVldWUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzZWxmLl9sb2FkRm4sIGZhbHNlKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gZW5kZWQgbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2VuZExpc3RlbmVyOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIE9ubHkgaGFuZGxlIHRoZSBgZW5kZWRgYCBldmVudCBpZiB0aGUgZHVyYXRpb24gaXMgSW5maW5pdHkuXG4gICAgICBpZiAocGFyZW50Ll9kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgLy8gVXBkYXRlIHRoZSBwYXJlbnQgZHVyYXRpb24gdG8gbWF0Y2ggdGhlIHJlYWwgYXVkaW8gZHVyYXRpb24uXG4gICAgICAgIC8vIFJvdW5kIHVwIHRoZSBkdXJhdGlvbiB0byBhY2NvdW50IGZvciB0aGUgbG93ZXIgcHJlY2lzaW9uIGluIEhUTUw1IEF1ZGlvLlxuICAgICAgICBwYXJlbnQuX2R1cmF0aW9uID0gTWF0aC5jZWlsKHNlbGYuX25vZGUuZHVyYXRpb24gKiAxMCkgLyAxMDtcblxuICAgICAgICAvLyBVcGRhdGUgdGhlIHNwcml0ZSB0aGF0IGNvcnJlc3BvbmRzIHRvIHRoZSByZWFsIGR1cmF0aW9uLlxuICAgICAgICBpZiAocGFyZW50Ll9zcHJpdGUuX19kZWZhdWx0WzFdID09PSBJbmZpbml0eSkge1xuICAgICAgICAgIHBhcmVudC5fc3ByaXRlLl9fZGVmYXVsdFsxXSA9IHBhcmVudC5fZHVyYXRpb24gKiAxMDAwO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUnVuIHRoZSByZWd1bGFyIGVuZGVkIG1ldGhvZC5cbiAgICAgICAgcGFyZW50Ll9lbmRlZChzZWxmKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyIHNpbmNlIHRoZSBkdXJhdGlvbiBpcyBub3cgY29ycmVjdC5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRGbiwgZmFsc2UpO1xuICAgIH1cbiAgfTtcblxuICAvKiogSGVscGVyIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgdmFyIGNhY2hlID0ge307XG5cbiAgLyoqXG4gICAqIEJ1ZmZlciBhIHNvdW5kIGZyb20gVVJMLCBEYXRhIFVSSSBvciBjYWNoZSBhbmQgZGVjb2RlIHRvIGF1ZGlvIHNvdXJjZSAoV2ViIEF1ZGlvIEFQSSkuXG4gICAqIEBwYXJhbSAge0hvd2x9IHNlbGZcbiAgICovXG4gIHZhciBsb2FkQnVmZmVyID0gZnVuY3Rpb24oc2VsZikge1xuICAgIHZhciB1cmwgPSBzZWxmLl9zcmM7XG5cbiAgICAvLyBDaGVjayBpZiB0aGUgYnVmZmVyIGhhcyBhbHJlYWR5IGJlZW4gY2FjaGVkIGFuZCB1c2UgaXQgaW5zdGVhZC5cbiAgICBpZiAoY2FjaGVbdXJsXSkge1xuICAgICAgLy8gU2V0IHRoZSBkdXJhdGlvbiBmcm9tIHRoZSBjYWNoZS5cbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gY2FjaGVbdXJsXS5kdXJhdGlvbjtcblxuICAgICAgLy8gTG9hZCB0aGUgc291bmQgaW50byB0aGlzIEhvd2wuXG4gICAgICBsb2FkU291bmQoc2VsZik7XG5cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoL15kYXRhOlteO10rO2Jhc2U2NCwvLnRlc3QodXJsKSkge1xuICAgICAgLy8gRGVjb2RlIHRoZSBiYXNlNjQgZGF0YSBVUkkgd2l0aG91dCBYSFIsIHNpbmNlIHNvbWUgYnJvd3NlcnMgZG9uJ3Qgc3VwcG9ydCBpdC5cbiAgICAgIHZhciBkYXRhID0gYXRvYih1cmwuc3BsaXQoJywnKVsxXSk7XG4gICAgICB2YXIgZGF0YVZpZXcgPSBuZXcgVWludDhBcnJheShkYXRhLmxlbmd0aCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8ZGF0YS5sZW5ndGg7ICsraSkge1xuICAgICAgICBkYXRhVmlld1tpXSA9IGRhdGEuY2hhckNvZGVBdChpKTtcbiAgICAgIH1cblxuICAgICAgZGVjb2RlQXVkaW9EYXRhKGRhdGFWaWV3LmJ1ZmZlciwgc2VsZik7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIExvYWQgdGhlIGJ1ZmZlciBmcm9tIHRoZSBVUkwuXG4gICAgICB2YXIgeGhyID0gbmV3IFhNTEh0dHBSZXF1ZXN0KCk7XG4gICAgICB4aHIub3BlbihzZWxmLl94aHIubWV0aG9kLCB1cmwsIHRydWUpO1xuICAgICAgeGhyLndpdGhDcmVkZW50aWFscyA9IHNlbGYuX3hoci53aXRoQ3JlZGVudGlhbHM7XG4gICAgICB4aHIucmVzcG9uc2VUeXBlID0gJ2FycmF5YnVmZmVyJztcblxuICAgICAgLy8gQXBwbHkgYW55IGN1c3RvbSBoZWFkZXJzIHRvIHRoZSByZXF1ZXN0LlxuICAgICAgaWYgKHNlbGYuX3hoci5oZWFkZXJzKSB7XG4gICAgICAgIE9iamVjdC5rZXlzKHNlbGYuX3hoci5oZWFkZXJzKS5mb3JFYWNoKGZ1bmN0aW9uKGtleSkge1xuICAgICAgICAgIHhoci5zZXRSZXF1ZXN0SGVhZGVyKGtleSwgc2VsZi5feGhyLmhlYWRlcnNba2V5XSk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICB4aHIub25sb2FkID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBnZXQgYSBzdWNjZXNzZnVsIHJlc3BvbnNlIGJhY2suXG4gICAgICAgIHZhciBjb2RlID0gKHhoci5zdGF0dXMgKyAnJylbMF07XG4gICAgICAgIGlmIChjb2RlICE9PSAnMCcgJiYgY29kZSAhPT0gJzInICYmIGNvZGUgIT09ICczJykge1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdGYWlsZWQgbG9hZGluZyBhdWRpbyBmaWxlIHdpdGggc3RhdHVzOiAnICsgeGhyLnN0YXR1cyArICcuJyk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgZGVjb2RlQXVkaW9EYXRhKHhoci5yZXNwb25zZSwgc2VsZik7XG4gICAgICB9O1xuICAgICAgeGhyLm9uZXJyb3IgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gSWYgdGhlcmUgaXMgYW4gZXJyb3IsIHN3aXRjaCB0byBIVE1MNSBBdWRpby5cbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc2VsZi5faHRtbDUgPSB0cnVlO1xuICAgICAgICAgIHNlbGYuX3dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICAgICAgZGVsZXRlIGNhY2hlW3VybF07XG4gICAgICAgICAgc2VsZi5sb2FkKCk7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzYWZlWGhyU2VuZCh4aHIpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogU2VuZCB0aGUgWEhSIHJlcXVlc3Qgd3JhcHBlZCBpbiBhIHRyeS9jYXRjaC5cbiAgICogQHBhcmFtICB7T2JqZWN0fSB4aHIgWEhSIHRvIHNlbmQuXG4gICAqL1xuICB2YXIgc2FmZVhoclNlbmQgPSBmdW5jdGlvbih4aHIpIHtcbiAgICB0cnkge1xuICAgICAgeGhyLnNlbmQoKTtcbiAgICB9IGNhdGNoIChlKSB7XG4gICAgICB4aHIub25lcnJvcigpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogRGVjb2RlIGF1ZGlvIGRhdGEgZnJvbSBhbiBhcnJheSBidWZmZXIuXG4gICAqIEBwYXJhbSAge0FycmF5QnVmZmVyfSBhcnJheWJ1ZmZlciBUaGUgYXVkaW8gZGF0YS5cbiAgICogQHBhcmFtICB7SG93bH0gICAgICAgIHNlbGZcbiAgICovXG4gIHZhciBkZWNvZGVBdWRpb0RhdGEgPSBmdW5jdGlvbihhcnJheWJ1ZmZlciwgc2VsZikge1xuICAgIC8vIEZpcmUgYSBsb2FkIGVycm9yIGlmIHNvbWV0aGluZyBicm9rZS5cbiAgICB2YXIgZXJyb3IgPSBmdW5jdGlvbigpIHtcbiAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdEZWNvZGluZyBhdWRpbyBkYXRhIGZhaWxlZC4nKTtcbiAgICB9O1xuXG4gICAgLy8gTG9hZCB0aGUgc291bmQgb24gc3VjY2Vzcy5cbiAgICB2YXIgc3VjY2VzcyA9IGZ1bmN0aW9uKGJ1ZmZlcikge1xuICAgICAgaWYgKGJ1ZmZlciAmJiBzZWxmLl9zb3VuZHMubGVuZ3RoID4gMCkge1xuICAgICAgICBjYWNoZVtzZWxmLl9zcmNdID0gYnVmZmVyO1xuICAgICAgICBsb2FkU291bmQoc2VsZiwgYnVmZmVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGVycm9yKCk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIC8vIERlY29kZSB0aGUgYnVmZmVyIGludG8gYW4gYXVkaW8gc291cmNlLlxuICAgIGlmICh0eXBlb2YgUHJvbWlzZSAhPT0gJ3VuZGVmaW5lZCcgJiYgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEubGVuZ3RoID09PSAxKSB7XG4gICAgICBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnJheWJ1ZmZlcikudGhlbihzdWNjZXNzKS5jYXRjaChlcnJvcik7XG4gICAgfSBlbHNlIHtcbiAgICAgIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhKGFycmF5YnVmZmVyLCBzdWNjZXNzLCBlcnJvcik7XG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIFNvdW5kIGlzIG5vdyBsb2FkZWQsIHNvIGZpbmlzaCBzZXR0aW5nIGV2ZXJ5dGhpbmcgdXAgYW5kIGZpcmUgdGhlIGxvYWRlZCBldmVudC5cbiAgICogQHBhcmFtICB7SG93bH0gc2VsZlxuICAgKiBAcGFyYW0gIHtPYmplY3R9IGJ1ZmZlciBUaGUgZGVjb2RlZCBidWZmZXIgc291bmQgc291cmNlLlxuICAgKi9cbiAgdmFyIGxvYWRTb3VuZCA9IGZ1bmN0aW9uKHNlbGYsIGJ1ZmZlcikge1xuICAgIC8vIFNldCB0aGUgZHVyYXRpb24uXG4gICAgaWYgKGJ1ZmZlciAmJiAhc2VsZi5fZHVyYXRpb24pIHtcbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gYnVmZmVyLmR1cmF0aW9uO1xuICAgIH1cblxuICAgIC8vIFNldHVwIGEgc3ByaXRlIGlmIG5vbmUgaXMgZGVmaW5lZC5cbiAgICBpZiAoT2JqZWN0LmtleXMoc2VsZi5fc3ByaXRlKS5sZW5ndGggPT09IDApIHtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9IHtfX2RlZmF1bHQ6IFswLCBzZWxmLl9kdXJhdGlvbiAqIDEwMDBdfTtcbiAgICB9XG5cbiAgICAvLyBGaXJlIHRoZSBsb2FkZWQgZXZlbnQuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgIHNlbGYuX2VtaXQoJ2xvYWQnKTtcbiAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogU2V0dXAgdGhlIGF1ZGlvIGNvbnRleHQgd2hlbiBhdmFpbGFibGUsIG9yIHN3aXRjaCB0byBIVE1MNSBBdWRpbyBtb2RlLlxuICAgKi9cbiAgdmFyIHNldHVwQXVkaW9Db250ZXh0ID0gZnVuY3Rpb24oKSB7XG4gICAgLy8gSWYgd2UgaGF2ZSBhbHJlYWR5IGRldGVjdGVkIHRoYXQgV2ViIEF1ZGlvIGlzbid0IHN1cHBvcnRlZCwgZG9uJ3QgcnVuIHRoaXMgc3RlcCBhZ2Fpbi5cbiAgICBpZiAoIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgd2UgYXJlIHVzaW5nIFdlYiBBdWRpbyBhbmQgc2V0dXAgdGhlIEF1ZGlvQ29udGV4dCBpZiB3ZSBhcmUuXG4gICAgdHJ5IHtcbiAgICAgIGlmICh0eXBlb2YgQXVkaW9Db250ZXh0ICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBIb3dsZXIuY3R4ID0gbmV3IEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygd2Via2l0QXVkaW9Db250ZXh0ICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBIb3dsZXIuY3R4ID0gbmV3IHdlYmtpdEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9IGNhdGNoKGUpIHtcbiAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIGF1ZGlvIGNvbnRleHQgY3JlYXRpb24gc3RpbGwgZmFpbGVkLCBzZXQgdXNpbmcgd2ViIGF1ZGlvIHRvIGZhbHNlLlxuICAgIGlmICghSG93bGVyLmN0eCkge1xuICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBpZiBhIHdlYnZpZXcgaXMgYmVpbmcgdXNlZCBvbiBpT1M4IG9yIGVhcmxpZXIgKHJhdGhlciB0aGFuIHRoZSBicm93c2VyKS5cbiAgICAvLyBJZiBpdCBpcywgZGlzYWJsZSBXZWIgQXVkaW8gYXMgaXQgY2F1c2VzIGNyYXNoaW5nLlxuICAgIHZhciBpT1MgPSAoL2lQKGhvbmV8b2R8YWQpLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnBsYXRmb3JtKSk7XG4gICAgdmFyIGFwcFZlcnNpb24gPSBIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci5hcHBWZXJzaW9uLm1hdGNoKC9PUyAoXFxkKylfKFxcZCspXz8oXFxkKyk/Lyk7XG4gICAgdmFyIHZlcnNpb24gPSBhcHBWZXJzaW9uID8gcGFyc2VJbnQoYXBwVmVyc2lvblsxXSwgMTApIDogbnVsbDtcbiAgICBpZiAoaU9TICYmIHZlcnNpb24gJiYgdmVyc2lvbiA8IDkpIHtcbiAgICAgIHZhciBzYWZhcmkgPSAvc2FmYXJpLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnVzZXJBZ2VudC50b0xvd2VyQ2FzZSgpKTtcbiAgICAgIGlmIChIb3dsZXIuX25hdmlnYXRvciAmJiAhc2FmYXJpKSB7XG4gICAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ3JlYXRlIGFuZCBleHBvc2UgdGhlIG1hc3RlciBHYWluTm9kZSB3aGVuIHVzaW5nIFdlYiBBdWRpbyAodXNlZnVsIGZvciBwbHVnaW5zIG9yIGFkdmFuY2VkIHVzYWdlKS5cbiAgICBpZiAoSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4gPT09ICd1bmRlZmluZWQnKSA/IEhvd2xlci5jdHguY3JlYXRlR2Fpbk5vZGUoKSA6IEhvd2xlci5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgSG93bGVyLm1hc3RlckdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZShIb3dsZXIuX211dGVkID8gMCA6IEhvd2xlci5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluLmNvbm5lY3QoSG93bGVyLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgfVxuXG4gICAgLy8gUmUtcnVuIHRoZSBzZXR1cCBvbiBIb3dsZXIuXG4gICAgSG93bGVyLl9zZXR1cCgpO1xuICB9O1xuXG4gIC8vIEFkZCBzdXBwb3J0IGZvciBBTUQgKEFzeW5jaHJvbm91cyBNb2R1bGUgRGVmaW5pdGlvbikgbGlicmFyaWVzIHN1Y2ggYXMgcmVxdWlyZS5qcy5cbiAgaWYgKHR5cGVvZiBkZWZpbmUgPT09ICdmdW5jdGlvbicgJiYgZGVmaW5lLmFtZCkge1xuICAgIGRlZmluZShbXSwgZnVuY3Rpb24oKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBIb3dsZXI6IEhvd2xlcixcbiAgICAgICAgSG93bDogSG93bFxuICAgICAgfTtcbiAgICB9KTtcbiAgfVxuXG4gIC8vIEFkZCBzdXBwb3J0IGZvciBDb21tb25KUyBsaWJyYXJpZXMgc3VjaCBhcyBicm93c2VyaWZ5LlxuICBpZiAodHlwZW9mIGV4cG9ydHMgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgZXhwb3J0cy5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgZXhwb3J0cy5Ib3dsID0gSG93bDtcbiAgfVxuXG4gIC8vIEFkZCB0byBnbG9iYWwgaW4gTm9kZS5qcyAoZm9yIHRlc3RpbmcsIGV0YykuXG4gIGlmICh0eXBlb2YgZ2xvYmFsICE9PSAndW5kZWZpbmVkJykge1xuICAgIGdsb2JhbC5Ib3dsZXJHbG9iYWwgPSBIb3dsZXJHbG9iYWw7XG4gICAgZ2xvYmFsLkhvd2xlciA9IEhvd2xlcjtcbiAgICBnbG9iYWwuSG93bCA9IEhvd2w7XG4gICAgZ2xvYmFsLlNvdW5kID0gU291bmQ7XG4gIH0gZWxzZSBpZiAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcpIHsgIC8vIERlZmluZSBnbG9iYWxseSBpbiBjYXNlIEFNRCBpcyBub3QgYXZhaWxhYmxlIG9yIHVudXNlZC5cbiAgICB3aW5kb3cuSG93bGVyR2xvYmFsID0gSG93bGVyR2xvYmFsO1xuICAgIHdpbmRvdy5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgd2luZG93Lkhvd2wgPSBIb3dsO1xuICAgIHdpbmRvdy5Tb3VuZCA9IFNvdW5kO1xuICB9XG59KSgpO1xuXG5cbi8qIVxuICogIFNwYXRpYWwgUGx1Z2luIC0gQWRkcyBzdXBwb3J0IGZvciBzdGVyZW8gYW5kIDNEIGF1ZGlvIHdoZXJlIFdlYiBBdWRpbyBpcyBzdXBwb3J0ZWQuXG4gKiAgXG4gKiAgaG93bGVyLmpzIHYyLjIuNFxuICogIGhvd2xlcmpzLmNvbVxuICpcbiAqICAoYykgMjAxMy0yMDIwLCBKYW1lcyBTaW1wc29uIG9mIEdvbGRGaXJlIFN0dWRpb3NcbiAqICBnb2xkZmlyZXN0dWRpb3MuY29tXG4gKlxuICogIE1JVCBMaWNlbnNlXG4gKi9cblxuKGZ1bmN0aW9uKCkge1xuXG4gICd1c2Ugc3RyaWN0JztcblxuICAvLyBTZXR1cCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuX3BvcyA9IFswLCAwLCAwXTtcbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5fb3JpZW50YXRpb24gPSBbMCwgMCwgLTEsIDAsIDEsIDBdO1xuXG4gIC8qKiBHbG9iYWwgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogSGVscGVyIG1ldGhvZCB0byB1cGRhdGUgdGhlIHN0ZXJlbyBwYW5uaW5nIHBvc2l0aW9uIG9mIGFsbCBjdXJyZW50IEhvd2xzLlxuICAgKiBGdXR1cmUgSG93bHMgd2lsbCBub3QgdXNlIHRoaXMgdmFsdWUgdW5sZXNzIGV4cGxpY2l0bHkgc2V0LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHBhbiBBIHZhbHVlIG9mIC0xLjAgaXMgYWxsIHRoZSB3YXkgbGVmdCBhbmQgMS4wIGlzIGFsbCB0aGUgd2F5IHJpZ2h0LlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvTnVtYmVyfSAgICAgU2VsZiBvciBjdXJyZW50IHN0ZXJlbyBwYW5uaW5nIHZhbHVlLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5zdGVyZW8gPSBmdW5jdGlvbihwYW4pIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBIb3dscyBhbmQgdXBkYXRlIHRoZWlyIHN0ZXJlbyBwYW5uaW5nLlxuICAgIGZvciAodmFyIGk9c2VsZi5faG93bHMubGVuZ3RoLTE7IGk+PTA7IGktLSkge1xuICAgICAgc2VsZi5faG93bHNbaV0uc3RlcmVvKHBhbik7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lciBpbiAzRCBjYXJ0ZXNpYW4gc3BhY2UuIFNvdW5kcyB1c2luZ1xuICAgKiAzRCBwb3NpdGlvbiB3aWxsIGJlIHJlbGF0aXZlIHRvIHRoZSBsaXN0ZW5lcidzIHBvc2l0aW9uLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggVGhlIHgtcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgVGhlIHktcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogVGhlIHotcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvQXJyYXl9ICAgU2VsZiBvciBjdXJyZW50IGxpc3RlbmVyIHBvc2l0aW9uLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5wb3MgPSBmdW5jdGlvbih4LCB5LCB6KSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9wb3NbMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IHNlbGYuX3Bvc1syXSA6IHo7XG5cbiAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICBzZWxmLl9wb3MgPSBbeCwgeSwgel07XG5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblguc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1swXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25ZLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWi5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuc2V0UG9zaXRpb24oc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBzZWxmLl9wb3M7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIGRpcmVjdGlvbiB0aGUgbGlzdGVuZXIgaXMgcG9pbnRpbmcgaW4gdGhlIDNEIGNhcnRlc2lhbiBzcGFjZS5cbiAgICogQSBmcm9udCBhbmQgdXAgdmVjdG9yIG11c3QgYmUgcHJvdmlkZWQuIFRoZSBmcm9udCBpcyB0aGUgZGlyZWN0aW9uIHRoZVxuICAgKiBmYWNlIG9mIHRoZSBsaXN0ZW5lciBpcyBwb2ludGluZywgYW5kIHVwIGlzIHRoZSBkaXJlY3Rpb24gdGhlIHRvcCBvZiB0aGVcbiAgICogbGlzdGVuZXIgaXMgcG9pbnRpbmcuIFRodXMsIHRoZXNlIHZhbHVlcyBhcmUgZXhwZWN0ZWQgdG8gYmUgYXQgcmlnaHQgYW5nbGVzXG4gICAqIGZyb20gZWFjaCBvdGhlci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgICBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgIFRoZSB6LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4VXAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geVVwIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHpVcCBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHJldHVybiB7SG93bGVyL0FycmF5fSAgICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IG9yaWVudGF0aW9uIHZlY3RvcnMuXG4gICAqL1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLm9yaWVudGF0aW9uID0gZnVuY3Rpb24oeCwgeSwgeiwgeFVwLCB5VXAsIHpVcCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgdmFyIG9yID0gc2VsZi5fb3JpZW50YXRpb247XG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gb3JbMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IG9yWzJdIDogejtcbiAgICB4VXAgPSAodHlwZW9mIHhVcCAhPT0gJ251bWJlcicpID8gb3JbM10gOiB4VXA7XG4gICAgeVVwID0gKHR5cGVvZiB5VXAgIT09ICdudW1iZXInKSA/IG9yWzRdIDogeVVwO1xuICAgIHpVcCA9ICh0eXBlb2YgelVwICE9PSAnbnVtYmVyJykgPyBvcls1XSA6IHpVcDtcblxuICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gW3gsIHksIHosIHhVcCwgeVVwLCB6VXBdO1xuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRYICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWC5zZXRUYXJnZXRBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFkuc2V0VGFyZ2V0QXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRaLnNldFRhcmdldEF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFguc2V0VGFyZ2V0QXRUaW1lKHhVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBZLnNldFRhcmdldEF0VGltZSh5VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWi5zZXRUYXJnZXRBdFRpbWUoelVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuc2V0T3JpZW50YXRpb24oeCwgeSwgeiwgeFVwLCB5VXAsIHpVcCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBvcjtcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKiogR3JvdXAgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQWRkIG5ldyBwcm9wZXJ0aWVzIHRvIHRoZSBjb3JlIGluaXQuXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgQ29yZSBpbml0IG1ldGhvZC5cbiAgICogQHJldHVybiB7SG93bH1cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLmluaXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKG8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdXNlci1kZWZpbmVkIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gby5vcmllbnRhdGlvbiB8fCBbMSwgMCwgMF07XG4gICAgICBzZWxmLl9zdGVyZW8gPSBvLnN0ZXJlbyB8fCBudWxsO1xuICAgICAgc2VsZi5fcG9zID0gby5wb3MgfHwgbnVsbDtcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSB7XG4gICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVJbm5lckFuZ2xlIDogMzYwLFxuICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8uY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJBbmdsZSA6IDM2MCxcbiAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8uY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckdhaW4gOiAwLFxuICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8uZGlzdGFuY2VNb2RlbCA6ICdpbnZlcnNlJyxcbiAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ubWF4RGlzdGFuY2UgOiAxMDAwMCxcbiAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uaW5nTW9kZWwgOiAnSFJURicsXG4gICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJlZkRpc3RhbmNlIDogMSxcbiAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJvbGxvZmZGYWN0b3IgOiAxXG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBldmVudCBsaXN0ZW5lcnMuXG4gICAgICBzZWxmLl9vbnN0ZXJlbyA9IG8ub25zdGVyZW8gPyBbe2ZuOiBvLm9uc3RlcmVvfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucG9zID0gby5vbnBvcyA/IFt7Zm46IG8ub25wb3N9XSA6IFtdO1xuICAgICAgc2VsZi5fb25vcmllbnRhdGlvbiA9IG8ub25vcmllbnRhdGlvbiA/IFt7Zm46IG8ub25vcmllbnRhdGlvbn1dIDogW107XG5cbiAgICAgIC8vIENvbXBsZXRlIGluaXRpbGl6YXRpb24gd2l0aCBob3dsZXIuanMgY29yZSdzIGluaXQgZnVuY3Rpb24uXG4gICAgICByZXR1cm4gX3N1cGVyLmNhbGwodGhpcywgbyk7XG4gICAgfTtcbiAgfSkoSG93bC5wcm90b3R5cGUuaW5pdCk7XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHN0ZXJlbyBwYW5uaW5nIG9mIHRoZSBhdWRpbyBzb3VyY2UgZm9yIHRoaXMgc291bmQgb3IgYWxsIGluIHRoZSBncm91cC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBwYW4gIEEgdmFsdWUgb2YgLTEuMCBpcyBhbGwgdGhlIHdheSBsZWZ0IGFuZCAxLjAgaXMgYWxsIHRoZSB3YXkgcmlnaHQuXG4gICAqIEBwYXJhbSAge051bWJlcn0gaWQgKG9wdGlvbmFsKSBUaGUgc291bmQgSUQuIElmIG5vbmUgaXMgcGFzc2VkLCBhbGwgaW4gZ3JvdXAgd2lsbCBiZSB1cGRhdGVkLlxuICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHN0ZXJlbyBwYW5uaW5nIHZhbHVlLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUuc3RlcmVvID0gZnVuY3Rpb24ocGFuLCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHN0ZXJlbyBwYW4gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ3N0ZXJlbycsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGVyZW8ocGFuLCBpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBmb3IgUGFubmVyU3RlcmVvTm9kZSBzdXBwb3J0IGFuZCBmYWxsYmFjayB0byBQYW5uZXJOb2RlIGlmIGl0IGRvZXNuJ3QgZXhpc3QuXG4gICAgdmFyIHBhbm5lclR5cGUgPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlU3RlcmVvUGFubmVyID09PSAndW5kZWZpbmVkJykgPyAnc3BhdGlhbCcgOiAnc3RlcmVvJztcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHN0ZXJlbyBwYW5uaW5nIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHN0ZXJlbyBwYW5uaW5nIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgcGFuID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9zdGVyZW8gPSBwYW47XG4gICAgICAgIHNlbGYuX3BvcyA9IFtwYW4sIDAsIDBdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX3N0ZXJlbztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHN0cmVvIHBhbm5pbmcgb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHBhbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgICBzb3VuZC5fc3RlcmVvID0gcGFuO1xuICAgICAgICAgIHNvdW5kLl9wb3MgPSBbcGFuLCAwLCAwXTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gSWYgd2UgYXJlIGZhbGxpbmcgYmFjaywgbWFrZSBzdXJlIHRoZSBwYW5uaW5nTW9kZWwgaXMgZXF1YWxwb3dlci5cbiAgICAgICAgICAgIHNvdW5kLl9wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCA9ICdlcXVhbHBvd2VyJztcblxuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyIHx8ICFzb3VuZC5fcGFubmVyLnBhbikge1xuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgcGFubmVyVHlwZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmIChwYW5uZXJUeXBlID09PSAnc3BhdGlhbCcpIHtcbiAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZShwYW4sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKDAsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKDAsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24ocGFuLCAwLCAwKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wYW4uc2V0VmFsdWVBdFRpbWUocGFuLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdzdGVyZW8nLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fc3RlcmVvO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIDNEIHNwYXRpYWwgcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZSBmb3IgdGhpcyBzb3VuZCBvciBncm91cCByZWxhdGl2ZSB0byB0aGUgZ2xvYmFsIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggIFRoZSB4LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgVGhlIHktcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICBUaGUgei1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9BcnJheX0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IDNEIHNwYXRpYWwgcG9zaXRpb246IFt4LCB5LCB6XS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnBvcyA9IGZ1bmN0aW9uKHgsIHksIHosIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2UgcG9zaXRpb24gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ3BvcycsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5wb3MoeCwgeSwgeiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IDAgOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IC0wLjUgOiB6O1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3BhdGlhbCBwb3NpdGlvbiBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzcGF0aWFsIHBvc2l0aW9uIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fcG9zID0gW3gsIHksIHpdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX3BvcztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHNwYXRpYWwgcG9zaXRpb24gb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX3BvcyA9IFt4LCB5LCB6XTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyIHx8IHNvdW5kLl9wYW5uZXIucGFuKSB7XG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblkuc2V0VmFsdWVBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRQb3NpdGlvbih4LCB5LCB6KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdwb3MnLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fcG9zO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIGRpcmVjdGlvbiB0aGUgYXVkaW8gc291cmNlIGlzIHBvaW50aW5nIGluIHRoZSAzRCBjYXJ0ZXNpYW4gY29vcmRpbmF0ZVxuICAgKiBzcGFjZS4gRGVwZW5kaW5nIG9uIGhvdyBkaXJlY3Rpb24gdGhlIHNvdW5kIGlzLCBiYXNlZCBvbiB0aGUgYGNvbmVgIGF0dHJpYnV0ZXMsXG4gICAqIGEgc291bmQgcG9pbnRpbmcgYXdheSBmcm9tIHRoZSBsaXN0ZW5lciBjYW4gYmUgcXVpZXQgb3Igc2lsZW50LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9BcnJheX0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IDNEIHNwYXRpYWwgb3JpZW50YXRpb246IFt4LCB5LCB6XS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLm9yaWVudGF0aW9uID0gZnVuY3Rpb24oeCwgeSwgeiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBvcmllbnRhdGlvbiB3aGVuIGNhcGFibGUuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgIGV2ZW50OiAnb3JpZW50YXRpb24nLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYub3JpZW50YXRpb24oeCwgeSwgeiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IHNlbGYuX29yaWVudGF0aW9uWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9vcmllbnRhdGlvblsyXSA6IHo7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzcGF0aWFsIG9yaWVudGF0aW9uIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHNwYXRpYWwgb3JpZW50YXRpb24gaWYgbm8gcGFyYW1ldGVycyBhcmUgcGFzc2VkLlxuICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6XTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9vcmllbnRhdGlvbjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHNwYXRpYWwgb3JpZW50YXRpb24gb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX29yaWVudGF0aW9uID0gW3gsIHksIHpdO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHBhbm5lciBzZXR1cCBhbmQgY3JlYXRlIGEgbmV3IG9uZSBpZiBub3QuXG4gICAgICAgICAgICBpZiAoIXNvdW5kLl9wYW5uZXIpIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHdlIGhhdmUgYSBwb3NpdGlvbiB0byBzZXR1cCB0aGUgbm9kZSB3aXRoLlxuICAgICAgICAgICAgICBpZiAoIXNvdW5kLl9wb3MpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcG9zID0gc2VsZi5fcG9zIHx8IFswLCAwLCAtMC41XTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWC5zZXRWYWx1ZUF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblkuc2V0VmFsdWVBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25aLnNldFZhbHVlQXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRPcmllbnRhdGlvbih4LCB5LCB6KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdvcmllbnRhdGlvbicsIHNvdW5kLl9pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kLl9vcmllbnRhdGlvbjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBwYW5uZXIgbm9kZSdzIGF0dHJpYnV0ZXMgZm9yIGEgc291bmQgb3IgZ3JvdXAgb2Ygc291bmRzLlxuICAgKiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxsIHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICogICBwYW5uZXJBdHRyKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyB2YWx1ZXMuXG4gICAqICAgcGFubmVyQXR0cihpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyB2YWx1ZXMuXG4gICAqICAgcGFubmVyQXR0cihvKSAtPiBTZXQncyB0aGUgdmFsdWVzIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgKiAgIHBhbm5lckF0dHIobywgaWQpIC0+IFNldCdzIHRoZSB2YWx1ZXMgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgKlxuICAgKiAgIEF0dHJpYnV0ZXM6XG4gICAqICAgICBjb25lSW5uZXJBbmdsZSAtICgzNjAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgYW4gYW5nbGUsIGluIGRlZ3JlZXMsXG4gICAqICAgICAgICAgICAgICAgICAgICAgIGluc2lkZSBvZiB3aGljaCB0aGVyZSB3aWxsIGJlIG5vIHZvbHVtZSByZWR1Y3Rpb24uXG4gICAqICAgICBjb25lT3V0ZXJBbmdsZSAtICgzNjAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgYW4gYW5nbGUsIGluIGRlZ3JlZXMsXG4gICAqICAgICAgICAgICAgICAgICAgICAgIG91dHNpZGUgb2Ygd2hpY2ggdGhlIHZvbHVtZSB3aWxsIGJlIHJlZHVjZWQgdG8gYSBjb25zdGFudCB2YWx1ZSBvZiBgY29uZU91dGVyR2FpbmAuXG4gICAqICAgICBjb25lT3V0ZXJHYWluIC0gKDAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgdGhlIGdhaW4gb3V0c2lkZSBvZiB0aGVcbiAgICogICAgICAgICAgICAgICAgICAgICBgY29uZU91dGVyQW5nbGVgLiBJdCBpcyBhIGxpbmVhciB2YWx1ZSBpbiB0aGUgcmFuZ2UgYFswLCAxXWAuXG4gICAqICAgICBkaXN0YW5jZU1vZGVsIC0gKCdpbnZlcnNlJyBieSBkZWZhdWx0KSBEZXRlcm1pbmVzIGFsZ29yaXRobSB1c2VkIHRvIHJlZHVjZSB2b2x1bWUgYXMgYXVkaW8gbW92ZXMgYXdheSBmcm9tXG4gICAqICAgICAgICAgICAgICAgICAgICAgbGlzdGVuZXIuIENhbiBiZSBgbGluZWFyYCwgYGludmVyc2VgIG9yIGBleHBvbmVudGlhbC5cbiAgICogICAgIG1heERpc3RhbmNlIC0gKDEwMDAwIGJ5IGRlZmF1bHQpIFRoZSBtYXhpbXVtIGRpc3RhbmNlIGJldHdlZW4gc291cmNlIGFuZCBsaXN0ZW5lciwgYWZ0ZXIgd2hpY2ggdGhlIHZvbHVtZVxuICAgKiAgICAgICAgICAgICAgICAgICB3aWxsIG5vdCBiZSByZWR1Y2VkIGFueSBmdXJ0aGVyLlxuICAgKiAgICAgcmVmRGlzdGFuY2UgLSAoMSBieSBkZWZhdWx0KSBBIHJlZmVyZW5jZSBkaXN0YW5jZSBmb3IgcmVkdWNpbmcgdm9sdW1lIGFzIHNvdXJjZSBtb3ZlcyBmdXJ0aGVyIGZyb20gdGhlIGxpc3RlbmVyLlxuICAgKiAgICAgICAgICAgICAgICAgICBUaGlzIGlzIHNpbXBseSBhIHZhcmlhYmxlIG9mIHRoZSBkaXN0YW5jZSBtb2RlbCBhbmQgaGFzIGEgZGlmZmVyZW50IGVmZmVjdCBkZXBlbmRpbmcgb24gd2hpY2ggbW9kZWxcbiAgICogICAgICAgICAgICAgICAgICAgaXMgdXNlZCBhbmQgdGhlIHNjYWxlIG9mIHlvdXIgY29vcmRpbmF0ZXMuIEdlbmVyYWxseSwgdm9sdW1lIHdpbGwgYmUgZXF1YWwgdG8gMSBhdCB0aGlzIGRpc3RhbmNlLlxuICAgKiAgICAgcm9sbG9mZkZhY3RvciAtICgxIGJ5IGRlZmF1bHQpIEhvdyBxdWlja2x5IHRoZSB2b2x1bWUgcmVkdWNlcyBhcyBzb3VyY2UgbW92ZXMgZnJvbSBsaXN0ZW5lci4gVGhpcyBpcyBzaW1wbHkgYVxuICAgKiAgICAgICAgICAgICAgICAgICAgIHZhcmlhYmxlIG9mIHRoZSBkaXN0YW5jZSBtb2RlbCBhbmQgY2FuIGJlIGluIHRoZSByYW5nZSBvZiBgWzAsIDFdYCB3aXRoIGBsaW5lYXJgIGFuZCBgWzAsIFx1MjIxRV1gXG4gICAqICAgICAgICAgICAgICAgICAgICAgd2l0aCBgaW52ZXJzZWAgYW5kIGBleHBvbmVudGlhbGAuXG4gICAqICAgICBwYW5uaW5nTW9kZWwgLSAoJ0hSVEYnIGJ5IGRlZmF1bHQpIERldGVybWluZXMgd2hpY2ggc3BhdGlhbGl6YXRpb24gYWxnb3JpdGhtIGlzIHVzZWQgdG8gcG9zaXRpb24gYXVkaW8uXG4gICAqICAgICAgICAgICAgICAgICAgICAgQ2FuIGJlIGBIUlRGYCBvciBgZXF1YWxwb3dlcmAuXG4gICAqXG4gICAqIEByZXR1cm4ge0hvd2wvT2JqZWN0fSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCBwYW5uZXIgYXR0cmlidXRlcy5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnBhbm5lckF0dHIgPSBmdW5jdGlvbigpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgdmFyIG8sIGlkLCBzb3VuZDtcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgIHJldHVybiBzZWxmLl9wYW5uZXJBdHRyO1xuICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgIGlmICh0eXBlb2YgYXJnc1swXSA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgbyA9IGFyZ3NbMF07XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91J3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgaWYgKCFvLnBhbm5lckF0dHIpIHtcbiAgICAgICAgICAgIG8ucGFubmVyQXR0ciA9IHtcbiAgICAgICAgICAgICAgY29uZUlubmVyQW5nbGU6IG8uY29uZUlubmVyQW5nbGUsXG4gICAgICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiBvLmNvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgICAgICBjb25lT3V0ZXJHYWluOiBvLmNvbmVPdXRlckdhaW4sXG4gICAgICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IG8uZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICAgICAgbWF4RGlzdGFuY2U6IG8ubWF4RGlzdGFuY2UsXG4gICAgICAgICAgICAgIHJlZkRpc3RhbmNlOiBvLnJlZkRpc3RhbmNlLFxuICAgICAgICAgICAgICByb2xsb2ZmRmFjdG9yOiBvLnJvbGxvZmZGYWN0b3IsXG4gICAgICAgICAgICAgIHBhbm5pbmdNb2RlbDogby5wYW5uaW5nTW9kZWxcbiAgICAgICAgICAgIH07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHtcbiAgICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZSA6IHNlbGYuX2NvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLnBhbm5lckF0dHIuY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlIDogc2VsZi5fY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgICBjb25lT3V0ZXJHYWluOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW4gOiBzZWxmLl9jb25lT3V0ZXJHYWluLFxuICAgICAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8ucGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsIDogc2VsZi5fZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5tYXhEaXN0YW5jZSA6IHNlbGYuX21heERpc3RhbmNlLFxuICAgICAgICAgICAgcmVmRGlzdGFuY2U6IHR5cGVvZiBvLnBhbm5lckF0dHIucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnJlZkRpc3RhbmNlIDogc2VsZi5fcmVmRGlzdGFuY2UsXG4gICAgICAgICAgICByb2xsb2ZmRmFjdG9yOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3IgOiBzZWxmLl9yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIucGFubmluZ01vZGVsIDogc2VsZi5fcGFubmluZ01vZGVsXG4gICAgICAgICAgfTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoaXMgc291bmQncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQocGFyc2VJbnQoYXJnc1swXSwgMTApKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3Bhbm5lckF0dHIgOiBzZWxmLl9wYW5uZXJBdHRyO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgIG8gPSBhcmdzWzBdO1xuICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHRoZSB2YWx1ZXMgb2YgdGhlIHNwZWNpZmllZCBzb3VuZHMuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgLy8gTWVyZ2UgdGhlIG5ldyB2YWx1ZXMgaW50byB0aGUgc291bmQuXG4gICAgICAgIHZhciBwYSA9IHNvdW5kLl9wYW5uZXJBdHRyO1xuICAgICAgICBwYSA9IHtcbiAgICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8uY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lSW5uZXJBbmdsZSA6IHBhLmNvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5jb25lT3V0ZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckFuZ2xlIDogcGEuY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8uY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckdhaW4gOiBwYS5jb25lT3V0ZXJHYWluLFxuICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLmRpc3RhbmNlTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5kaXN0YW5jZU1vZGVsIDogcGEuZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ubWF4RGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5tYXhEaXN0YW5jZSA6IHBhLm1heERpc3RhbmNlLFxuICAgICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJlZkRpc3RhbmNlIDogcGEucmVmRGlzdGFuY2UsXG4gICAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJvbGxvZmZGYWN0b3IgOiBwYS5yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmluZ01vZGVsIDogcGEucGFubmluZ01vZGVsXG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gQ3JlYXRlIGEgbmV3IHBhbm5lciBub2RlIGlmIG9uZSBkb2Vzbid0IGFscmVhZHkgZXhpc3QuXG4gICAgICAgIHZhciBwYW5uZXIgPSBzb3VuZC5fcGFubmVyO1xuICAgICAgICBpZiAoIXBhbm5lcikge1xuICAgICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBoYXZlIGEgcG9zaXRpb24gdG8gc2V0dXAgdGhlIG5vZGUgd2l0aC5cbiAgICAgICAgICBpZiAoIXNvdW5kLl9wb3MpIHtcbiAgICAgICAgICAgIHNvdW5kLl9wb3MgPSBzZWxmLl9wb3MgfHwgWzAsIDAsIC0wLjVdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZS5cbiAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICBwYW5uZXIgPSBzb3VuZC5fcGFubmVyXG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgdGhlIHBhbm5lciB2YWx1ZXMgb3IgY3JlYXRlIGEgbmV3IHBhbm5lciBpZiBub25lIGV4aXN0cy5cbiAgICAgICAgcGFubmVyLmNvbmVJbm5lckFuZ2xlID0gcGEuY29uZUlubmVyQW5nbGU7XG4gICAgICAgIHBhbm5lci5jb25lT3V0ZXJBbmdsZSA9IHBhLmNvbmVPdXRlckFuZ2xlO1xuICAgICAgICBwYW5uZXIuY29uZU91dGVyR2FpbiA9IHBhLmNvbmVPdXRlckdhaW47XG4gICAgICAgIHBhbm5lci5kaXN0YW5jZU1vZGVsID0gcGEuZGlzdGFuY2VNb2RlbDtcbiAgICAgICAgcGFubmVyLm1heERpc3RhbmNlID0gcGEubWF4RGlzdGFuY2U7XG4gICAgICAgIHBhbm5lci5yZWZEaXN0YW5jZSA9IHBhLnJlZkRpc3RhbmNlO1xuICAgICAgICBwYW5uZXIucm9sbG9mZkZhY3RvciA9IHBhLnJvbGxvZmZGYWN0b3I7XG4gICAgICAgIHBhbm5lci5wYW5uaW5nTW9kZWwgPSBwYS5wYW5uaW5nTW9kZWw7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqIFNpbmdsZSBTb3VuZCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBBZGQgbmV3IHByb3BlcnRpZXMgdG8gdGhlIGNvcmUgU291bmQgaW5pdC5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBDb3JlIFNvdW5kIGluaXQgbWV0aG9kLlxuICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICovXG4gIFNvdW5kLnByb3RvdHlwZS5pbml0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IHBhcmVudC5fb3JpZW50YXRpb247XG4gICAgICBzZWxmLl9zdGVyZW8gPSBwYXJlbnQuX3N0ZXJlbztcbiAgICAgIHNlbGYuX3BvcyA9IHBhcmVudC5fcG9zO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHBhcmVudC5fcGFubmVyQXR0cjtcblxuICAgICAgLy8gQ29tcGxldGUgaW5pdGlsaXphdGlvbiB3aXRoIGhvd2xlci5qcyBjb3JlIFNvdW5kJ3MgaW5pdCBmdW5jdGlvbi5cbiAgICAgIF9zdXBlci5jYWxsKHRoaXMpO1xuXG4gICAgICAvLyBJZiBhIHN0ZXJlbyBvciBwb3NpdGlvbiB3YXMgc3BlY2lmaWVkLCBzZXQgaXQgdXAuXG4gICAgICBpZiAoc2VsZi5fc3RlcmVvKSB7XG4gICAgICAgIHBhcmVudC5zdGVyZW8oc2VsZi5fc3RlcmVvKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcG9zKSB7XG4gICAgICAgIHBhcmVudC5wb3Moc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSwgc2VsZi5faWQpO1xuICAgICAgfVxuICAgIH07XG4gIH0pKFNvdW5kLnByb3RvdHlwZS5pbml0KTtcblxuICAvKipcbiAgICogT3ZlcnJpZGUgdGhlIFNvdW5kLnJlc2V0IG1ldGhvZCB0byBjbGVhbiB1cCBwcm9wZXJ0aWVzIGZyb20gdGhlIHNwYXRpYWwgcGx1Z2luLlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIFNvdW5kIHJlc2V0IG1ldGhvZC5cbiAgICogQHJldHVybiB7U291bmR9XG4gICAqL1xuICBTb3VuZC5wcm90b3R5cGUucmVzZXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUmVzZXQgYWxsIHNwYXRpYWwgcGx1Z2luIHByb3BlcnRpZXMgb24gdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gcGFyZW50Ll9vcmllbnRhdGlvbjtcbiAgICAgIHNlbGYuX3N0ZXJlbyA9IHBhcmVudC5fc3RlcmVvO1xuICAgICAgc2VsZi5fcG9zID0gcGFyZW50Ll9wb3M7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0gcGFyZW50Ll9wYW5uZXJBdHRyO1xuXG4gICAgICAvLyBJZiBhIHN0ZXJlbyBvciBwb3NpdGlvbiB3YXMgc3BlY2lmaWVkLCBzZXQgaXQgdXAuXG4gICAgICBpZiAoc2VsZi5fc3RlcmVvKSB7XG4gICAgICAgIHBhcmVudC5zdGVyZW8oc2VsZi5fc3RlcmVvKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcG9zKSB7XG4gICAgICAgIHBhcmVudC5wb3Moc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSwgc2VsZi5faWQpO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLl9wYW5uZXIpIHtcbiAgICAgICAgLy8gRGlzY29ubmVjdCB0aGUgcGFubmVyLlxuICAgICAgICBzZWxmLl9wYW5uZXIuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgc2VsZi5fcGFubmVyID0gdW5kZWZpbmVkO1xuICAgICAgICBwYXJlbnQuX3JlZnJlc2hCdWZmZXIoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIC8vIENvbXBsZXRlIHJlc2V0dGluZyBvZiB0aGUgc291bmQuXG4gICAgICByZXR1cm4gX3N1cGVyLmNhbGwodGhpcyk7XG4gICAgfTtcbiAgfSkoU291bmQucHJvdG90eXBlLnJlc2V0KTtcblxuICAvKiogSGVscGVyIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZSBhbmQgc2F2ZSBpdCBvbiB0aGUgc291bmQuXG4gICAqIEBwYXJhbSAge1NvdW5kfSBzb3VuZCBTcGVjaWZpYyBzb3VuZCB0byBzZXR1cCBwYW5uaW5nIG9uLlxuICAgKiBAcGFyYW0ge1N0cmluZ30gdHlwZSBUeXBlIG9mIHBhbm5lciB0byBjcmVhdGU6ICdzdGVyZW8nIG9yICdzcGF0aWFsJy5cbiAgICovXG4gIHZhciBzZXR1cFBhbm5lciA9IGZ1bmN0aW9uKHNvdW5kLCB0eXBlKSB7XG4gICAgdHlwZSA9IHR5cGUgfHwgJ3NwYXRpYWwnO1xuXG4gICAgLy8gQ3JlYXRlIHRoZSBuZXcgcGFubmVyIG5vZGUuXG4gICAgaWYgKHR5cGUgPT09ICdzcGF0aWFsJykge1xuICAgICAgc291bmQuX3Bhbm5lciA9IEhvd2xlci5jdHguY3JlYXRlUGFubmVyKCk7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVJbm5lckFuZ2xlID0gc291bmQuX3Bhbm5lckF0dHIuY29uZUlubmVyQW5nbGU7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVPdXRlckFuZ2xlID0gc291bmQuX3Bhbm5lckF0dHIuY29uZU91dGVyQW5nbGU7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVPdXRlckdhaW4gPSBzb3VuZC5fcGFubmVyQXR0ci5jb25lT3V0ZXJHYWluO1xuICAgICAgc291bmQuX3Bhbm5lci5kaXN0YW5jZU1vZGVsID0gc291bmQuX3Bhbm5lckF0dHIuZGlzdGFuY2VNb2RlbDtcbiAgICAgIHNvdW5kLl9wYW5uZXIubWF4RGlzdGFuY2UgPSBzb3VuZC5fcGFubmVyQXR0ci5tYXhEaXN0YW5jZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucmVmRGlzdGFuY2UgPSBzb3VuZC5fcGFubmVyQXR0ci5yZWZEaXN0YW5jZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucm9sbG9mZkZhY3RvciA9IHNvdW5kLl9wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3I7XG4gICAgICBzb3VuZC5fcGFubmVyLnBhbm5pbmdNb2RlbCA9IHNvdW5kLl9wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbDtcblxuICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1swXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24oc291bmQuX3Bvc1swXSwgc291bmQuX3Bvc1sxXSwgc291bmQuX3Bvc1syXSk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblswXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25ZLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblsxXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25aLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblsyXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnNldE9yaWVudGF0aW9uKHNvdW5kLl9vcmllbnRhdGlvblswXSwgc291bmQuX29yaWVudGF0aW9uWzFdLCBzb3VuZC5fb3JpZW50YXRpb25bMl0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBzb3VuZC5fcGFubmVyID0gSG93bGVyLmN0eC5jcmVhdGVTdGVyZW9QYW5uZXIoKTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucGFuLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9zdGVyZW8sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgIH1cblxuICAgIHNvdW5kLl9wYW5uZXIuY29ubmVjdChzb3VuZC5fbm9kZSk7XG5cbiAgICAvLyBVcGRhdGUgdGhlIGNvbm5lY3Rpb25zLlxuICAgIGlmICghc291bmQuX3BhdXNlZCkge1xuICAgICAgc291bmQuX3BhcmVudC5wYXVzZShzb3VuZC5faWQsIHRydWUpLnBsYXkoc291bmQuX2lkLCB0cnVlKTtcbiAgICB9XG4gIH07XG59KSgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgVFJBSVRfQ0FTRVMgfSBmcm9tICcuL2RhdGEvY2FzZXMnO1xuaW1wb3J0IHsgbG9hZFNhdmVkQmVzdFNjb3JlLCBzYXZlQmVzdFNjb3JlIH0gZnJvbSAnLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBNYW5vclNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvTWFub3JTY2VuZSc7XG5pbXBvcnQge1xuICBQZWRpZ3JlZVZhcmlhbnQsXG4gIFBsYXllck5vZGVQaW4sXG4gIFJ1bnRpbWVHYW1lU3RhdGUsXG4gIFRyYWl0Q2FzZSxcbiAgVHJhbnNtaXNzaW9uTW9kZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBEb3NzaWVyVUkgfSBmcm9tICcuL3VpL0Rvc3NpZXJVSSc7XG5cbmNvbnN0IE1BWF9DQVNFX0ZJTEVTID0gNDtcblxuY2xhc3MgUGVkaWdyZWVNYW5vckFwcCB7XG4gIHByaXZhdGUgYXVkaW8gPSBuZXcgQXVkaW9NYW5hZ2VyKCk7XG4gIHByaXZhdGUgc2NlbmUgPSBuZXcgTWFub3JTY2VuZSgpO1xuICBwcml2YXRlIHVpITogRG9zc2llclVJO1xuICBwcml2YXRlIHBoYXNlckdhbWUhOiBQaGFzZXIuR2FtZTtcblxuICBwcml2YXRlIHBpbnMgPSBuZXcgTWFwPHN0cmluZywgUGxheWVyTm9kZVBpbj4oKTtcbiAgcHJpdmF0ZSBiZXN0U2NvcmUgPSAwO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIHB1YmxpYyBzdGF0ZTogUnVudGltZUdhbWVTdGF0ZSA9IHtcbiAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgY2FzZUluZGV4OiAwLFxuICAgIHZhcmlhbnRJbmRleDogMCxcbiAgICBzY29yZTogMCxcbiAgICBsaXZlczogTUFYX0NBU0VfRklMRVMsXG4gICAgbWF4TGl2ZXM6IE1BWF9DQVNFX0ZJTEVTLFxuICAgIGNhc2VzU29sdmVkOiAwLFxuICAgIHNlbGVjdGVkTm9kZUlkOiBudWxsLFxuICAgIHNlbGVjdGVkTW9kZTogbnVsbCxcbiAgICBzZWxlY3RlZFByb2JhYmlsaXR5OiBudWxsLFxuICAgIHJlc2h1ZmZsZUNvdW50ZG93bjogMjIsXG4gICAgcmVzaHVmZmxlRHVyYXRpb246IDIyLFxuICAgIG11dGVkOiBmYWxzZSxcbiAgICBwbGF5ZXI6IHtcbiAgICAgIHNlbGVjdGVkTm9kZTogbnVsbCxcbiAgICAgIHBpbm5lZENvdW50OiAwLFxuICAgICAgY2FzZXNTb2x2ZWQ6IDAsXG4gICAgfSxcbiAgfTtcblxuICBwdWJsaWMgYXN5bmMgYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICAvLyBXYWl0IGZvciBTcGVjdHJhbCBvZmZsaW5lIGZvbnRzIHNvIGNhbnZhcyB0ZXh0IHJlbmRlcnMgd2l0aCBlZGl0b3JpYWwgc2VyaWZcbiAgICB0cnkge1xuICAgICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDYwMCkpLFxuICAgICAgXSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBpZ25vcmVcbiAgICB9XG5cbiAgICAvLyBIeWRyYXRlIGJlc3Qgc2NvcmUgYXN5bmNocm9ub3VzbHkgd2l0aG91dCBibG9ja2luZyBib290XG4gICAgbG9hZFNhdmVkQmVzdFNjb3JlKCkudGhlbigodmFsKSA9PiB7XG4gICAgICB0aGlzLmJlc3RTY29yZSA9IHZhbDtcbiAgICB9KTtcblxuICAgIHRoaXMudWkgPSBuZXcgRG9zc2llclVJKHtcbiAgICAgIG9uU3RhcnRHYW1lOiAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpLFxuICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB0aGlzLnRvZ2dsZU11dGUoKSxcbiAgICAgIG9uUGluR2Vub3R5cGU6IChub2RlSWQsIHRhZykgPT4gdGhpcy5waW5HZW5vdHlwZShub2RlSWQsIHRhZyksXG4gICAgICBvblRvZ2dsZUNhcnJpZXI6IChub2RlSWQpID0+IHRoaXMudG9nZ2xlQ2Fycmllcihub2RlSWQpLFxuICAgICAgb25VbnZlaWxOb2RlOiAobm9kZUlkKSA9PiB0aGlzLnVudmVpbE5vZGUobm9kZUlkKSxcbiAgICAgIG9uU2VsZWN0TW9kZTogKG1vZGUpID0+IHRoaXMuc2VsZWN0TW9kZShtb2RlKSxcbiAgICAgIG9uU2VsZWN0UHJvYmFiaWxpdHk6IChwcm9iKSA9PiB0aGlzLnNlbGVjdFByb2JhYmlsaXR5KHByb2IpLFxuICAgICAgb25TdWJtaXREZWR1Y3Rpb246ICgpID0+IHRoaXMuc3VibWl0Q3VycmVudERlZHVjdGlvbigpLFxuICAgICAgb25Nb2RhbE5leHQ6ICgpID0+IHRoaXMuaGFuZGxlTW9kYWxOZXh0KCksXG4gICAgfSk7XG5cbiAgICB0aGlzLnNjZW5lLnNldEhvb2tzKHtcbiAgICAgIG9uUmVhZHk6ICgpID0+IHRoaXMub25TY2VuZVJlYWR5KCksXG4gICAgICBvblNlbGVjdE5vZGU6IChub2RlSWQpID0+IHRoaXMuc2VsZWN0Tm9kZShub2RlSWQpLFxuICAgICAgb25SZXNodWZmbGVUaWNrOiAocmF0aW8pID0+IHtcbiAgICAgICAgdGhpcy5zdGF0ZS5yZXNodWZmbGVDb3VudGRvd24gPSB0aGlzLnNjZW5lLmdldFJlc2h1ZmZsZUNvdW50ZG93bigpO1xuICAgICAgICB0aGlzLnVpLnN5bmNSZXNodWZmbGVNZXRlcihyYXRpbyk7XG4gICAgICB9LFxuICAgICAgb25BdXRvUmVzaHVmZmxlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncmVzaHVmZmxlJyk7XG4gICAgICAgIHRoaXMucmVmcmVzaEluc3BlY3RvcigpO1xuICAgICAgfSxcbiAgICB9KTtcblxuICAgIHRoaXMucGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzBlMTkxNCcsXG4gICAgICBzY2FsZToge1xuICAgICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgICAgfSxcbiAgICAgIHJlbmRlcjoge1xuICAgICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICAgIH0sXG4gICAgICBzY2VuZTogW3RoaXMuc2NlbmVdLFxuICAgIH0pO1xuXG4gICAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gICAgdGhpcy5waGFzZXJHYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG5cbiAgICAvLyBHbG9iYWwga2V5Ym9hcmQgc2hvcnRjdXRzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKGUua2V5ID09PSAnbScgfHwgZS5rZXkgPT09ICdNJykge1xuICAgICAgICB0aGlzLnRvZ2dsZU11dGUoKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykge1xuICAgICAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgICAgfSBlbHNlIGlmIChcbiAgICAgICAgICB0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3NvbHZlZCcgfHxcbiAgICAgICAgICB0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyB8fFxuICAgICAgICAgIHRoaXMuc3RhdGUuc2NyZWVuID09PSAndmljdG9yeSdcbiAgICAgICAgKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuaGFuZGxlTW9kYWxOZXh0KCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIEtlZXAgYm9hcmQgaW5zZXRzIHN5bmNlZCB3aGVuIHdpbmRvdyByZXNpemVzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHtcbiAgICAgIHRoaXMuc3luY0JvYXJkSW5zZXRzKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIG9uU2NlbmVSZWFkeSgpOiB2b2lkIHtcbiAgICAvLyBMb2FkIENhc2UgMSBiZWhpbmQgdGhlIGxpdmUgdGl0bGUgcGxhcXVlIHNvIHRoZSBnbG93aW5nIFZpY3RvcmlhbiB0cmVlIGlzIGFsaXZlIGltbWVkaWF0ZWx5XG4gICAgdGhpcy5sb2FkQ3VycmVudENhc2UoZmFsc2UpO1xuICAgIHRoaXMudWkuc3luY1NjcmVlbigndGl0bGUnKTtcbiAgICB0aGlzLnN5bmNCb2FyZEluc2V0cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jQm9hcmRJbnNldHMoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNjZW5lLnN5cyB8fCAhdGhpcy5zY2VuZS5zeXMuaXNBY3RpdmUoKSkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5zY2VuZS5zZXRCb2FyZEluc2V0cygxNiwgMTYpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNjZW5lLnNldEJvYXJkSW5zZXRzKHRoaXMudWkuZ2V0Qm9hcmRUb3BJbnNldCgpLCB0aGlzLnVpLmdldEJvYXJkUmlnaHRJbnNldCgpKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldEN1cnJlbnRDYXNlKCk6IFRyYWl0Q2FzZSB7XG4gICAgcmV0dXJuIFRSQUlUX0NBU0VTW3RoaXMuc3RhdGUuY2FzZUluZGV4ICUgVFJBSVRfQ0FTRVMubGVuZ3RoXTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3VycmVudFZhcmlhbnQoKTogUGVkaWdyZWVWYXJpYW50IHtcbiAgICBjb25zdCB0YyA9IHRoaXMuZ2V0Q3VycmVudENhc2UoKTtcbiAgICByZXR1cm4gdGMudmFyaWFudHNbdGhpcy5zdGF0ZS52YXJpYW50SW5kZXggJSB0Yy52YXJpYW50cy5sZW5ndGhdO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdpbnNwZWN0Jyk7XG5cbiAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnN0YXRlLmNhc2VJbmRleCA9IDA7XG4gICAgdGhpcy5zdGF0ZS52YXJpYW50SW5kZXggPSAwO1xuICAgIHRoaXMuc3RhdGUuc2NvcmUgPSAwO1xuICAgIHRoaXMuc3RhdGUubGl2ZXMgPSBNQVhfQ0FTRV9GSUxFUztcbiAgICB0aGlzLnN0YXRlLmNhc2VzU29sdmVkID0gMDtcbiAgICB0aGlzLnN0YXRlLnBsYXllci5jYXNlc1NvbHZlZCA9IDA7XG4gICAgdGhpcy5zdGF0ZS5zZWxlY3RlZE1vZGUgPSBudWxsO1xuICAgIHRoaXMuc3RhdGUuc2VsZWN0ZWRQcm9iYWJpbGl0eSA9IG51bGw7XG5cbiAgICB0aGlzLnVpLnN5bmNTY3JlZW4oJ3BsYXlpbmcnKTtcbiAgICB0aGlzLnN5bmNCb2FyZEluc2V0cygpO1xuICAgIHRoaXMubG9hZEN1cnJlbnRDYXNlKGZhbHNlKTtcbiAgICB0aGlzLnNjZW5lLnNldFJlc2h1ZmZsZUFjdGl2ZSh0cnVlLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZEN1cnJlbnRDYXNlKGFuaW1hdGVNdXRhdGlvbjogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHRjID0gdGhpcy5nZXRDdXJyZW50Q2FzZSgpO1xuICAgIGNvbnN0IHZhcmlhbnQgPSB0aGlzLmdldEN1cnJlbnRWYXJpYW50KCk7XG5cbiAgICB0aGlzLnBpbnMuY2xlYXIoKTtcbiAgICB0aGlzLnN0YXRlLnNlbGVjdGVkTW9kZSA9IG51bGw7XG4gICAgdGhpcy5zdGF0ZS5zZWxlY3RlZFByb2JhYmlsaXR5ID0gbnVsbDtcbiAgICB0aGlzLnN0YXRlLnNlbGVjdGVkTm9kZUlkID0gdmFyaWFudC50YXJnZXROb2RlSWQ7XG4gICAgdGhpcy5zdGF0ZS5wbGF5ZXIuc2VsZWN0ZWROb2RlID0gdmFyaWFudC50YXJnZXROb2RlSWQ7XG4gICAgdGhpcy5zdGF0ZS5wbGF5ZXIucGlubmVkQ291bnQgPSAwO1xuXG4gICAgdGhpcy5zY2VuZS5sb2FkVmFyaWFudCh0YywgdmFyaWFudCwgdGhpcy5waW5zLCB2YXJpYW50LnRhcmdldE5vZGVJZCwgYW5pbWF0ZU11dGF0aW9uKTtcbiAgICB0aGlzLnVpLnN5bmNIdWQodGhpcy5zdGF0ZSwgdGMsIFRSQUlUX0NBU0VTLmxlbmd0aCwgdmFyaWFudCk7XG4gICAgdGhpcy5yZWZyZXNoSW5zcGVjdG9yKCk7XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0Tm9kZShub2RlSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnaW5zcGVjdCcpO1xuICAgIHRoaXMuc3RhdGUuc2VsZWN0ZWROb2RlSWQgPSBub2RlSWQ7XG4gICAgdGhpcy5zdGF0ZS5wbGF5ZXIuc2VsZWN0ZWROb2RlID0gbm9kZUlkO1xuICAgIHRoaXMuc2NlbmUuc2V0U2VsZWN0ZWROb2RlKG5vZGVJZCk7XG4gICAgdGhpcy5yZWZyZXNoSW5zcGVjdG9yKCk7XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hJbnNwZWN0b3IoKTogdm9pZCB7XG4gICAgY29uc3QgdGMgPSB0aGlzLmdldEN1cnJlbnRDYXNlKCk7XG4gICAgY29uc3QgdmFyaWFudCA9IHRoaXMuZ2V0Q3VycmVudFZhcmlhbnQoKTtcbiAgICBjb25zdCBub2RlID0gdmFyaWFudC5ub2Rlcy5maW5kKChuKSA9PiBuLmlkID09PSB0aGlzLnN0YXRlLnNlbGVjdGVkTm9kZUlkKSA/PyBudWxsO1xuICAgIGNvbnN0IGlzVmVpbGVkID0gbm9kZSA/IHRoaXMuc2NlbmUuaXNOb2RlVmVpbGVkKG5vZGUuaWQpIDogZmFsc2U7XG4gICAgY29uc3QgcGluID0gbm9kZSA/ICh0aGlzLnBpbnMuZ2V0KG5vZGUuaWQpID8/IG51bGwpIDogbnVsbDtcbiAgICB0aGlzLnVpLnN5bmNJbnNwZWN0b3Iobm9kZSwgaXNWZWlsZWQsIHBpbiwgdGMpO1xuICB9XG5cbiAgcHJpdmF0ZSBwaW5HZW5vdHlwZShub2RlSWQ6IHN0cmluZywgdGFnOiBzdHJpbmcgfCBudWxsKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3QgcGluID0gdGhpcy5waW5zLmdldChub2RlSWQpID8/IHtcbiAgICAgIGdlbm90eXBlVGFnOiBudWxsLFxuICAgICAgbWFya2VkQ2FycmllcjogZmFsc2UsXG4gICAgICBtYW51YWxseVVudmVpbGVkOiBmYWxzZSxcbiAgICB9O1xuICAgIHBpbi5nZW5vdHlwZVRhZyA9IHRhZztcbiAgICB0aGlzLnBpbnMuc2V0KG5vZGVJZCwgcGluKTtcbiAgICB0aGlzLnN0YXRlLnBsYXllci5waW5uZWRDb3VudCA9IEFycmF5LmZyb20odGhpcy5waW5zLnZhbHVlcygpKS5maWx0ZXIoXG4gICAgICAocCkgPT4gcC5nZW5vdHlwZVRhZyAhPT0gbnVsbCB8fCBwLm1hcmtlZENhcnJpZXJcbiAgICApLmxlbmd0aDtcblxuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncGluJyk7XG4gICAgdGhpcy5zY2VuZS5yZWZyZXNoUGlucyh0aGlzLnBpbnMsIG5vZGVJZCk7XG4gICAgdGhpcy5yZWZyZXNoSW5zcGVjdG9yKCk7XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZUNhcnJpZXIobm9kZUlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCBwaW4gPSB0aGlzLnBpbnMuZ2V0KG5vZGVJZCkgPz8ge1xuICAgICAgZ2Vub3R5cGVUYWc6IG51bGwsXG4gICAgICBtYXJrZWRDYXJyaWVyOiBmYWxzZSxcbiAgICAgIG1hbnVhbGx5VW52ZWlsZWQ6IGZhbHNlLFxuICAgIH07XG4gICAgcGluLm1hcmtlZENhcnJpZXIgPSAhcGluLm1hcmtlZENhcnJpZXI7XG4gICAgdGhpcy5waW5zLnNldChub2RlSWQsIHBpbik7XG4gICAgdGhpcy5zdGF0ZS5wbGF5ZXIucGlubmVkQ291bnQgPSBBcnJheS5mcm9tKHRoaXMucGlucy52YWx1ZXMoKSkuZmlsdGVyKFxuICAgICAgKHApID0+IHAuZ2Vub3R5cGVUYWcgIT09IG51bGwgfHwgcC5tYXJrZWRDYXJyaWVyXG4gICAgKS5sZW5ndGg7XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3BpbicpO1xuICAgIHRoaXMuc2NlbmUucmVmcmVzaFBpbnModGhpcy5waW5zLCBub2RlSWQpO1xuICAgIHRoaXMucmVmcmVzaEluc3BlY3RvcigpO1xuICB9XG5cbiAgcHJpdmF0ZSB1bnZlaWxOb2RlKG5vZGVJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdyZXNodWZmbGUnKTtcbiAgICB0aGlzLnNjZW5lLnVudmVpbE5vZGUobm9kZUlkKTtcbiAgICB0aGlzLnJlZnJlc2hJbnNwZWN0b3IoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2VsZWN0TW9kZShtb2RlOiBUcmFuc21pc3Npb25Nb2RlKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwaW4nKTtcbiAgICB0aGlzLnN0YXRlLnNlbGVjdGVkTW9kZSA9IG1vZGU7XG4gICAgdGhpcy51aS5zeW5jSHVkKHRoaXMuc3RhdGUsIHRoaXMuZ2V0Q3VycmVudENhc2UoKSwgVFJBSVRfQ0FTRVMubGVuZ3RoLCB0aGlzLmdldEN1cnJlbnRWYXJpYW50KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZWxlY3RQcm9iYWJpbGl0eShwcm9iOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3BpbicpO1xuICAgIHRoaXMuc3RhdGUuc2VsZWN0ZWRQcm9iYWJpbGl0eSA9IHByb2I7XG4gICAgdGhpcy51aS5zeW5jSHVkKHRoaXMuc3RhdGUsIHRoaXMuZ2V0Q3VycmVudENhc2UoKSwgVFJBSVRfQ0FTRVMubGVuZ3RoLCB0aGlzLmdldEN1cnJlbnRWYXJpYW50KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdWJtaXRDdXJyZW50RGVkdWN0aW9uKCk6IGJvb2xlYW4ge1xuICAgIGlmIChcbiAgICAgIHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycgfHxcbiAgICAgIHRoaXMuc3RhdGUuc2VsZWN0ZWRNb2RlID09PSBudWxsIHx8XG4gICAgICB0aGlzLnN0YXRlLnNlbGVjdGVkUHJvYmFiaWxpdHkgPT09IG51bGxcbiAgICApIHtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMuZXZhbHVhdGVEZWR1Y3Rpb24odGhpcy5zdGF0ZS5zZWxlY3RlZE1vZGUsIHRoaXMuc3RhdGUuc2VsZWN0ZWRQcm9iYWJpbGl0eSk7XG4gIH1cblxuICBwdWJsaWMgZXZhbHVhdGVEZWR1Y3Rpb24obW9kZTogVHJhbnNtaXNzaW9uTW9kZSwgcHJvYmFiaWxpdHk6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3QgdGMgPSB0aGlzLmdldEN1cnJlbnRDYXNlKCk7XG4gICAgY29uc3QgdmFyaWFudCA9IHRoaXMuZ2V0Q3VycmVudFZhcmlhbnQoKTtcbiAgICBjb25zdCBtb2RlQ29ycmVjdCA9IG1vZGUgPT09IHRjLm1vZGU7XG4gICAgY29uc3QgcHJvYkNvcnJlY3QgPSBwcm9iYWJpbGl0eSA9PT0gdmFyaWFudC5jb3JyZWN0UHJvYmFiaWxpdHk7XG5cbiAgICBpZiAobW9kZUNvcnJlY3QgJiYgcHJvYkNvcnJlY3QpIHtcbiAgICAgIC8vIENhbGN1bGF0ZSBnZW5vdHlwZSBwaW5uaW5nIGJvbnVzXG4gICAgICBsZXQgY29ycmVjdFBpbnMgPSAwO1xuICAgICAgZm9yIChjb25zdCBub2RlIG9mIHZhcmlhbnQubm9kZXMpIHtcbiAgICAgICAgY29uc3QgcGluID0gdGhpcy5waW5zLmdldChub2RlLmlkKTtcbiAgICAgICAgaWYgKCFwaW4/Lmdlbm90eXBlVGFnKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgdmFsaWQgPSBub2RlLmFjY2VwdGFibGVHZW5vdHlwZXMgPz8gW25vZGUuZ2Vub3R5cGVdO1xuICAgICAgICBpZiAodmFsaWQuaW5jbHVkZXMocGluLmdlbm90eXBlVGFnKSkge1xuICAgICAgICAgIGNvcnJlY3RQaW5zKys7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgY29uc3QgY2FzZUJvbnVzID0gMjUwO1xuICAgICAgY29uc3QgcGluQm9udXMgPSBjb3JyZWN0UGlucyAqIDM1O1xuICAgICAgdGhpcy5zdGF0ZS5zY29yZSArPSBjYXNlQm9udXMgKyBwaW5Cb251cztcbiAgICAgIHRoaXMuc3RhdGUuY2FzZXNTb2x2ZWQgKz0gMTtcbiAgICAgIHRoaXMuc3RhdGUucGxheWVyLmNhc2VzU29sdmVkID0gdGhpcy5zdGF0ZS5jYXNlc1NvbHZlZDtcblxuICAgICAgaWYgKHRoaXMuc3RhdGUuc2NvcmUgPiB0aGlzLmJlc3RTY29yZSkge1xuICAgICAgICB0aGlzLmJlc3RTY29yZSA9IHRoaXMuc3RhdGUuc2NvcmU7XG4gICAgICAgIHNhdmVCZXN0U2NvcmUodGhpcy5iZXN0U2NvcmUpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnNjZW5lLnNldFJlc2h1ZmZsZUFjdGl2ZShmYWxzZSk7XG4gICAgICB0aGlzLnNjZW5lLnBsYXlTb2x2ZWRDZWxlYnJhdGlvbigpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzb2x2ZWQnKTtcbiAgICAgIHRoaXMudWkuaGlkZU51ZGdlKCk7XG5cbiAgICAgIGNvbnN0IGlzTGFzdENhc2UgPSB0aGlzLnN0YXRlLmNhc2VJbmRleCA+PSBUUkFJVF9DQVNFUy5sZW5ndGggLSAxO1xuICAgICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSBpc0xhc3RDYXNlID8gJ3ZpY3RvcnknIDogJ3NvbHZlZCc7XG4gICAgICB0aGlzLnVpLnN5bmNTY3JlZW4odGhpcy5zdGF0ZS5zY3JlZW4pO1xuICAgICAgdGhpcy51aS5zeW5jSHVkKHRoaXMuc3RhdGUsIHRjLCBUUkFJVF9DQVNFUy5sZW5ndGgsIHZhcmlhbnQpO1xuXG4gICAgICB0aGlzLnVpLnNob3dNb2RhbCh7XG4gICAgICAgIHN0YW1wOiBpc0xhc3RDYXNlID8gJ0FyY2hpdmUgTWFzdGVyZWQnIDogJ0Nhc2UgU29sdmVkJyxcbiAgICAgICAgYm9keTogdmFyaWFudC5zb2x2ZWRTdW1tYXJ5LFxuICAgICAgICBzdGF0czogW1xuICAgICAgICAgIGBDYXNlICske2Nhc2VCb251c31gLFxuICAgICAgICAgIGBQaW4gQm9udXMgKyR7cGluQm9udXN9ICgke2NvcnJlY3RQaW5zfSlgLFxuICAgICAgICAgIGBUb3RhbDogJHt0aGlzLnN0YXRlLnNjb3JlfWAsXG4gICAgICAgIF0sXG4gICAgICAgIGJ1dHRvbkxhYmVsOiBpc0xhc3RDYXNlID8gJ0JlZ2luIE5ldyBJbnZlc3RpZ2F0aW9uJyA6ICdOZXh0IENhc2UnLFxuICAgICAgfSk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICAvLyBJbmNvcnJlY3QgZGVkdWN0aW9uOiBnZW50bGUgbnVkZ2UsIGNvc3QgMSBDYXNlIEZpbGUsIGFuZCBtdXRhdGUgZmFtaWx5IHRyZWUhXG4gICAgdGhpcy5zdGF0ZS5saXZlcyA9IE1hdGgubWF4KDAsIHRoaXMuc3RhdGUubGl2ZXMgLSAxKTtcbiAgICBjb25zdCBudWRnZU1zZyA9ICFtb2RlQ29ycmVjdCA/IHZhcmlhbnQubW9kZU51ZGdlIDogdmFyaWFudC5wcm9iTnVkZ2U7XG5cbiAgICBpZiAodGhpcy5zdGF0ZS5saXZlcyA8PSAwKSB7XG4gICAgICB0aGlzLnNjZW5lLnNldFJlc2h1ZmZsZUFjdGl2ZShmYWxzZSk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2dhbWVvdmVyJyk7XG4gICAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLnVpLnN5bmNTY3JlZW4oJ2dhbWVvdmVyJyk7XG4gICAgICB0aGlzLnVpLnN5bmNIdWQodGhpcy5zdGF0ZSwgdGMsIFRSQUlUX0NBU0VTLmxlbmd0aCwgdmFyaWFudCk7XG4gICAgICB0aGlzLnVpLnNob3dNb2RhbCh7XG4gICAgICAgIHN0YW1wOiAnQ2FzZSBGaWxlcyBFeGhhdXN0ZWQnLFxuICAgICAgICBib2R5OiBgJHtudWRnZU1zZ30gWW91ciBwYXJsb3IgYXJjaGl2ZSBoYXMgcnVuIG91dCBvZiBDYXNlIEZpbGVzIFx1MjAxNCBvcGVuIGEgZnJlc2ggbGVkZ2VyIHRvIGNvbnRpbnVlIHlvdXIgaW5xdWlyeS5gLFxuICAgICAgICBzdGF0czogW2BDYXNlcyBTb2x2ZWQ6ICR7dGhpcy5zdGF0ZS5jYXNlc1NvbHZlZH0gLyAke1RSQUlUX0NBU0VTLmxlbmd0aH1gLCBgU2NvcmU6ICR7dGhpcy5zdGF0ZS5zY29yZX1gXSxcbiAgICAgICAgYnV0dG9uTGFiZWw6ICdSZXRyeSBBcmNoaXZlJyxcbiAgICAgIH0pO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIC8vIE11dGF0ZSB0byB0aGUgbmV4dCB2YWxpZCB2YXJpYW50IG9mIHRoaXMgdHJhaXQgY2FzZSAmIHJlc2h1ZmZsZSBjbHVlc1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnbnVkZ2UnKTtcbiAgICB0aGlzLnNjZW5lLnBsYXlNdXRhdGlvblB1bHNlKCk7XG4gICAgdGhpcy5zdGF0ZS52YXJpYW50SW5kZXggPSAodGhpcy5zdGF0ZS52YXJpYW50SW5kZXggKyAxKSAlIHRjLnZhcmlhbnRzLmxlbmd0aDtcbiAgICB0aGlzLmxvYWRDdXJyZW50Q2FzZSh0cnVlKTtcbiAgICB0aGlzLnVpLnNob3dOdWRnZShudWRnZU1zZyk7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVNb2RhbE5leHQoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3NvbHZlZCcpIHtcbiAgICAgIHRoaXMuc3RhdGUuY2FzZUluZGV4ICs9IDE7XG4gICAgICB0aGlzLnN0YXRlLnZhcmlhbnRJbmRleCA9IDA7XG4gICAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMudWkuc3luY1NjcmVlbigncGxheWluZycpO1xuICAgICAgdGhpcy5zeW5jQm9hcmRJbnNldHMoKTtcbiAgICAgIHRoaXMubG9hZEN1cnJlbnRDYXNlKHRydWUpO1xuICAgICAgdGhpcy5zY2VuZS5zZXRSZXNodWZmbGVBY3RpdmUodHJ1ZSwgdHJ1ZSk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2luc3BlY3QnKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc3RhdGUuc2NyZWVuID09PSAnZ2FtZW92ZXInIHx8IHRoaXMuc3RhdGUuc2NyZWVuID09PSAndmljdG9yeScpIHtcbiAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVNdXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUubXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICB0aGlzLnVpLnN5bmNIdWQodGhpcy5zdGF0ZSwgdGhpcy5nZXRDdXJyZW50Q2FzZSgpLCBUUkFJVF9DQVNFUy5sZW5ndGgsIHRoaXMuZ2V0Q3VycmVudFZhcmlhbnQoKSk7XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHRoaXMuc3RhdGUsXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLnNjZW5lLnNldFJlc2h1ZmZsZUFjdGl2ZShmYWxzZSk7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgdGhpcy5zY2VuZS5zZXRSZXNodWZmbGVBY3RpdmUodHJ1ZSk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWU6ICgpID0+IHRoaXMuc3RhcnRHYW1lKCksXG4gICAgICBzZWxlY3ROb2RlOiAobm9kZUlkOiBzdHJpbmcpID0+IHRoaXMuc2VsZWN0Tm9kZShub2RlSWQpLFxuICAgICAgc3VibWl0RGVkdWN0aW9uOiAobW9kZTogVHJhbnNtaXNzaW9uTW9kZSwgcHJvYjogbnVtYmVyKSA9PiB7XG4gICAgICAgIHRoaXMuc3RhdGUuc2VsZWN0ZWRNb2RlID0gbW9kZTtcbiAgICAgICAgdGhpcy5zdGF0ZS5zZWxlY3RlZFByb2JhYmlsaXR5ID0gcHJvYjtcbiAgICAgICAgcmV0dXJuIHRoaXMuZXZhbHVhdGVEZWR1Y3Rpb24obW9kZSwgcHJvYik7XG4gICAgICB9LFxuICAgICAgdHJpZ2dlclJlc2h1ZmZsZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnNjZW5lLnBlcmZvcm1DbHVlUmVzaHVmZmxlKCk7XG4gICAgICAgIHRoaXMucmVmcmVzaEluc3BlY3RvcigpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG5cbmNvbnN0IGFwcCA9IG5ldyBQZWRpZ3JlZU1hbm9yQXBwKCk7XG5hcHAuYm9vdCgpO1xuIiwgImltcG9ydCB7IEhvd2wsIEhvd2xlciB9IGZyb20gJ2hvd2xlcic7XG5cbmV4cG9ydCB0eXBlIFNmeE5hbWUgPSAncGluJyB8ICdpbnNwZWN0JyB8ICdudWRnZScgfCAncmVzaHVmZmxlJyB8ICdzb2x2ZWQnIHwgJ2dhbWVvdmVyJztcblxuZXhwb3J0IGNsYXNzIEF1ZGlvTWFuYWdlciB7XG4gIHByaXZhdGUgYmdtOiBIb3dsIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2Z4OiBSZWNvcmQ8U2Z4TmFtZSwgSG93bD4gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnVubG9ja2VkKSB7XG4gICAgICBpZiAodGhpcy5iZ20gJiYgIXRoaXMuYmdtLnBsYXlpbmcoKSAmJiAhdGhpcy5tdXRlZCkge1xuICAgICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgdGhpcy5iZ20gPSBuZXcgSG93bCh7XG4gICAgICBzcmM6IFsnYXNzZXRzL2F1ZGlvL21hbm9yX3RoZW1lLm1wMyddLFxuICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgIHZvbHVtZTogMC4zMixcbiAgICAgIGh0bWw1OiBmYWxzZSxcbiAgICB9KTtcblxuICAgIHRoaXMuc2Z4ID0ge1xuICAgICAgcGluOiBuZXcgSG93bCh7IHNyYzogWydhc3NldHMvYXVkaW8vc2Z4X3Bpbi53YXYnXSwgdm9sdW1lOiAwLjU4IH0pLFxuICAgICAgaW5zcGVjdDogbmV3IEhvd2woeyBzcmM6IFsnYXNzZXRzL2F1ZGlvL3NmeF9pbnNwZWN0LndhdiddLCB2b2x1bWU6IDAuNDUgfSksXG4gICAgICBudWRnZTogbmV3IEhvd2woeyBzcmM6IFsnYXNzZXRzL2F1ZGlvL3NmeF9udWRnZS53YXYnXSwgdm9sdW1lOiAwLjU1IH0pLFxuICAgICAgcmVzaHVmZmxlOiBuZXcgSG93bCh7IHNyYzogWydhc3NldHMvYXVkaW8vc2Z4X3Jlc2h1ZmZsZS53YXYnXSwgdm9sdW1lOiAwLjUyIH0pLFxuICAgICAgc29sdmVkOiBuZXcgSG93bCh7IHNyYzogWydhc3NldHMvYXVkaW8vc2Z4X3NvbHZlZC53YXYnXSwgdm9sdW1lOiAwLjY1IH0pLFxuICAgICAgZ2FtZW92ZXI6IG5ldyBIb3dsKHsgc3JjOiBbJ2Fzc2V0cy9hdWRpby9zZnhfZ2FtZW92ZXIud2F2J10sIHZvbHVtZTogMC41NSB9KSxcbiAgICB9O1xuXG4gICAgSG93bGVyLm11dGUodGhpcy5tdXRlZCk7XG4gICAgaWYgKCF0aGlzLm11dGVkKSB7XG4gICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlTZngobmFtZTogU2Z4TmFtZSk6IHZvaWQge1xuICAgIGlmICghdGhpcy51bmxvY2tlZCB8fCB0aGlzLm11dGVkIHx8ICF0aGlzLnNmeCkgcmV0dXJuO1xuICAgIGNvbnN0IHNvdW5kID0gdGhpcy5zZnhbbmFtZV07XG4gICAgaWYgKHNvdW5kKSB7XG4gICAgICBzb3VuZC5wbGF5KCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tdXRlZCA9ICF0aGlzLm11dGVkO1xuICAgIEhvd2xlci5tdXRlKHRoaXMubXV0ZWQpO1xuICAgIGlmICghdGhpcy5tdXRlZCAmJiB0aGlzLnVubG9ja2VkICYmIHRoaXMuYmdtICYmICF0aGlzLmJnbS5wbGF5aW5nKCkpIHtcbiAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxufVxuIiwgImltcG9ydCB7IFRyYWl0Q2FzZSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFRSQUlUX0NBU0VTOiBUcmFpdENhc2VbXSA9IFtcbiAge1xuICAgIGlkOiAnY29sb3JibGluZG5lc3MnLFxuICAgIHJvbWFuOiAnSScsXG4gICAgdGl0bGU6ICdSZWQtR3JlZW4gQ29sb3JibGluZG5lc3MnLFxuICAgIHRyYWl0TmFtZTogJ0NvbG9yYmxpbmRuZXNzJyxcbiAgICBtb2RlOiAneF9saW5rZWRfcmVjZXNzaXZlJyxcbiAgICBhbGxlbGVEb21pbmFudDogJ1heQycsXG4gICAgYWxsZWxlUmVjZXNzaXZlOiAnWF5jJyxcbiAgICBpc1hMaW5rZWQ6IHRydWUsXG4gICAgdmFyaWFudHM6IFtcbiAgICAgIHtcbiAgICAgICAgdmFyaWFudElkOiAnY2JfYScsXG4gICAgICAgIHRhcmdldE5vZGVJZDogJ0lWLTInLFxuICAgICAgICB0YXJnZXRRdWVzdGlvbjogJ1Byb2JhYmlsaXR5IHVuYWZmZWN0ZWQgZGF1Z2h0ZXIgSVYtMiBpcyBhIGNhcnJpZXI/JyxcbiAgICAgICAgY29ycmVjdFByb2JhYmlsaXR5OiA1MCxcbiAgICAgICAgbW9kZU51ZGdlOlxuICAgICAgICAgICdOb3RpY2UgaG93IHVuYWZmZWN0ZWQgcGFyZW50cyBoYXZlIGFmZmVjdGVkIHNvbnMgaW4gZXZlcnkgYnJhbmNoLCB3aGlsZSBkYXVnaHRlcnMgcmVtYWluIHVuYWZmZWN0ZWQgXHUyMDE0IGEgaGFsbG1hcmsgb2YgWC1saW5rZWQgcmVjZXNzaXZlIGluaGVyaXRhbmNlIHZpYSBjYXJyaWVyIG1vdGhlcnMuJyxcbiAgICAgICAgcHJvYk51ZGdlOlxuICAgICAgICAgICdUcmFjZSBJSUktMjogc2hlIGlzIHVuYWZmZWN0ZWQgYnV0IGhhcyBhZmZlY3RlZCBzb24gSVYtMSB3aXRoIHVuYWZmZWN0ZWQgZmF0aGVyIElJSS0zIChYXkMgWSkuIFNvIElJSS0yIG11c3QgYmUgWF5DIFheYywgZ2l2aW5nIGRhdWdodGVyIElWLTIgYSA1MCUgY2hhbmNlIHRvIGluaGVyaXQgWF5jLicsXG4gICAgICAgIHNvbHZlZFN1bW1hcnk6XG4gICAgICAgICAgJ1gtTGlua2VkIFJlY2Vzc2l2ZSEgQmVjYXVzZSBhZmZlY3RlZCBzb24gSVYtMSBpbmhlcml0ZWQgWF5jIGZyb20gdW5hZmZlY3RlZCBtb3RoZXIgSUlJLTIgKFheQyBYXmMpLCBoZXIgdW5hZmZlY3RlZCBkYXVnaHRlciBJVi0yIGhhcyBhIDUwJSBjaGFuY2Ugb2YgYmVpbmcgYSBjYXJyaWVyIChYXkMgWF5jKS4nLFxuICAgICAgICBub2RlczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSS0xJywgbmFtZTogJ0xvcmQgQXJ0aHVyJywgZ2VuZXJhdGlvbjogMSwgeE5vcm06IDAuMzYsIHNleDogJ21hbGUnLCBhZmZlY3RlZDogZmFsc2UsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ1heQyBZJywgcG9ydHJhaXRGcmFtZTogNCwgbm90ZTogJ1BhdHJpYXJjaCB3aXRoIG5vcm1hbCBjb2xvciB2aXNpb24uJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJLTInLCBuYW1lOiAnTGFkeSBCZWF0cmljZScsIGdlbmVyYXRpb246IDEsIHhOb3JtOiAwLjY0LCBzZXg6ICdmZW1hbGUnLCBhZmZlY3RlZDogZmFsc2UsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ1heQyBYXmMnLCBwb3J0cmFpdEZyYW1lOiAwLCBjYW5CZVZlaWxlZDogdHJ1ZSwgc3RhcnRzVmVpbGVkOiB0cnVlLFxuICAgICAgICAgICAgbm90ZTogJ01hdHJpYXJjaDsgdW5hZmZlY3RlZCwgeWV0IGhlciBzb24gSUktMSBzaG93cyB0aGUgdHJhaXQuJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJSS0xJywgbmFtZTogJ0NoYXJsZXMnLCBnZW5lcmF0aW9uOiAyLCB4Tm9ybTogMC4xNiwgc2V4OiAnbWFsZScsIGFmZmVjdGVkOiB0cnVlLFxuICAgICAgICAgICAgZ2Vub3R5cGU6ICdYXmMgWScsIHBvcnRyYWl0RnJhbWU6IDUsIHBhcmVudHM6IFsnSS0xJywgJ0ktMiddLFxuICAgICAgICAgICAgbm90ZTogJ0VsZGVzdCBzb247IGFmZmVjdGVkIGJ5IHJlZC1ncmVlbiBjb2xvcmJsaW5kbmVzcy4nXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0lJLTInLCBuYW1lOiAnRWxlYW5vcicsIGdlbmVyYXRpb246IDIsIHhOb3JtOiAwLjQyLCBzZXg6ICdmZW1hbGUnLCBhZmZlY3RlZDogZmFsc2UsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ1heQyBYXmMnLCBwb3J0cmFpdEZyYW1lOiAxLCBwYXJlbnRzOiBbJ0ktMScsICdJLTInXSxcbiAgICAgICAgICAgIG5vdGU6ICdVbmFmZmVjdGVkIGRhdWdodGVyIHdobyBwYXNzZWQgdGhlIHRyYWl0IG9ud2FyZC4nXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0lJLTMnLCBuYW1lOiAnRWR3YXJkJywgZ2VuZXJhdGlvbjogMiwgeE5vcm06IDAuNjQsIHNleDogJ21hbGUnLCBhZmZlY3RlZDogZmFsc2UsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ1heQyBZJywgcG9ydHJhaXRGcmFtZTogNixcbiAgICAgICAgICAgIG5vdGU6ICdNYXJyaWVkIGludG8gdGhlIG1hbm9yOyBub3JtYWwgdmlzaW9uLidcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSUktNCcsIG5hbWU6ICdIZW5yeScsIGdlbmVyYXRpb246IDIsIHhOb3JtOiAwLjg2LCBzZXg6ICdtYWxlJywgYWZmZWN0ZWQ6IGZhbHNlLFxuICAgICAgICAgICAgZ2Vub3R5cGU6ICdYXkMgWScsIHBvcnRyYWl0RnJhbWU6IDcsIHBhcmVudHM6IFsnSS0xJywgJ0ktMiddLCBjYW5CZVZlaWxlZDogdHJ1ZSxcbiAgICAgICAgICAgIG5vdGU6ICdZb3VuZ2VzdCBzb24gb2YgR2VuIEk7IG5vcm1hbCBjb2xvciB2aXNpb24uJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJSUktMScsIG5hbWU6ICdHZW9yZ2UnLCBnZW5lcmF0aW9uOiAzLCB4Tm9ybTogMC4xOCwgc2V4OiAnbWFsZScsIGFmZmVjdGVkOiB0cnVlLFxuICAgICAgICAgICAgZ2Vub3R5cGU6ICdYXmMgWScsIHBvcnRyYWl0RnJhbWU6IDcsIHBhcmVudHM6IFsnSUktMicsICdJSS0zJ10sXG4gICAgICAgICAgICBub3RlOiAnQWZmZWN0ZWQgc29uIG9mIHVuYWZmZWN0ZWQgcGFyZW50cyBJSS0yIGFuZCBJSS0zLidcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSUlJLTInLCBuYW1lOiAnQ2xhcmEnLCBnZW5lcmF0aW9uOiAzLCB4Tm9ybTogMC40NCwgc2V4OiAnZmVtYWxlJywgYWZmZWN0ZWQ6IGZhbHNlLFxuICAgICAgICAgICAgZ2Vub3R5cGU6ICdYXkMgWF5jJywgcG9ydHJhaXRGcmFtZTogMiwgcGFyZW50czogWydJSS0yJywgJ0lJLTMnXSxcbiAgICAgICAgICAgIG5vdGU6ICdVbmFmZmVjdGVkIG1vdGhlciBvZiBHZW4gSVYgY2hpbGRyZW4uJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJSUktMycsIG5hbWU6ICdPbGl2ZXInLCBnZW5lcmF0aW9uOiAzLCB4Tm9ybTogMC42Niwgc2V4OiAnbWFsZScsIGFmZmVjdGVkOiBmYWxzZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnWF5DIFknLCBwb3J0cmFpdEZyYW1lOiA1LFxuICAgICAgICAgICAgbm90ZTogJ1VuYWZmZWN0ZWQgZmF0aGVyIG9mIEdlbiBJVi4nXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0lJSS00JywgbmFtZTogJ0FsaWNlJywgZ2VuZXJhdGlvbjogMywgeE5vcm06IDAuODYsIHNleDogJ2ZlbWFsZScsIGFmZmVjdGVkOiBmYWxzZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnWF5DIFheQycsIGFjY2VwdGFibGVHZW5vdHlwZXM6IFsnWF5DIFheQycsICdYXkMgWF5jJ10sIHBvcnRyYWl0RnJhbWU6IDMsXG4gICAgICAgICAgICBwYXJlbnRzOiBbJ0lJLTInLCAnSUktMyddLCBjYW5CZVZlaWxlZDogdHJ1ZSwgc3RhcnRzVmVpbGVkOiB0cnVlLFxuICAgICAgICAgICAgbm90ZTogJ1VuYWZmZWN0ZWQgc2lzdGVyIG9mIENsYXJhLidcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSVYtMScsIG5hbWU6ICdUaG9tYXMnLCBnZW5lcmF0aW9uOiA0LCB4Tm9ybTogMC40Miwgc2V4OiAnbWFsZScsIGFmZmVjdGVkOiB0cnVlLFxuICAgICAgICAgICAgZ2Vub3R5cGU6ICdYXmMgWScsIHBvcnRyYWl0RnJhbWU6IDcsIHBhcmVudHM6IFsnSUlJLTInLCAnSUlJLTMnXSxcbiAgICAgICAgICAgIG5vdGU6ICdZb3VuZyBoZWlyOyBhZmZlY3RlZCBieSBjb2xvcmJsaW5kbmVzcy4nXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0lWLTInLCBuYW1lOiAnVmlvbGV0JywgZ2VuZXJhdGlvbjogNCwgeE5vcm06IDAuNjgsIHNleDogJ2ZlbWFsZScsIGFmZmVjdGVkOiBmYWxzZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnWF5DIFheYycsIGFjY2VwdGFibGVHZW5vdHlwZXM6IFsnWF5DIFheQycsICdYXkMgWF5jJ10sIHBvcnRyYWl0RnJhbWU6IDMsXG4gICAgICAgICAgICBwYXJlbnRzOiBbJ0lJSS0yJywgJ0lJSS0zJ10sIGlzVGFyZ2V0OiB0cnVlLFxuICAgICAgICAgICAgbm90ZTogJ1RhcmdldCBpbmRpdmlkdWFsOiB1bmFmZmVjdGVkIGRhdWdodGVyIG9mIElJSS0yIGFuZCBJSUktMy4nXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgbWFycmlhZ2VzOiBbXG4gICAgICAgICAgeyBwYXJ0bmVyQTogJ0ktMScsIHBhcnRuZXJCOiAnSS0yJywgY2hpbGRyZW46IFsnSUktMScsICdJSS0yJywgJ0lJLTQnXSB9LFxuICAgICAgICAgIHsgcGFydG5lckE6ICdJSS0yJywgcGFydG5lckI6ICdJSS0zJywgY2hpbGRyZW46IFsnSUlJLTEnLCAnSUlJLTInLCAnSUlJLTQnXSB9LFxuICAgICAgICAgIHsgcGFydG5lckE6ICdJSUktMicsIHBhcnRuZXJCOiAnSUlJLTMnLCBjaGlsZHJlbjogWydJVi0xJywgJ0lWLTInXSB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdmFyaWFudElkOiAnY2JfYicsXG4gICAgICAgIHRhcmdldE5vZGVJZDogJ0lWLTInLFxuICAgICAgICB0YXJnZXRRdWVzdGlvbjogJ1Byb2JhYmlsaXR5IHVuYWZmZWN0ZWQgZGF1Z2h0ZXIgSVYtMiBpcyBhIGNhcnJpZXI/JyxcbiAgICAgICAgY29ycmVjdFByb2JhYmlsaXR5OiAxMDAsXG4gICAgICAgIG1vZGVOdWRnZTpcbiAgICAgICAgICAnQWZmZWN0ZWQgbWFsZXMgbmV2ZXIgcGFzcyB0aGUgdHJhaXQgdG8gdGhlaXIgc29ucywgeWV0IHRoZWlyIHVuYWZmZWN0ZWQgZGF1Z2h0ZXJzIHBhc3MgaXQgdG8gZ3JhbmRzb25zIFx1MjAxNCBjbGFzc2ljIFgtbGlua2VkIHJlY2Vzc2l2ZSBpbmhlcml0YW5jZSEnLFxuICAgICAgICBwcm9iTnVkZ2U6XG4gICAgICAgICAgJ0luc3BlY3QgZmF0aGVyIElJSS0zOiBoZSBpcyBhbiBhZmZlY3RlZCBtYWxlIChYXmMgWSkuIEV2ZXJ5IGRhdWdodGVyIHJlY2VpdmVzIGhlciBmYXRoZXJcdTIwMTlzIHNpbmdsZSBYIGNocm9tb3NvbWUsIHNvIElWLTIgbXVzdCBpbmhlcml0IFheYyAoMTAwJSBjYXJyaWVyKS4nLFxuICAgICAgICBzb2x2ZWRTdW1tYXJ5OlxuICAgICAgICAgICdYLUxpbmtlZCBSZWNlc3NpdmUhIEFuIGFmZmVjdGVkIGZhdGhlciAoSUlJLTMsIFheYyBZKSBwYXNzZXMgaGlzIFheYyBjaHJvbW9zb21lIHRvIDEwMCUgb2YgaGlzIGRhdWdodGVycywgbWFraW5nIHVuYWZmZWN0ZWQgZGF1Z2h0ZXIgSVYtMiBhbiBvYmxpZ2F0ZSBjYXJyaWVyIChYXkMgWF5jKS4nLFxuICAgICAgICBub2RlczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSS0xJywgbmFtZTogJ0xvcmQgQXJ0aHVyJywgZ2VuZXJhdGlvbjogMSwgeE5vcm06IDAuMzYsIHNleDogJ21hbGUnLCBhZmZlY3RlZDogdHJ1ZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnWF5jIFknLCBwb3J0cmFpdEZyYW1lOiA0LCBub3RlOiAnQWZmZWN0ZWQgcGF0cmlhcmNoIHdpdGggY29sb3JibGluZG5lc3MuJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJLTInLCBuYW1lOiAnTGFkeSBCZWF0cmljZScsIGdlbmVyYXRpb246IDEsIHhOb3JtOiAwLjY0LCBzZXg6ICdmZW1hbGUnLCBhZmZlY3RlZDogZmFsc2UsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ1heQyBYXkMnLCBwb3J0cmFpdEZyYW1lOiAwLCBjYW5CZVZlaWxlZDogdHJ1ZSxcbiAgICAgICAgICAgIG5vdGU6ICdVbmFmZmVjdGVkIG1hdHJpYXJjaCBmcm9tIG91dHNpZGUgdGhlIG1hbm9yLidcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSUktMScsIG5hbWU6ICdIZW5yeScsIGdlbmVyYXRpb246IDIsIHhOb3JtOiAwLjE4LCBzZXg6ICdtYWxlJywgYWZmZWN0ZWQ6IGZhbHNlLFxuICAgICAgICAgICAgZ2Vub3R5cGU6ICdYXkMgWScsIHBvcnRyYWl0RnJhbWU6IDYsIHBhcmVudHM6IFsnSS0xJywgJ0ktMiddLCBjYW5CZVZlaWxlZDogdHJ1ZSwgc3RhcnRzVmVpbGVkOiB0cnVlLFxuICAgICAgICAgICAgbm90ZTogJ1NvbiBvZiBhZmZlY3RlZCBmYXRoZXIgSS0xOyB1bmFmZmVjdGVkIGJlY2F1c2UgaGUgaW5oZXJpdGVkIFkuJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJSS0yJywgbmFtZTogJ0VsZWFub3InLCBnZW5lcmF0aW9uOiAyLCB4Tm9ybTogMC40NCwgc2V4OiAnZmVtYWxlJywgYWZmZWN0ZWQ6IGZhbHNlLFxuICAgICAgICAgICAgZ2Vub3R5cGU6ICdYXkMgWF5jJywgcG9ydHJhaXRGcmFtZTogMSwgcGFyZW50czogWydJLTEnLCAnSS0yJ10sXG4gICAgICAgICAgICBub3RlOiAnVW5hZmZlY3RlZCBkYXVnaHRlciBvZiBhZmZlY3RlZCBmYXRoZXIgSS0xLidcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSUktMycsIG5hbWU6ICdFZHdhcmQnLCBnZW5lcmF0aW9uOiAyLCB4Tm9ybTogMC42OCwgc2V4OiAnbWFsZScsIGFmZmVjdGVkOiBmYWxzZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnWF5DIFknLCBwb3J0cmFpdEZyYW1lOiA1LFxuICAgICAgICAgICAgbm90ZTogJ1VuYWZmZWN0ZWQgaHVzYmFuZCBvZiBFbGVhbm9yLidcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSUlJLTEnLCBuYW1lOiAnR2VvcmdlJywgZ2VuZXJhdGlvbjogMywgeE5vcm06IDAuMTgsIHNleDogJ21hbGUnLCBhZmZlY3RlZDogdHJ1ZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnWF5jIFknLCBwb3J0cmFpdEZyYW1lOiA3LCBwYXJlbnRzOiBbJ0lJLTInLCAnSUktMyddLFxuICAgICAgICAgICAgbm90ZTogJ0FmZmVjdGVkIGdyYW5kc29uIHZpYSBoaXMgY2FycmllciBtb3RoZXIgSUktMi4nXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0lJSS0yJywgbmFtZTogJ0NsYXJhJywgZ2VuZXJhdGlvbjogMywgeE5vcm06IDAuNDQsIHNleDogJ2ZlbWFsZScsIGFmZmVjdGVkOiBmYWxzZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnWF5DIFheQycsIGFjY2VwdGFibGVHZW5vdHlwZXM6IFsnWF5DIFheQycsICdYXkMgWF5jJ10sIHBvcnRyYWl0RnJhbWU6IDIsXG4gICAgICAgICAgICBwYXJlbnRzOiBbJ0lJLTInLCAnSUktMyddLCBjYW5CZVZlaWxlZDogdHJ1ZSwgc3RhcnRzVmVpbGVkOiB0cnVlLFxuICAgICAgICAgICAgbm90ZTogJ1VuYWZmZWN0ZWQgZGF1Z2h0ZXIgb2YgSUktMiBhbmQgSUktMy4nXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0lJSS0zJywgbmFtZTogJ0ZyZWRlcmljaycsIGdlbmVyYXRpb246IDMsIHhOb3JtOiAwLjY4LCBzZXg6ICdtYWxlJywgYWZmZWN0ZWQ6IHRydWUsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ1heYyBZJywgcG9ydHJhaXRGcmFtZTogNSxcbiAgICAgICAgICAgIG5vdGU6ICdBZmZlY3RlZCBodXNiYW5kIHdobyBtYXJyaWVkIENsYXJhLidcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSUlJLTQnLCBuYW1lOiAnV2FsdGVyJywgZ2VuZXJhdGlvbjogMywgeE5vcm06IDAuODYsIHNleDogJ21hbGUnLCBhZmZlY3RlZDogZmFsc2UsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ1heQyBZJywgcG9ydHJhaXRGcmFtZTogNiwgcGFyZW50czogWydJSS0yJywgJ0lJLTMnXSwgY2FuQmVWZWlsZWQ6IHRydWUsXG4gICAgICAgICAgICBub3RlOiAnVW5hZmZlY3RlZCBicm90aGVyIG9mIENsYXJhLidcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSVYtMScsIG5hbWU6ICdUaG9tYXMnLCBnZW5lcmF0aW9uOiA0LCB4Tm9ybTogMC40NCwgc2V4OiAnbWFsZScsIGFmZmVjdGVkOiBmYWxzZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnWF5DIFknLCBwb3J0cmFpdEZyYW1lOiA3LCBwYXJlbnRzOiBbJ0lJSS0yJywgJ0lJSS0zJ10sXG4gICAgICAgICAgICBub3RlOiAnVW5hZmZlY3RlZCBzb24gb2YgYWZmZWN0ZWQgZmF0aGVyIElJSS0zLidcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSVYtMicsIG5hbWU6ICdWaW9sZXQnLCBnZW5lcmF0aW9uOiA0LCB4Tm9ybTogMC42OCwgc2V4OiAnZmVtYWxlJywgYWZmZWN0ZWQ6IGZhbHNlLFxuICAgICAgICAgICAgZ2Vub3R5cGU6ICdYXkMgWF5jJywgcG9ydHJhaXRGcmFtZTogMywgcGFyZW50czogWydJSUktMicsICdJSUktMyddLCBpc1RhcmdldDogdHJ1ZSxcbiAgICAgICAgICAgIG5vdGU6ICdUYXJnZXQgaW5kaXZpZHVhbDogdW5hZmZlY3RlZCBkYXVnaHRlciBvZiBhZmZlY3RlZCBmYXRoZXIgSUlJLTMuJ1xuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIG1hcnJpYWdlczogW1xuICAgICAgICAgIHsgcGFydG5lckE6ICdJLTEnLCBwYXJ0bmVyQjogJ0ktMicsIGNoaWxkcmVuOiBbJ0lJLTEnLCAnSUktMiddIH0sXG4gICAgICAgICAgeyBwYXJ0bmVyQTogJ0lJLTInLCBwYXJ0bmVyQjogJ0lJLTMnLCBjaGlsZHJlbjogWydJSUktMScsICdJSUktMicsICdJSUktNCddIH0sXG4gICAgICAgICAgeyBwYXJ0bmVyQTogJ0lJSS0yJywgcGFydG5lckI6ICdJSUktMycsIGNoaWxkcmVuOiBbJ0lWLTEnLCAnSVYtMiddIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5cbiAge1xuICAgIGlkOiAndG9uZ3VlX3JvbGxpbmcnLFxuICAgIHJvbWFuOiAnSUknLFxuICAgIHRpdGxlOiAnVG9uZ3VlLVJvbGxpbmcnLFxuICAgIHRyYWl0TmFtZTogJ1Rvbmd1ZS1Sb2xsaW5nJyxcbiAgICBtb2RlOiAnYXV0b3NvbWFsX2RvbWluYW50JyxcbiAgICBhbGxlbGVEb21pbmFudDogJ1InLFxuICAgIGFsbGVsZVJlY2Vzc2l2ZTogJ3InLFxuICAgIGlzWExpbmtlZDogZmFsc2UsXG4gICAgdmFyaWFudHM6IFtcbiAgICAgIHtcbiAgICAgICAgdmFyaWFudElkOiAndHJfYScsXG4gICAgICAgIHRhcmdldE5vZGVJZDogJ0lWLTInLFxuICAgICAgICB0YXJnZXRRdWVzdGlvbjogJ1Byb2JhYmlsaXR5IHZlaWxlZCBjaGlsZCBJVi0yIGluaGVyaXRzIFRvbmd1ZS1Sb2xsaW5nPycsXG4gICAgICAgIGNvcnJlY3RQcm9iYWJpbGl0eTogNTAsXG4gICAgICAgIG1vZGVOdWRnZTpcbiAgICAgICAgICAnTG9vayBhdCBHZW4gSUk6IHR3byBhZmZlY3RlZCBwYXJlbnRzIChJSS0yIGFuZCBJSS0zKSBoYXZlIGFuIHVuYWZmZWN0ZWQgc29uIChJSUktMSkuIFR3byBhZmZlY3RlZCBwYXJlbnRzIHByb2R1Y2luZyBhbiB1bmFmZmVjdGVkIGNoaWxkIHByb3ZlcyBhIERvbWluYW50IHRyYWl0LCBhbmQgZXF1YWwgc2V4IHJhdGlvcyBwb2ludCB0byBBdXRvc29tYWwgRG9taW5hbnQuJyxcbiAgICAgICAgcHJvYk51ZGdlOlxuICAgICAgICAgICdNb3RoZXIgSUlJLTIgaXMgYWZmZWN0ZWQgYW5kIGhhcyBhbiB1bmFmZmVjdGVkIGNoaWxkIElWLTEgKHJyKSwgc28gSUlJLTIgbXVzdCBiZSBoZXRlcm96eWdvdXMgKFJyKS4gQ3Jvc3NlZCB3aXRoIHVuYWZmZWN0ZWQgZmF0aGVyIElJSS0zIChyciksIGVhY2ggY2hpbGQgaGFzIGEgNTAlIGNoYW5jZSB0byBpbmhlcml0IFIuJyxcbiAgICAgICAgc29sdmVkU3VtbWFyeTpcbiAgICAgICAgICAnQXV0b3NvbWFsIERvbWluYW50ISBUd28gYWZmZWN0ZWQgcGFyZW50cyAoSUktMiBcdTAwRDcgSUktMykgaGFkIHVuYWZmZWN0ZWQgY2hpbGQgSUlJLTEgKHJyKSwgcHJvdmluZyBkb21pbmFuY2UuIEhldGVyb3p5Z291cyBJSUktMiAoUnIpIFx1MDBENyBJSUktMyAocnIpIGdpdmVzIElWLTIgYSA1MCUgY2hhbmNlIHRvIHJvbGwgdGhlaXIgdG9uZ3VlLicsXG4gICAgICAgIG5vZGVzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJLTEnLCBuYW1lOiAnRHVrZSBSZWdpbmFsZCcsIGdlbmVyYXRpb246IDEsIHhOb3JtOiAwLjM2LCBzZXg6ICdtYWxlJywgYWZmZWN0ZWQ6IHRydWUsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ1JyJywgcG9ydHJhaXRGcmFtZTogNCwgbm90ZTogJ0FmZmVjdGVkIHBhdHJpYXJjaCB3aG8gY2FuIHJvbGwgaGlzIHRvbmd1ZS4nXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0ktMicsIG5hbWU6ICdEdWNoZXNzIE1hcnRoYScsIGdlbmVyYXRpb246IDEsIHhOb3JtOiAwLjY0LCBzZXg6ICdmZW1hbGUnLCBhZmZlY3RlZDogZmFsc2UsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ3JyJywgcG9ydHJhaXRGcmFtZTogMCwgY2FuQmVWZWlsZWQ6IHRydWUsXG4gICAgICAgICAgICBub3RlOiAnVW5hZmZlY3RlZCBtYXRyaWFyY2ggKG5vbi1yb2xsZXIpLidcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSUktMScsIG5hbWU6ICdNYXJnYXJldCcsIGdlbmVyYXRpb246IDIsIHhOb3JtOiAwLjE2LCBzZXg6ICdmZW1hbGUnLCBhZmZlY3RlZDogZmFsc2UsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ3JyJywgcG9ydHJhaXRGcmFtZTogMiwgcGFyZW50czogWydJLTEnLCAnSS0yJ10sIGNhbkJlVmVpbGVkOiB0cnVlLCBzdGFydHNWZWlsZWQ6IHRydWUsXG4gICAgICAgICAgICBub3RlOiAnVW5hZmZlY3RlZCBkYXVnaHRlciBvZiBHZW4gSS4nXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0lJLTInLCBuYW1lOiAnQWxiZXJ0JywgZ2VuZXJhdGlvbjogMiwgeE5vcm06IDAuNDIsIHNleDogJ21hbGUnLCBhZmZlY3RlZDogdHJ1ZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnUnInLCBwb3J0cmFpdEZyYW1lOiA1LCBwYXJlbnRzOiBbJ0ktMScsICdJLTInXSxcbiAgICAgICAgICAgIG5vdGU6ICdBZmZlY3RlZCBzb24gd2hvIGluaGVyaXRlZCB0aGUgdHJhaXQgZnJvbSBJLTEuJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJSS0zJywgbmFtZTogJ0x5ZGlhJywgZ2VuZXJhdGlvbjogMiwgeE5vcm06IDAuNjQsIHNleDogJ2ZlbWFsZScsIGFmZmVjdGVkOiB0cnVlLFxuICAgICAgICAgICAgZ2Vub3R5cGU6ICdScicsIHBvcnRyYWl0RnJhbWU6IDEsXG4gICAgICAgICAgICBub3RlOiAnQWZmZWN0ZWQgd2lmZSBvZiBBbGJlcnQuJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJSS00JywgbmFtZTogJ0hlbGVuYScsIGdlbmVyYXRpb246IDIsIHhOb3JtOiAwLjg2LCBzZXg6ICdmZW1hbGUnLCBhZmZlY3RlZDogdHJ1ZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnUnInLCBwb3J0cmFpdEZyYW1lOiAzLCBwYXJlbnRzOiBbJ0ktMScsICdJLTInXSwgY2FuQmVWZWlsZWQ6IHRydWUsXG4gICAgICAgICAgICBub3RlOiAnQWZmZWN0ZWQgZGF1Z2h0ZXIgb2YgR2VuIEkuJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJSUktMScsIG5hbWU6ICdFZG11bmQnLCBnZW5lcmF0aW9uOiAzLCB4Tm9ybTogMC4xOCwgc2V4OiAnbWFsZScsIGFmZmVjdGVkOiBmYWxzZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAncnInLCBwb3J0cmFpdEZyYW1lOiA2LCBwYXJlbnRzOiBbJ0lJLTInLCAnSUktMyddLFxuICAgICAgICAgICAgbm90ZTogJ0tleSBjbHVlOiB1bmFmZmVjdGVkIHNvbiBib3JuIHRvIHR3byBhZmZlY3RlZCBwYXJlbnRzISdcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSUlJLTInLCBuYW1lOiAnQmVhdHJpeCcsIGdlbmVyYXRpb246IDMsIHhOb3JtOiAwLjQ0LCBzZXg6ICdmZW1hbGUnLCBhZmZlY3RlZDogdHJ1ZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnUnInLCBwb3J0cmFpdEZyYW1lOiAxLCBwYXJlbnRzOiBbJ0lJLTInLCAnSUktMyddLFxuICAgICAgICAgICAgbm90ZTogJ0FmZmVjdGVkIG1vdGhlciBvZiBHZW4gSVYuJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJSUktMycsIG5hbWU6ICdKdWxpYW4nLCBnZW5lcmF0aW9uOiAzLCB4Tm9ybTogMC42Niwgc2V4OiAnbWFsZScsIGFmZmVjdGVkOiBmYWxzZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAncnInLCBwb3J0cmFpdEZyYW1lOiA3LFxuICAgICAgICAgICAgbm90ZTogJ1VuYWZmZWN0ZWQgaHVzYmFuZCBvZiBCZWF0cml4LidcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSUlJLTQnLCBuYW1lOiAnUGhpbGlwJywgZ2VuZXJhdGlvbjogMywgeE5vcm06IDAuODYsIHNleDogJ21hbGUnLCBhZmZlY3RlZDogdHJ1ZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnUnInLCBhY2NlcHRhYmxlR2Vub3R5cGVzOiBbJ1JSJywgJ1JyJ10sIHBvcnRyYWl0RnJhbWU6IDUsXG4gICAgICAgICAgICBwYXJlbnRzOiBbJ0lJLTInLCAnSUktMyddLCBjYW5CZVZlaWxlZDogdHJ1ZSwgc3RhcnRzVmVpbGVkOiB0cnVlLFxuICAgICAgICAgICAgbm90ZTogJ0FmZmVjdGVkIGJyb3RoZXIgb2YgQmVhdHJpeC4nXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0lWLTEnLCBuYW1lOiAnUm9zZScsIGdlbmVyYXRpb246IDQsIHhOb3JtOiAwLjQyLCBzZXg6ICdmZW1hbGUnLCBhZmZlY3RlZDogZmFsc2UsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ3JyJywgcG9ydHJhaXRGcmFtZTogMywgcGFyZW50czogWydJSUktMicsICdJSUktMyddLFxuICAgICAgICAgICAgbm90ZTogJ1VuYWZmZWN0ZWQgZGF1Z2h0ZXIsIHByb3ZpbmcgbW90aGVyIElJSS0yIGNhcnJpZXMgci4nXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0lWLTInLCBuYW1lOiAnU2ViYXN0aWFuJywgZ2VuZXJhdGlvbjogNCwgeE5vcm06IDAuNjgsIHNleDogJ21hbGUnLCBhZmZlY3RlZDogZmFsc2UsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ1JyJywgYWNjZXB0YWJsZUdlbm90eXBlczogWydScicsICdyciddLCBwb3J0cmFpdEZyYW1lOiA3LFxuICAgICAgICAgICAgcGFyZW50czogWydJSUktMicsICdJSUktMyddLCBpc1RhcmdldDogdHJ1ZSwgaGlkZVRhcmdldFBoZW5vdHlwZTogdHJ1ZSxcbiAgICAgICAgICAgIG5vdGU6ICdUYXJnZXQgaGVpciAodW50ZXN0ZWQpOiBwcmVkaWN0IGNoYW5jZSBvZiBpbmhlcml0aW5nIFRvbmd1ZS1Sb2xsaW5nLidcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgICBtYXJyaWFnZXM6IFtcbiAgICAgICAgICB7IHBhcnRuZXJBOiAnSS0xJywgcGFydG5lckI6ICdJLTInLCBjaGlsZHJlbjogWydJSS0xJywgJ0lJLTInLCAnSUktNCddIH0sXG4gICAgICAgICAgeyBwYXJ0bmVyQTogJ0lJLTInLCBwYXJ0bmVyQjogJ0lJLTMnLCBjaGlsZHJlbjogWydJSUktMScsICdJSUktMicsICdJSUktNCddIH0sXG4gICAgICAgICAgeyBwYXJ0bmVyQTogJ0lJSS0yJywgcGFydG5lckI6ICdJSUktMycsIGNoaWxkcmVuOiBbJ0lWLTEnLCAnSVYtMiddIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB2YXJpYW50SWQ6ICd0cl9iJyxcbiAgICAgICAgdGFyZ2V0Tm9kZUlkOiAnSVYtMicsXG4gICAgICAgIHRhcmdldFF1ZXN0aW9uOiAnUHJvYmFiaWxpdHkgdmVpbGVkIGNoaWxkIElWLTIgaXMgdW5hZmZlY3RlZCAocnIpPycsXG4gICAgICAgIGNvcnJlY3RQcm9iYWJpbGl0eTogMjUsXG4gICAgICAgIG1vZGVOdWRnZTpcbiAgICAgICAgICAnVGhlIHRyYWl0IGFwcGVhcnMgaW4gZXZlcnkgZ2VuZXJhdGlvbiBpbiBib3RoIHNleGVzLCBhbmQgdHdvIGFmZmVjdGVkIHBhcmVudHMgKEktMSBcdTAwRDcgSS0yIGFuZCBJSUktMSBcdTAwRDcgSUlJLTIpIGhhdmUgdW5hZmZlY3RlZCBjaGlsZHJlbiBcdTIwMTQgY2xhc3NpYyBBdXRvc29tYWwgRG9taW5hbnQhJyxcbiAgICAgICAgcHJvYk51ZGdlOlxuICAgICAgICAgICdCb3RoIGFmZmVjdGVkIHBhcmVudHMgSUlJLTEgYW5kIElJSS0yIGhhZCB1bmFmZmVjdGVkIGRhdWdodGVyIElWLTEgKHJyKSwgcHJvdmluZyBib3RoIHBhcmVudHMgYXJlIFJyLiBBIFB1bm5ldHQgc3F1YXJlIG9mIFJyIFx1MDBENyBSciB5aWVsZHMgYSAyNSUgY2hhbmNlIG9mIHJyLicsXG4gICAgICAgIHNvbHZlZFN1bW1hcnk6XG4gICAgICAgICAgJ0F1dG9zb21hbCBEb21pbmFudCEgQm90aCBJSUktMSBhbmQgSUlJLTIgbXVzdCBiZSBSciBiZWNhdXNlIHRoZXkgcHJvZHVjZWQgdW5hZmZlY3RlZCBkYXVnaHRlciBJVi0xIChyciksIGdpdmluZyBJVi0yIGEgMjUlIHByb2JhYmlsaXR5IG9mIGJlaW5nIHVuYWZmZWN0ZWQgKHJyKS4nLFxuICAgICAgICBub2RlczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSS0xJywgbmFtZTogJ0R1Y2hlc3MgTWFydGhhJywgZ2VuZXJhdGlvbjogMSwgeE5vcm06IDAuMzYsIHNleDogJ2ZlbWFsZScsIGFmZmVjdGVkOiB0cnVlLFxuICAgICAgICAgICAgZ2Vub3R5cGU6ICdScicsIHBvcnRyYWl0RnJhbWU6IDAsIG5vdGU6ICdBZmZlY3RlZCBtYXRyaWFyY2guJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJLTInLCBuYW1lOiAnRHVrZSBSZWdpbmFsZCcsIGdlbmVyYXRpb246IDEsIHhOb3JtOiAwLjY0LCBzZXg6ICdtYWxlJywgYWZmZWN0ZWQ6IHRydWUsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ1JyJywgcG9ydHJhaXRGcmFtZTogNCwgbm90ZTogJ0FmZmVjdGVkIHBhdHJpYXJjaC4nXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0lJLTEnLCBuYW1lOiAnRWRtdW5kJywgZ2VuZXJhdGlvbjogMiwgeE5vcm06IDAuMTYsIHNleDogJ21hbGUnLCBhZmZlY3RlZDogZmFsc2UsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ3JyJywgcG9ydHJhaXRGcmFtZTogNiwgcGFyZW50czogWydJLTEnLCAnSS0yJ10sXG4gICAgICAgICAgICBub3RlOiAnVW5hZmZlY3RlZCBzb24gb2YgdHdvIGFmZmVjdGVkIHBhcmVudHMuJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJSS0yJywgbmFtZTogJ0x5ZGlhJywgZ2VuZXJhdGlvbjogMiwgeE5vcm06IDAuNDIsIHNleDogJ2ZlbWFsZScsIGFmZmVjdGVkOiB0cnVlLFxuICAgICAgICAgICAgZ2Vub3R5cGU6ICdScicsIHBvcnRyYWl0RnJhbWU6IDEsIHBhcmVudHM6IFsnSS0xJywgJ0ktMiddLFxuICAgICAgICAgICAgbm90ZTogJ0FmZmVjdGVkIGRhdWdodGVyIG9mIEdlbiBJLidcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSUktMycsIG5hbWU6ICdBbGJlcnQnLCBnZW5lcmF0aW9uOiAyLCB4Tm9ybTogMC42NCwgc2V4OiAnbWFsZScsIGFmZmVjdGVkOiBmYWxzZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAncnInLCBwb3J0cmFpdEZyYW1lOiA1LCBjYW5CZVZlaWxlZDogdHJ1ZSxcbiAgICAgICAgICAgIG5vdGU6ICdVbmFmZmVjdGVkIGh1c2JhbmQgb2YgTHlkaWEuJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJSS00JywgbmFtZTogJ1BoaWxpcCcsIGdlbmVyYXRpb246IDIsIHhOb3JtOiAwLjg2LCBzZXg6ICdtYWxlJywgYWZmZWN0ZWQ6IHRydWUsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ1JyJywgYWNjZXB0YWJsZUdlbm90eXBlczogWydSUicsICdSciddLCBwb3J0cmFpdEZyYW1lOiA3LFxuICAgICAgICAgICAgcGFyZW50czogWydJLTEnLCAnSS0yJ10sIGNhbkJlVmVpbGVkOiB0cnVlLCBzdGFydHNWZWlsZWQ6IHRydWUsXG4gICAgICAgICAgICBub3RlOiAnQWZmZWN0ZWQgYnJvdGhlciBvZiBMeWRpYS4nXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0lJSS0xJywgbmFtZTogJ0p1bGlhbicsIGdlbmVyYXRpb246IDMsIHhOb3JtOiAwLjM2LCBzZXg6ICdtYWxlJywgYWZmZWN0ZWQ6IHRydWUsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ1JyJywgcG9ydHJhaXRGcmFtZTogNSwgcGFyZW50czogWydJSS0yJywgJ0lJLTMnXSxcbiAgICAgICAgICAgIG5vdGU6ICdBZmZlY3RlZCBzb24gb2YgTHlkaWEgYW5kIHVuYWZmZWN0ZWQgQWxiZXJ0LidcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSUlJLTInLCBuYW1lOiAnQmVhdHJpeCcsIGdlbmVyYXRpb246IDMsIHhOb3JtOiAwLjYyLCBzZXg6ICdmZW1hbGUnLCBhZmZlY3RlZDogdHJ1ZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnUnInLCBwb3J0cmFpdEZyYW1lOiAyLFxuICAgICAgICAgICAgbm90ZTogJ0FmZmVjdGVkIHdpZmUgb2YgSnVsaWFuLidcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSUlJLTMnLCBuYW1lOiAnTWFyZ2FyZXQnLCBnZW5lcmF0aW9uOiAzLCB4Tm9ybTogMC44NCwgc2V4OiAnZmVtYWxlJywgYWZmZWN0ZWQ6IGZhbHNlLFxuICAgICAgICAgICAgZ2Vub3R5cGU6ICdycicsIHBvcnRyYWl0RnJhbWU6IDMsIHBhcmVudHM6IFsnSUktMicsICdJSS0zJ10sIGNhbkJlVmVpbGVkOiB0cnVlLCBzdGFydHNWZWlsZWQ6IHRydWUsXG4gICAgICAgICAgICBub3RlOiAnVW5hZmZlY3RlZCBzaXN0ZXIgb2YgSnVsaWFuLidcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSVYtMScsIG5hbWU6ICdSb3NlJywgZ2VuZXJhdGlvbjogNCwgeE5vcm06IDAuMzYsIHNleDogJ2ZlbWFsZScsIGFmZmVjdGVkOiBmYWxzZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAncnInLCBwb3J0cmFpdEZyYW1lOiAzLCBwYXJlbnRzOiBbJ0lJSS0xJywgJ0lJSS0yJ10sXG4gICAgICAgICAgICBub3RlOiAnVW5hZmZlY3RlZCBkYXVnaHRlciBvZiB0d28gYWZmZWN0ZWQgcGFyZW50cyAoSUlJLTEgXHUwMEQ3IElJSS0yKS4nXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0lWLTInLCBuYW1lOiAnU2ViYXN0aWFuJywgZ2VuZXJhdGlvbjogNCwgeE5vcm06IDAuNjIsIHNleDogJ21hbGUnLCBhZmZlY3RlZDogZmFsc2UsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ3JyJywgYWNjZXB0YWJsZUdlbm90eXBlczogWydSUicsICdScicsICdyciddLCBwb3J0cmFpdEZyYW1lOiA3LFxuICAgICAgICAgICAgcGFyZW50czogWydJSUktMScsICdJSUktMiddLCBpc1RhcmdldDogdHJ1ZSwgaGlkZVRhcmdldFBoZW5vdHlwZTogdHJ1ZSxcbiAgICAgICAgICAgIG5vdGU6ICdUYXJnZXQgaGVpciAodW50ZXN0ZWQpOiBwcmVkaWN0IHByb2JhYmlsaXR5IG9mIGJlaW5nIHVuYWZmZWN0ZWQgKHJyKS4nXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgbWFycmlhZ2VzOiBbXG4gICAgICAgICAgeyBwYXJ0bmVyQTogJ0ktMScsIHBhcnRuZXJCOiAnSS0yJywgY2hpbGRyZW46IFsnSUktMScsICdJSS0yJywgJ0lJLTQnXSB9LFxuICAgICAgICAgIHsgcGFydG5lckE6ICdJSS0yJywgcGFydG5lckI6ICdJSS0zJywgY2hpbGRyZW46IFsnSUlJLTEnLCAnSUlJLTMnXSB9LFxuICAgICAgICAgIHsgcGFydG5lckE6ICdJSUktMScsIHBhcnRuZXJCOiAnSUlJLTInLCBjaGlsZHJlbjogWydJVi0xJywgJ0lWLTInXSB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXG4gIHtcbiAgICBpZDogJ2RpbXBsZXNfcmVjZXNzaXZlJyxcbiAgICByb21hbjogJ0lJSScsXG4gICAgdGl0bGU6ICdNYW5vciBEaW1wbGVzIChSZWNlc3NpdmUgU3R1ZHkpJyxcbiAgICB0cmFpdE5hbWU6ICdSZWNlc3NpdmUgRGltcGxlcycsXG4gICAgbW9kZTogJ2F1dG9zb21hbF9yZWNlc3NpdmUnLFxuICAgIGFsbGVsZURvbWluYW50OiAnRCcsXG4gICAgYWxsZWxlUmVjZXNzaXZlOiAnZCcsXG4gICAgaXNYTGlua2VkOiBmYWxzZSxcbiAgICB2YXJpYW50czogW1xuICAgICAge1xuICAgICAgICB2YXJpYW50SWQ6ICdkcl9hJyxcbiAgICAgICAgdGFyZ2V0Tm9kZUlkOiAnSVYtMicsXG4gICAgICAgIHRhcmdldFF1ZXN0aW9uOiAnUHJvYmFiaWxpdHkgdW5hZmZlY3RlZCBkYXVnaHRlciBJVi0yIGlzIGEgY2FycmllciAoRGQpPycsXG4gICAgICAgIGNvcnJlY3RQcm9iYWJpbGl0eTogMTAwLFxuICAgICAgICBtb2RlTnVkZ2U6XG4gICAgICAgICAgJ1VuYWZmZWN0ZWQgcGFyZW50cyAoSS0xIFx1MDBENyBJLTIgYW5kIElJLTIgXHUwMEQ3IElJLTMpIGhhdmUgYWZmZWN0ZWQgZGF1Z2h0ZXJzIChJSS0xIGFuZCBJSUktMSkhIFVuYWZmZWN0ZWQgcGFyZW50cyBoYXZpbmcgYW4gYWZmZWN0ZWQgY2hpbGQgcHJvdmVzIFJlY2Vzc2l2ZSwgYW5kIGFuIGFmZmVjdGVkIGRhdWdodGVyIHdpdGggYW4gdW5hZmZlY3RlZCBmYXRoZXIgcnVsZXMgb3V0IFgtbGlua2VkIHJlY2Vzc2l2ZS4nLFxuICAgICAgICBwcm9iTnVkZ2U6XG4gICAgICAgICAgJ0ZhdGhlciBJSUktMiBpcyBhZmZlY3RlZCAoZGQpIGFuZCBtdXN0IHBhc3MgYSByZWNlc3NpdmUgZCBhbGxlbGUgdG8gZXZlcnkgY2hpbGQuIFNpbmNlIElWLTIgaXMgdW5hZmZlY3RlZCwgc2hlIG11c3QgYmUgaGV0ZXJvenlnb3VzIERkIFx1MjAxNCAxMDAlIGNhcnJpZXIhJyxcbiAgICAgICAgc29sdmVkU3VtbWFyeTpcbiAgICAgICAgICAnQXV0b3NvbWFsIFJlY2Vzc2l2ZSEgVW5hZmZlY3RlZCBwYXJlbnRzIGhhdmluZyBhZmZlY3RlZCBkYXVnaHRlcnMgcHJvdmVzIGF1dG9zb21hbCByZWNlc3NpdmUgaW5oZXJpdGFuY2UuIEFmZmVjdGVkIGZhdGhlciBJSUktMiAoZGQpIGd1YXJhbnRlZXMgdW5hZmZlY3RlZCBkYXVnaHRlciBJVi0yIGlzIDEwMCUgYSBjYXJyaWVyIChEZCkuJyxcbiAgICAgICAgbm9kZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0ktMScsIG5hbWU6ICdCYXJvbiBBbGlzdGFpcicsIGdlbmVyYXRpb246IDEsIHhOb3JtOiAwLjM2LCBzZXg6ICdtYWxlJywgYWZmZWN0ZWQ6IGZhbHNlLFxuICAgICAgICAgICAgZ2Vub3R5cGU6ICdEZCcsIHBvcnRyYWl0RnJhbWU6IDQsIG5vdGU6ICdVbmFmZmVjdGVkIHBhdHJpYXJjaC4nXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0ktMicsIG5hbWU6ICdCYXJvbmVzcyBFdmVseW4nLCBnZW5lcmF0aW9uOiAxLCB4Tm9ybTogMC42NCwgc2V4OiAnZmVtYWxlJywgYWZmZWN0ZWQ6IGZhbHNlLFxuICAgICAgICAgICAgZ2Vub3R5cGU6ICdEZCcsIHBvcnRyYWl0RnJhbWU6IDAsIG5vdGU6ICdVbmFmZmVjdGVkIG1hdHJpYXJjaC4nXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0lJLTEnLCBuYW1lOiAnR2VuZXZpZXZlJywgZ2VuZXJhdGlvbjogMiwgeE5vcm06IDAuMTYsIHNleDogJ2ZlbWFsZScsIGFmZmVjdGVkOiB0cnVlLFxuICAgICAgICAgICAgZ2Vub3R5cGU6ICdkZCcsIHBvcnRyYWl0RnJhbWU6IDIsIHBhcmVudHM6IFsnSS0xJywgJ0ktMiddLFxuICAgICAgICAgICAgbm90ZTogJ0tleSBjbHVlOiBhZmZlY3RlZCBkYXVnaHRlciBib3JuIHRvIHR3byB1bmFmZmVjdGVkIHBhcmVudHMhJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJSS0yJywgbmFtZTogJ1RoZW9kb3JlJywgZ2VuZXJhdGlvbjogMiwgeE5vcm06IDAuNDIsIHNleDogJ21hbGUnLCBhZmZlY3RlZDogZmFsc2UsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ0RkJywgcG9ydHJhaXRGcmFtZTogNSwgcGFyZW50czogWydJLTEnLCAnSS0yJ10sXG4gICAgICAgICAgICBub3RlOiAnVW5hZmZlY3RlZCBzb24gb2YgR2VuIEkuJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJSS0zJywgbmFtZTogJ0NvbnN0YW5jZScsIGdlbmVyYXRpb246IDIsIHhOb3JtOiAwLjY0LCBzZXg6ICdmZW1hbGUnLCBhZmZlY3RlZDogZmFsc2UsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ0RkJywgcG9ydHJhaXRGcmFtZTogMSwgY2FuQmVWZWlsZWQ6IHRydWUsXG4gICAgICAgICAgICBub3RlOiAnVW5hZmZlY3RlZCB3aWZlIG9mIFRoZW9kb3JlLidcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSUktNCcsIG5hbWU6ICdCYXJuYWJ5JywgZ2VuZXJhdGlvbjogMiwgeE5vcm06IDAuODYsIHNleDogJ21hbGUnLCBhZmZlY3RlZDogZmFsc2UsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ0REJywgYWNjZXB0YWJsZUdlbm90eXBlczogWydERCcsICdEZCddLCBwb3J0cmFpdEZyYW1lOiA2LFxuICAgICAgICAgICAgcGFyZW50czogWydJLTEnLCAnSS0yJ10sIGNhbkJlVmVpbGVkOiB0cnVlLCBzdGFydHNWZWlsZWQ6IHRydWUsXG4gICAgICAgICAgICBub3RlOiAnVW5hZmZlY3RlZCBicm90aGVyIG9mIFRoZW9kb3JlLidcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSUlJLTEnLCBuYW1lOiAnQW1lbGlhJywgZ2VuZXJhdGlvbjogMywgeE5vcm06IDAuMTgsIHNleDogJ2ZlbWFsZScsIGFmZmVjdGVkOiB0cnVlLFxuICAgICAgICAgICAgZ2Vub3R5cGU6ICdkZCcsIHBvcnRyYWl0RnJhbWU6IDMsIHBhcmVudHM6IFsnSUktMicsICdJSS0zJ10sXG4gICAgICAgICAgICBub3RlOiAnQWZmZWN0ZWQgZGF1Z2h0ZXIgb2YgdW5hZmZlY3RlZCBwYXJlbnRzIElJLTIgYW5kIElJLTMuJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJSUktMicsIG5hbWU6ICdQZXJjaXZhbCcsIGdlbmVyYXRpb246IDMsIHhOb3JtOiAwLjQ0LCBzZXg6ICdtYWxlJywgYWZmZWN0ZWQ6IHRydWUsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ2RkJywgcG9ydHJhaXRGcmFtZTogNSwgcGFyZW50czogWydJSS0yJywgJ0lJLTMnXSxcbiAgICAgICAgICAgIG5vdGU6ICdBZmZlY3RlZCBmYXRoZXIgb2YgR2VuIElWLidcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSUlJLTMnLCBuYW1lOiAnRmxvcmVuY2UnLCBnZW5lcmF0aW9uOiAzLCB4Tm9ybTogMC42Niwgc2V4OiAnZmVtYWxlJywgYWZmZWN0ZWQ6IGZhbHNlLFxuICAgICAgICAgICAgZ2Vub3R5cGU6ICdERCcsIGFjY2VwdGFibGVHZW5vdHlwZXM6IFsnREQnLCAnRGQnXSwgcG9ydHJhaXRGcmFtZTogMSxcbiAgICAgICAgICAgIG5vdGU6ICdVbmFmZmVjdGVkIG1vdGhlciBvZiBHZW4gSVYuJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJSUktNCcsIG5hbWU6ICdIYXJyaWV0JywgZ2VuZXJhdGlvbjogMywgeE5vcm06IDAuODYsIHNleDogJ2ZlbWFsZScsIGFmZmVjdGVkOiBmYWxzZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnRGQnLCBhY2NlcHRhYmxlR2Vub3R5cGVzOiBbJ0REJywgJ0RkJ10sIHBvcnRyYWl0RnJhbWU6IDIsXG4gICAgICAgICAgICBwYXJlbnRzOiBbJ0lJLTInLCAnSUktMyddLCBjYW5CZVZlaWxlZDogdHJ1ZSwgc3RhcnRzVmVpbGVkOiB0cnVlLFxuICAgICAgICAgICAgbm90ZTogJ1VuYWZmZWN0ZWQgc2lzdGVyIG9mIFBlcmNpdmFsLidcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSVYtMScsIG5hbWU6ICdMdWNhcycsIGdlbmVyYXRpb246IDQsIHhOb3JtOiAwLjQyLCBzZXg6ICdtYWxlJywgYWZmZWN0ZWQ6IGZhbHNlLFxuICAgICAgICAgICAgZ2Vub3R5cGU6ICdEZCcsIHBvcnRyYWl0RnJhbWU6IDcsIHBhcmVudHM6IFsnSUlJLTInLCAnSUlJLTMnXSxcbiAgICAgICAgICAgIG5vdGU6ICdVbmFmZmVjdGVkIHNvbiBvZiBhZmZlY3RlZCBmYXRoZXIgSUlJLTIuJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJVi0yJywgbmFtZTogJ0NvcmRlbGlhJywgZ2VuZXJhdGlvbjogNCwgeE5vcm06IDAuNjgsIHNleDogJ2ZlbWFsZScsIGFmZmVjdGVkOiBmYWxzZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnRGQnLCBwb3J0cmFpdEZyYW1lOiAzLCBwYXJlbnRzOiBbJ0lJSS0yJywgJ0lJSS0zJ10sIGlzVGFyZ2V0OiB0cnVlLFxuICAgICAgICAgICAgbm90ZTogJ1RhcmdldCBpbmRpdmlkdWFsOiB1bmFmZmVjdGVkIGRhdWdodGVyIG9mIGFmZmVjdGVkIGZhdGhlciBJSUktMi4nXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgbWFycmlhZ2VzOiBbXG4gICAgICAgICAgeyBwYXJ0bmVyQTogJ0ktMScsIHBhcnRuZXJCOiAnSS0yJywgY2hpbGRyZW46IFsnSUktMScsICdJSS0yJywgJ0lJLTQnXSB9LFxuICAgICAgICAgIHsgcGFydG5lckE6ICdJSS0yJywgcGFydG5lckI6ICdJSS0zJywgY2hpbGRyZW46IFsnSUlJLTEnLCAnSUlJLTInLCAnSUlJLTQnXSB9LFxuICAgICAgICAgIHsgcGFydG5lckE6ICdJSUktMicsIHBhcnRuZXJCOiAnSUlJLTMnLCBjaGlsZHJlbjogWydJVi0xJywgJ0lWLTInXSB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdmFyaWFudElkOiAnZHJfYicsXG4gICAgICAgIHRhcmdldE5vZGVJZDogJ0lWLTInLFxuICAgICAgICB0YXJnZXRRdWVzdGlvbjogJ1Byb2JhYmlsaXR5IHZlaWxlZCBjaGlsZCBJVi0yIGluaGVyaXRzIHRoZSB0cmFpdCAoZGQpPycsXG4gICAgICAgIGNvcnJlY3RQcm9iYWJpbGl0eTogMjUsXG4gICAgICAgIG1vZGVOdWRnZTpcbiAgICAgICAgICAnTG9vayBhdCBJSUktMSBhbmQgSVYtMTogdW5hZmZlY3RlZCBwYXJlbnRzIHByb2R1Y2UgYWZmZWN0ZWQgZGF1Z2h0ZXJzISBUaGF0IHByb3ZlcyBBdXRvc29tYWwgUmVjZXNzaXZlIGluaGVyaXRhbmNlLicsXG4gICAgICAgIHByb2JOdWRnZTpcbiAgICAgICAgICAnQm90aCB1bmFmZmVjdGVkIHBhcmVudHMgSUlJLTIgYW5kIElJSS0zIHByb2R1Y2VkIGFmZmVjdGVkIGRhdWdodGVyIElWLTEgKGRkKSwgc28gYm90aCBtdXN0IGJlIGNhcnJpZXJzIChEZCkuIENyb3NzIERkIFx1MDBENyBEZCBnaXZlcyBhIDI1JSBjaGFuY2Ugb2YgZGQuJyxcbiAgICAgICAgc29sdmVkU3VtbWFyeTpcbiAgICAgICAgICAnQXV0b3NvbWFsIFJlY2Vzc2l2ZSEgQmVjYXVzZSB1bmFmZmVjdGVkIHBhcmVudHMgSUlJLTIgYW5kIElJSS0zIGhhZCBhZmZlY3RlZCBjaGlsZCBJVi0xIChkZCksIGJvdGggYXJlIGNhcnJpZXJzIChEZCksIGdpdmluZyB2ZWlsZWQgY2hpbGQgSVYtMiBhIDI1JSBwcm9iYWJpbGl0eSBvZiBpbmhlcml0aW5nIGRkLicsXG4gICAgICAgIG5vZGVzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJLTEnLCBuYW1lOiAnQmFyb24gQWxpc3RhaXInLCBnZW5lcmF0aW9uOiAxLCB4Tm9ybTogMC4zNiwgc2V4OiAnbWFsZScsIGFmZmVjdGVkOiB0cnVlLFxuICAgICAgICAgICAgZ2Vub3R5cGU6ICdkZCcsIHBvcnRyYWl0RnJhbWU6IDQsIG5vdGU6ICdBZmZlY3RlZCBwYXRyaWFyY2guJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJLTInLCBuYW1lOiAnQmFyb25lc3MgRXZlbHluJywgZ2VuZXJhdGlvbjogMSwgeE5vcm06IDAuNjQsIHNleDogJ2ZlbWFsZScsIGFmZmVjdGVkOiBmYWxzZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnREQnLCBhY2NlcHRhYmxlR2Vub3R5cGVzOiBbJ0REJywgJ0RkJ10sIHBvcnRyYWl0RnJhbWU6IDAsIGNhbkJlVmVpbGVkOiB0cnVlLFxuICAgICAgICAgICAgbm90ZTogJ1VuYWZmZWN0ZWQgbWF0cmlhcmNoLidcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSUktMScsIG5hbWU6ICdDb25zdGFuY2UnLCBnZW5lcmF0aW9uOiAyLCB4Tm9ybTogMC4zNiwgc2V4OiAnZmVtYWxlJywgYWZmZWN0ZWQ6IGZhbHNlLFxuICAgICAgICAgICAgZ2Vub3R5cGU6ICdEZCcsIHBvcnRyYWl0RnJhbWU6IDEsIHBhcmVudHM6IFsnSS0xJywgJ0ktMiddLFxuICAgICAgICAgICAgbm90ZTogJ1VuYWZmZWN0ZWQgZGF1Z2h0ZXIgb2YgYWZmZWN0ZWQgZmF0aGVyIEktMS4nXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0lJLTInLCBuYW1lOiAnVGhlb2RvcmUnLCBnZW5lcmF0aW9uOiAyLCB4Tm9ybTogMC42Miwgc2V4OiAnbWFsZScsIGFmZmVjdGVkOiBmYWxzZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnRGQnLCBwb3J0cmFpdEZyYW1lOiA1LFxuICAgICAgICAgICAgbm90ZTogJ1VuYWZmZWN0ZWQgaHVzYmFuZCBvZiBDb25zdGFuY2UuJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJSS0zJywgbmFtZTogJ0Jhcm5hYnknLCBnZW5lcmF0aW9uOiAyLCB4Tm9ybTogMC44NCwgc2V4OiAnbWFsZScsIGFmZmVjdGVkOiBmYWxzZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnRGQnLCBwb3J0cmFpdEZyYW1lOiA2LCBwYXJlbnRzOiBbJ0ktMScsICdJLTInXSwgY2FuQmVWZWlsZWQ6IHRydWUsIHN0YXJ0c1ZlaWxlZDogdHJ1ZSxcbiAgICAgICAgICAgIG5vdGU6ICdVbmFmZmVjdGVkIHNvbiBvZiBHZW4gSS4nXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0lJSS0xJywgbmFtZTogJ0FtZWxpYScsIGdlbmVyYXRpb246IDMsIHhOb3JtOiAwLjE4LCBzZXg6ICdmZW1hbGUnLCBhZmZlY3RlZDogdHJ1ZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnZGQnLCBwb3J0cmFpdEZyYW1lOiAyLCBwYXJlbnRzOiBbJ0lJLTEnLCAnSUktMiddLFxuICAgICAgICAgICAgbm90ZTogJ0FmZmVjdGVkIGRhdWdodGVyIG9mIHVuYWZmZWN0ZWQgcGFyZW50cyBJSS0xIGFuZCBJSS0yISdcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSUlJLTInLCBuYW1lOiAnUGVyY2l2YWwnLCBnZW5lcmF0aW9uOiAzLCB4Tm9ybTogMC40NCwgc2V4OiAnbWFsZScsIGFmZmVjdGVkOiBmYWxzZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnRGQnLCBwb3J0cmFpdEZyYW1lOiA2LCBwYXJlbnRzOiBbJ0lJLTEnLCAnSUktMiddLFxuICAgICAgICAgICAgbm90ZTogJ1VuYWZmZWN0ZWQgZmF0aGVyIG9mIEdlbiBJVi4nXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0lJSS0zJywgbmFtZTogJ0Zsb3JlbmNlJywgZ2VuZXJhdGlvbjogMywgeE5vcm06IDAuNjgsIHNleDogJ2ZlbWFsZScsIGFmZmVjdGVkOiBmYWxzZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnRGQnLCBwb3J0cmFpdEZyYW1lOiAzLFxuICAgICAgICAgICAgbm90ZTogJ1VuYWZmZWN0ZWQgbW90aGVyIG9mIEdlbiBJVi4nXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0lWLTEnLCBuYW1lOiAnQ29yZGVsaWEnLCBnZW5lcmF0aW9uOiA0LCB4Tm9ybTogMC40NCwgc2V4OiAnZmVtYWxlJywgYWZmZWN0ZWQ6IHRydWUsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ2RkJywgcG9ydHJhaXRGcmFtZTogMywgcGFyZW50czogWydJSUktMicsICdJSUktMyddLFxuICAgICAgICAgICAgbm90ZTogJ0FmZmVjdGVkIGRhdWdodGVyLCBwcm92aW5nIGJvdGggSUlJLTIgYW5kIElJSS0zIGFyZSBEZC4nXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0lWLTInLCBuYW1lOiAnTHVjYXMnLCBnZW5lcmF0aW9uOiA0LCB4Tm9ybTogMC42OCwgc2V4OiAnbWFsZScsIGFmZmVjdGVkOiBmYWxzZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnZGQnLCBhY2NlcHRhYmxlR2Vub3R5cGVzOiBbJ0REJywgJ0RkJywgJ2RkJ10sIHBvcnRyYWl0RnJhbWU6IDcsXG4gICAgICAgICAgICBwYXJlbnRzOiBbJ0lJSS0yJywgJ0lJSS0zJ10sIGlzVGFyZ2V0OiB0cnVlLCBoaWRlVGFyZ2V0UGhlbm90eXBlOiB0cnVlLFxuICAgICAgICAgICAgbm90ZTogJ1RhcmdldCBoZWlyICh1bnRlc3RlZCk6IHByZWRpY3QgcHJvYmFiaWxpdHkgb2YgaW5oZXJpdGluZyBkZC4nXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgbWFycmlhZ2VzOiBbXG4gICAgICAgICAgeyBwYXJ0bmVyQTogJ0ktMScsIHBhcnRuZXJCOiAnSS0yJywgY2hpbGRyZW46IFsnSUktMScsICdJSS0zJ10gfSxcbiAgICAgICAgICB7IHBhcnRuZXJBOiAnSUktMScsIHBhcnRuZXJCOiAnSUktMicsIGNoaWxkcmVuOiBbJ0lJSS0xJywgJ0lJSS0yJ10gfSxcbiAgICAgICAgICB7IHBhcnRuZXJBOiAnSUlJLTInLCBwYXJ0bmVyQjogJ0lJSS0zJywgY2hpbGRyZW46IFsnSVYtMScsICdJVi0yJ10gfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcblxuICB7XG4gICAgaWQ6ICdoZW1vcGhpbGlhJyxcbiAgICByb21hbjogJ0lWJyxcbiAgICB0aXRsZTogJ1JveWFsIEhlbW9waGlsaWEnLFxuICAgIHRyYWl0TmFtZTogJ0hlbW9waGlsaWEnLFxuICAgIG1vZGU6ICd4X2xpbmtlZF9yZWNlc3NpdmUnLFxuICAgIGFsbGVsZURvbWluYW50OiAnWF5IJyxcbiAgICBhbGxlbGVSZWNlc3NpdmU6ICdYXmgnLFxuICAgIGlzWExpbmtlZDogdHJ1ZSxcbiAgICB2YXJpYW50czogW1xuICAgICAge1xuICAgICAgICB2YXJpYW50SWQ6ICdobV9hJyxcbiAgICAgICAgdGFyZ2V0Tm9kZUlkOiAnSVYtMicsXG4gICAgICAgIHRhcmdldFF1ZXN0aW9uOiAnUHJvYmFiaWxpdHkgdW5hZmZlY3RlZCBkYXVnaHRlciBJVi0yIGlzIGEgY2Fycmllcj8nLFxuICAgICAgICBjb3JyZWN0UHJvYmFiaWxpdHk6IDEwMCxcbiAgICAgICAgbW9kZU51ZGdlOlxuICAgICAgICAgICdPbmx5IG1hbGVzIGFyZSBhZmZlY3RlZCBhY3Jvc3MgZm91ciBnZW5lcmF0aW9ucywgYWx3YXlzIGluaGVyaXRpbmcgdGhlIHRyYWl0IHRocm91Z2ggdW5hZmZlY3RlZCBjYXJyaWVyIG1vdGhlcnMgXHUyMDE0IGNsYXNzaWMgWC1saW5rZWQgcmVjZXNzaXZlIFJveWFsIEhlbW9waGlsaWEuJyxcbiAgICAgICAgcHJvYk51ZGdlOlxuICAgICAgICAgICdMb29rIGF0IElWLTJcdTIwMTlzIGZhdGhlciAoSUlJLTEpOiBoZSBpcyBhbiBhZmZlY3RlZCBtYWxlIChYXmggWSkuIEFsbCBkYXVnaHRlcnMgb2YgYW4gYWZmZWN0ZWQgZmF0aGVyIGluaGVyaXQgaGlzIFheaCBhbGxlbGUsIHNvIElWLTIgaGFzIGEgMTAwJSBjYXJyaWVyIHByb2JhYmlsaXR5LicsXG4gICAgICAgIHNvbHZlZFN1bW1hcnk6XG4gICAgICAgICAgJ1gtTGlua2VkIFJlY2Vzc2l2ZSEgQWZmZWN0ZWQgbWFsZXMgdHJhbnNtaXQgWF5oIHRvIDEwMCUgb2YgdGhlaXIgZGF1Z2h0ZXJzIGFuZCAwJSBvZiB0aGVpciBzb25zLiBUaGVyZWZvcmUgSVYtMiAoZGF1Z2h0ZXIgb2YgYWZmZWN0ZWQgSUlJLTEpIGlzIGd1YXJhbnRlZWQgdG8gYmUgYSBjYXJyaWVyIChYXkggWF5oKS4nLFxuICAgICAgICBub2RlczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSS0xJywgbmFtZTogJ0tpbmcgTGVvcG9sZCcsIGdlbmVyYXRpb246IDEsIHhOb3JtOiAwLjM2LCBzZXg6ICdtYWxlJywgYWZmZWN0ZWQ6IGZhbHNlLFxuICAgICAgICAgICAgZ2Vub3R5cGU6ICdYXkggWScsIHBvcnRyYWl0RnJhbWU6IDQsIG5vdGU6ICdVbmFmZmVjdGVkIHJveWFsIHBhdHJpYXJjaC4nXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0ktMicsIG5hbWU6ICdRdWVlbiBBZGVsYWlkZScsIGdlbmVyYXRpb246IDEsIHhOb3JtOiAwLjY0LCBzZXg6ICdmZW1hbGUnLCBhZmZlY3RlZDogZmFsc2UsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ1heSCBYXmgnLCBwb3J0cmFpdEZyYW1lOiAwLCBjYW5CZVZlaWxlZDogdHJ1ZSwgc3RhcnRzVmVpbGVkOiB0cnVlLFxuICAgICAgICAgICAgbm90ZTogJ1VuYWZmZWN0ZWQgbWF0cmlhcmNoIHdobyBjYXJyaWVkIHRoZSBoZW1vcGhpbGlhIGFsbGVsZS4nXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0lJLTEnLCBuYW1lOiAnUHJpbmNlIFJ1cGVydCcsIGdlbmVyYXRpb246IDIsIHhOb3JtOiAwLjE2LCBzZXg6ICdtYWxlJywgYWZmZWN0ZWQ6IHRydWUsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ1heaCBZJywgcG9ydHJhaXRGcmFtZTogNSwgcGFyZW50czogWydJLTEnLCAnSS0yJ10sXG4gICAgICAgICAgICBub3RlOiAnQWZmZWN0ZWQgcHJpbmNlIGluIEdlbmVyYXRpb24gSUkuJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJSS0yJywgbmFtZTogJ1ByaW5jZXNzIEhlbGVuYScsIGdlbmVyYXRpb246IDIsIHhOb3JtOiAwLjQyLCBzZXg6ICdmZW1hbGUnLCBhZmZlY3RlZDogZmFsc2UsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ1heSCBYXmgnLCBwb3J0cmFpdEZyYW1lOiAxLCBwYXJlbnRzOiBbJ0ktMScsICdJLTInXSxcbiAgICAgICAgICAgIG5vdGU6ICdVbmFmZmVjdGVkIHByaW5jZXNzOyBtb3RoZXIgb2YgYWZmZWN0ZWQgc29uIElJSS0xLidcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSUktMycsIG5hbWU6ICdDb3VudCBWaWt0b3InLCBnZW5lcmF0aW9uOiAyLCB4Tm9ybTogMC42NCwgc2V4OiAnbWFsZScsIGFmZmVjdGVkOiBmYWxzZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnWF5IIFknLCBwb3J0cmFpdEZyYW1lOiA2LFxuICAgICAgICAgICAgbm90ZTogJ1VuYWZmZWN0ZWQgaHVzYmFuZCBvZiBIZWxlbmEuJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJSS00JywgbmFtZTogJ0xhZHkgU29waGllJywgZ2VuZXJhdGlvbjogMiwgeE5vcm06IDAuODYsIHNleDogJ2ZlbWFsZScsIGFmZmVjdGVkOiBmYWxzZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnWF5IIFheSCcsIGFjY2VwdGFibGVHZW5vdHlwZXM6IFsnWF5IIFheSCcsICdYXkggWF5oJ10sIHBvcnRyYWl0RnJhbWU6IDIsXG4gICAgICAgICAgICBwYXJlbnRzOiBbJ0ktMScsICdJLTInXSwgY2FuQmVWZWlsZWQ6IHRydWUsXG4gICAgICAgICAgICBub3RlOiAnVW5hZmZlY3RlZCBzaXN0ZXIgb2YgSGVsZW5hLidcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSUlJLTEnLCBuYW1lOiAnTG9yZCBDZWRyaWMnLCBnZW5lcmF0aW9uOiAzLCB4Tm9ybTogMC4zNiwgc2V4OiAnbWFsZScsIGFmZmVjdGVkOiB0cnVlLFxuICAgICAgICAgICAgZ2Vub3R5cGU6ICdYXmggWScsIHBvcnRyYWl0RnJhbWU6IDUsIHBhcmVudHM6IFsnSUktMicsICdJSS0zJ10sXG4gICAgICAgICAgICBub3RlOiAnQWZmZWN0ZWQgc29uIG9mIEhlbGVuYSBhbmQgQ291bnQgVmlrdG9yLidcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSUlJLTInLCBuYW1lOiAnTGFkeSBNYXJnb3QnLCBnZW5lcmF0aW9uOiAzLCB4Tm9ybTogMC42Miwgc2V4OiAnZmVtYWxlJywgYWZmZWN0ZWQ6IGZhbHNlLFxuICAgICAgICAgICAgZ2Vub3R5cGU6ICdYXkggWF5IJywgcG9ydHJhaXRGcmFtZTogMixcbiAgICAgICAgICAgIG5vdGU6ICdVbmFmZmVjdGVkIHdpZmUgb2YgTG9yZCBDZWRyaWMuJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJSUktMycsIG5hbWU6ICdMb3JkIFRyaXN0YW4nLCBnZW5lcmF0aW9uOiAzLCB4Tm9ybTogMC44NCwgc2V4OiAnbWFsZScsIGFmZmVjdGVkOiBmYWxzZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnWF5IIFknLCBwb3J0cmFpdEZyYW1lOiA3LCBwYXJlbnRzOiBbJ0lJLTInLCAnSUktMyddLCBjYW5CZVZlaWxlZDogdHJ1ZSwgc3RhcnRzVmVpbGVkOiB0cnVlLFxuICAgICAgICAgICAgbm90ZTogJ1VuYWZmZWN0ZWQgYnJvdGhlciBvZiBDZWRyaWMuJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJVi0xJywgbmFtZTogJ01hc3RlciBMZW8nLCBnZW5lcmF0aW9uOiA0LCB4Tm9ybTogMC4zNiwgc2V4OiAnbWFsZScsIGFmZmVjdGVkOiBmYWxzZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnWF5IIFknLCBwb3J0cmFpdEZyYW1lOiA3LCBwYXJlbnRzOiBbJ0lJSS0xJywgJ0lJSS0yJ10sXG4gICAgICAgICAgICBub3RlOiAnVW5hZmZlY3RlZCBzb24gKGluaGVyaXRlZCBZIGZyb20gaGlzIGFmZmVjdGVkIGZhdGhlcikuJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJVi0yJywgbmFtZTogJ0xhZHkgQ2FtaWxsZScsIGdlbmVyYXRpb246IDQsIHhOb3JtOiAwLjYyLCBzZXg6ICdmZW1hbGUnLCBhZmZlY3RlZDogZmFsc2UsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ1heSCBYXmgnLCBwb3J0cmFpdEZyYW1lOiAzLCBwYXJlbnRzOiBbJ0lJSS0xJywgJ0lJSS0yJ10sIGlzVGFyZ2V0OiB0cnVlLFxuICAgICAgICAgICAgbm90ZTogJ1RhcmdldCBpbmRpdmlkdWFsOiB1bmFmZmVjdGVkIGRhdWdodGVyIG9mIGFmZmVjdGVkIGZhdGhlciBJSUktMS4nXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgICAgbWFycmlhZ2VzOiBbXG4gICAgICAgICAgeyBwYXJ0bmVyQTogJ0ktMScsIHBhcnRuZXJCOiAnSS0yJywgY2hpbGRyZW46IFsnSUktMScsICdJSS0yJywgJ0lJLTQnXSB9LFxuICAgICAgICAgIHsgcGFydG5lckE6ICdJSS0yJywgcGFydG5lckI6ICdJSS0zJywgY2hpbGRyZW46IFsnSUlJLTEnLCAnSUlJLTMnXSB9LFxuICAgICAgICAgIHsgcGFydG5lckE6ICdJSUktMScsIHBhcnRuZXJCOiAnSUlJLTInLCBjaGlsZHJlbjogWydJVi0xJywgJ0lWLTInXSB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdmFyaWFudElkOiAnaG1fYicsXG4gICAgICAgIHRhcmdldE5vZGVJZDogJ0lWLTInLFxuICAgICAgICB0YXJnZXRRdWVzdGlvbjogJ1Byb2JhYmlsaXR5IHZlaWxlZCBzb24gSVYtMiBpbmhlcml0cyBIZW1vcGhpbGlhPycsXG4gICAgICAgIGNvcnJlY3RQcm9iYWJpbGl0eTogNTAsXG4gICAgICAgIG1vZGVOdWRnZTpcbiAgICAgICAgICAnQWZmZWN0ZWQgc29ucyBhcHBlYXIgaW4gR2VuIElJLCBJSUksIGFuZCBJViBmcm9tIHVuYWZmZWN0ZWQgcGFyZW50cyBcdTIwMTQgY2xhc3NpYyBYLWxpbmtlZCByZWNlc3NpdmUgdHJhbnNtaXNzaW9uIHRocm91Z2ggY2FycmllciBtb3RoZXJzLicsXG4gICAgICAgIHByb2JOdWRnZTpcbiAgICAgICAgICAnTW90aGVyIElJSS0yIGlzIGEgcHJvdmVuIGNhcnJpZXIgKFheSCBYXmgpIGJlY2F1c2Ugc2hlIGhhcyBhZmZlY3RlZCBzb24gSVYtMSB3aXRoIHVuYWZmZWN0ZWQgZmF0aGVyIElJSS0zIChYXkggWSkuIEVhY2ggc29uIHJlY2VpdmVzIFheSCBvciBYXmggZnJvbSBoaXMgbW90aGVyOiA1MCUgY2hhbmNlIScsXG4gICAgICAgIHNvbHZlZFN1bW1hcnk6XG4gICAgICAgICAgJ1gtTGlua2VkIFJlY2Vzc2l2ZSEgQ2FycmllciBtb3RoZXIgSUlJLTIgKFheSCBYXmgpIGhhcyBhIDUwJSBjaGFuY2Ugb2YgcGFzc2luZyBYXmggdG8gaGVyIHNvbiBJVi0yLCB3aG8gaW5oZXJpdHMgWSBmcm9tIHVuYWZmZWN0ZWQgZmF0aGVyIElJSS0zLicsXG4gICAgICAgIG5vZGVzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJLTEnLCBuYW1lOiAnS2luZyBMZW9wb2xkJywgZ2VuZXJhdGlvbjogMSwgeE5vcm06IDAuMzYsIHNleDogJ21hbGUnLCBhZmZlY3RlZDogZmFsc2UsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ1heSCBZJywgcG9ydHJhaXRGcmFtZTogNCwgbm90ZTogJ1VuYWZmZWN0ZWQgcGF0cmlhcmNoLidcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSS0yJywgbmFtZTogJ1F1ZWVuIEFkZWxhaWRlJywgZ2VuZXJhdGlvbjogMSwgeE5vcm06IDAuNjQsIHNleDogJ2ZlbWFsZScsIGFmZmVjdGVkOiBmYWxzZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnWF5IIFheaCcsIHBvcnRyYWl0RnJhbWU6IDAsIGNhbkJlVmVpbGVkOiB0cnVlLFxuICAgICAgICAgICAgbm90ZTogJ1VuYWZmZWN0ZWQgY2FycmllciBtYXRyaWFyY2guJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJSS0xJywgbmFtZTogJ1ByaW5jZXNzIEhlbGVuYScsIGdlbmVyYXRpb246IDIsIHhOb3JtOiAwLjIyLCBzZXg6ICdmZW1hbGUnLCBhZmZlY3RlZDogZmFsc2UsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ1heSCBYXmgnLCBwb3J0cmFpdEZyYW1lOiAxLCBwYXJlbnRzOiBbJ0ktMScsICdJLTInXSxcbiAgICAgICAgICAgIG5vdGU6ICdVbmFmZmVjdGVkIGRhdWdodGVyIHdobyBjYXJyaWVkIHRoZSB0cmFpdC4nXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0lJLTInLCBuYW1lOiAnQ291bnQgVmlrdG9yJywgZ2VuZXJhdGlvbjogMiwgeE5vcm06IDAuNDQsIHNleDogJ21hbGUnLCBhZmZlY3RlZDogZmFsc2UsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ1heSCBZJywgcG9ydHJhaXRGcmFtZTogNixcbiAgICAgICAgICAgIG5vdGU6ICdVbmFmZmVjdGVkIGh1c2JhbmQgb2YgSGVsZW5hLidcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSUktMycsIG5hbWU6ICdQcmluY2UgUnVwZXJ0JywgZ2VuZXJhdGlvbjogMiwgeE5vcm06IDAuNjgsIHNleDogJ21hbGUnLCBhZmZlY3RlZDogdHJ1ZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnWF5oIFknLCBwb3J0cmFpdEZyYW1lOiA1LCBwYXJlbnRzOiBbJ0ktMScsICdJLTInXSxcbiAgICAgICAgICAgIG5vdGU6ICdBZmZlY3RlZCBwcmluY2UgaW4gR2VuIElJLidcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSUktNCcsIG5hbWU6ICdQcmluY2UgSHVnaCcsIGdlbmVyYXRpb246IDIsIHhOb3JtOiAwLjg2LCBzZXg6ICdtYWxlJywgYWZmZWN0ZWQ6IGZhbHNlLFxuICAgICAgICAgICAgZ2Vub3R5cGU6ICdYXkggWScsIHBvcnRyYWl0RnJhbWU6IDcsIHBhcmVudHM6IFsnSS0xJywgJ0ktMiddLCBjYW5CZVZlaWxlZDogdHJ1ZSwgc3RhcnRzVmVpbGVkOiB0cnVlLFxuICAgICAgICAgICAgbm90ZTogJ1VuYWZmZWN0ZWQgYnJvdGhlci4nXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0lJSS0xJywgbmFtZTogJ0xvcmQgQ2VkcmljJywgZ2VuZXJhdGlvbjogMywgeE5vcm06IDAuMTgsIHNleDogJ21hbGUnLCBhZmZlY3RlZDogdHJ1ZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnWF5oIFknLCBwb3J0cmFpdEZyYW1lOiA1LCBwYXJlbnRzOiBbJ0lJLTEnLCAnSUktMiddLFxuICAgICAgICAgICAgbm90ZTogJ0FmZmVjdGVkIHNvbiBvZiBIZWxlbmEuJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJSUktMicsIG5hbWU6ICdMYWR5IE1hcmdvdCcsIGdlbmVyYXRpb246IDMsIHhOb3JtOiAwLjQ0LCBzZXg6ICdmZW1hbGUnLCBhZmZlY3RlZDogZmFsc2UsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ1heSCBYXmgnLCBwb3J0cmFpdEZyYW1lOiAyLCBwYXJlbnRzOiBbJ0lJLTEnLCAnSUktMiddLFxuICAgICAgICAgICAgbm90ZTogJ1VuYWZmZWN0ZWQgbW90aGVyIG9mIEdlbiBJVi4nXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0lJSS0zJywgbmFtZTogJ0xvcmQgVHJpc3RhbicsIGdlbmVyYXRpb246IDMsIHhOb3JtOiAwLjY4LCBzZXg6ICdtYWxlJywgYWZmZWN0ZWQ6IGZhbHNlLFxuICAgICAgICAgICAgZ2Vub3R5cGU6ICdYXkggWScsIHBvcnRyYWl0RnJhbWU6IDYsXG4gICAgICAgICAgICBub3RlOiAnVW5hZmZlY3RlZCBmYXRoZXIgb2YgR2VuIElWLidcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSVYtMScsIG5hbWU6ICdNYXN0ZXIgTGVvJywgZ2VuZXJhdGlvbjogNCwgeE5vcm06IDAuNDQsIHNleDogJ21hbGUnLCBhZmZlY3RlZDogdHJ1ZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnWF5oIFknLCBwb3J0cmFpdEZyYW1lOiA3LCBwYXJlbnRzOiBbJ0lJSS0yJywgJ0lJSS0zJ10sXG4gICAgICAgICAgICBub3RlOiAnQWZmZWN0ZWQgc29uLCBwcm92aW5nIG1vdGhlciBJSUktMiBpcyBhIGNhcnJpZXIuJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJVi0yJywgbmFtZTogJ01hc3RlciBIdWdvJywgZ2VuZXJhdGlvbjogNCwgeE5vcm06IDAuNjgsIHNleDogJ21hbGUnLCBhZmZlY3RlZDogZmFsc2UsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ1heaCBZJywgYWNjZXB0YWJsZUdlbm90eXBlczogWydYXkggWScsICdYXmggWSddLCBwb3J0cmFpdEZyYW1lOiA3LFxuICAgICAgICAgICAgcGFyZW50czogWydJSUktMicsICdJSUktMyddLCBpc1RhcmdldDogdHJ1ZSwgaGlkZVRhcmdldFBoZW5vdHlwZTogdHJ1ZSxcbiAgICAgICAgICAgIG5vdGU6ICdUYXJnZXQgc29uICh1bnRlc3RlZCk6IHByZWRpY3QgcHJvYmFiaWxpdHkgb2YgaW5oZXJpdGluZyBIZW1vcGhpbGlhLidcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgICBtYXJyaWFnZXM6IFtcbiAgICAgICAgICB7IHBhcnRuZXJBOiAnSS0xJywgcGFydG5lckI6ICdJLTInLCBjaGlsZHJlbjogWydJSS0xJywgJ0lJLTMnLCAnSUktNCddIH0sXG4gICAgICAgICAgeyBwYXJ0bmVyQTogJ0lJLTEnLCBwYXJ0bmVyQjogJ0lJLTInLCBjaGlsZHJlbjogWydJSUktMScsICdJSUktMiddIH0sXG4gICAgICAgICAgeyBwYXJ0bmVyQTogJ0lJSS0yJywgcGFydG5lckI6ICdJSUktMycsIGNoaWxkcmVuOiBbJ0lWLTEnLCAnSVYtMiddIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5cbiAge1xuICAgIGlkOiAnZGltcGxlc19kb21pbmFudCcsXG4gICAgcm9tYW46ICdWJyxcbiAgICB0aXRsZTogJ01hbm9yIERpbXBsZXMgKERvbWluYW50IEhlaXJsb29tKScsXG4gICAgdHJhaXROYW1lOiAnRG9taW5hbnQgRGltcGxlcycsXG4gICAgbW9kZTogJ2F1dG9zb21hbF9kb21pbmFudCcsXG4gICAgYWxsZWxlRG9taW5hbnQ6ICdEJyxcbiAgICBhbGxlbGVSZWNlc3NpdmU6ICdkJyxcbiAgICBpc1hMaW5rZWQ6IGZhbHNlLFxuICAgIHZhcmlhbnRzOiBbXG4gICAgICB7XG4gICAgICAgIHZhcmlhbnRJZDogJ2RkX2EnLFxuICAgICAgICB0YXJnZXROb2RlSWQ6ICdJVi0yJyxcbiAgICAgICAgdGFyZ2V0UXVlc3Rpb246ICdQcm9iYWJpbGl0eSB2ZWlsZWQgZGF1Z2h0ZXIgSVYtMiBpbmhlcml0cyBEaW1wbGVzPycsXG4gICAgICAgIGNvcnJlY3RQcm9iYWJpbGl0eTogNTAsXG4gICAgICAgIG1vZGVOdWRnZTpcbiAgICAgICAgICAnRXZlcnkgZ2VuZXJhdGlvbiBkaXNwbGF5cyBkaW1wbGVzLCBhbmQgdHdvIGFmZmVjdGVkIHBhcmVudHMgKEktMSBcdTAwRDcgSS0yKSBoYWQgYW4gdW5hZmZlY3RlZCBkYXVnaHRlciAoSUktMSkuIFRoYXQgcHJvdmVzIEF1dG9zb21hbCBEb21pbmFudCBpbmhlcml0YW5jZSBcdTIwMTQgYWx3YXlzIHRydXN0IHRoZSBwZWRpZ3JlZSBldmlkZW5jZSEnLFxuICAgICAgICBwcm9iTnVkZ2U6XG4gICAgICAgICAgJ0FmZmVjdGVkIG1vdGhlciBJSUktMSBoYXMgYW4gdW5hZmZlY3RlZCBjaGlsZCBJVi0xIChkZCksIHNvIElJSS0xIGlzIERkLiBDcm9zc2VkIHdpdGggdW5hZmZlY3RlZCBmYXRoZXIgSUlJLTIgKGRkKSwgSVYtMiBoYXMgYSA1MCUgY2hhbmNlIHRvIGluaGVyaXQgRC4nLFxuICAgICAgICBzb2x2ZWRTdW1tYXJ5OlxuICAgICAgICAgICdBdXRvc29tYWwgRG9taW5hbnQhIFR3byBhZmZlY3RlZCBwYXJlbnRzIChJLTEgXHUwMEQ3IEktMikgcHJvZHVjZWQgdW5hZmZlY3RlZCBjaGlsZCBJSS0xIChkZCksIHByb3ZpbmcgZG9taW5hbmNlLiBNb3RoZXIgSUlJLTEgKERkKSBcdTAwRDcgZmF0aGVyIElJSS0yIChkZCkgeWllbGRzIGEgNTAlIGNoYW5jZSBmb3IgSVYtMi4nLFxuICAgICAgICBub2RlczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSS0xJywgbmFtZTogJ0VhcmwgU3RlcmxpbmcnLCBnZW5lcmF0aW9uOiAxLCB4Tm9ybTogMC4zNiwgc2V4OiAnbWFsZScsIGFmZmVjdGVkOiB0cnVlLFxuICAgICAgICAgICAgZ2Vub3R5cGU6ICdEZCcsIHBvcnRyYWl0RnJhbWU6IDQsIG5vdGU6ICdBZmZlY3RlZCBwYXRyaWFyY2ggd2l0aCBjaGVlayBkaW1wbGVzLidcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSS0yJywgbmFtZTogJ0NvdW50ZXNzIE5vcmEnLCBnZW5lcmF0aW9uOiAxLCB4Tm9ybTogMC42NCwgc2V4OiAnZmVtYWxlJywgYWZmZWN0ZWQ6IHRydWUsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ0RkJywgcG9ydHJhaXRGcmFtZTogMCwgbm90ZTogJ0FmZmVjdGVkIG1hdHJpYXJjaCB3aXRoIGNoZWVrIGRpbXBsZXMuJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJSS0xJywgbmFtZTogJ1N5YmlsJywgZ2VuZXJhdGlvbjogMiwgeE5vcm06IDAuMTYsIHNleDogJ2ZlbWFsZScsIGFmZmVjdGVkOiBmYWxzZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnZGQnLCBwb3J0cmFpdEZyYW1lOiAyLCBwYXJlbnRzOiBbJ0ktMScsICdJLTInXSxcbiAgICAgICAgICAgIG5vdGU6ICdLZXkgY2x1ZTogdW5hZmZlY3RlZCBkYXVnaHRlciBvZiB0d28gYWZmZWN0ZWQgcGFyZW50cyEnXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0lJLTInLCBuYW1lOiAnR2lkZW9uJywgZ2VuZXJhdGlvbjogMiwgeE5vcm06IDAuNDIsIHNleDogJ21hbGUnLCBhZmZlY3RlZDogdHJ1ZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnRGQnLCBwb3J0cmFpdEZyYW1lOiA1LCBwYXJlbnRzOiBbJ0ktMScsICdJLTInXSxcbiAgICAgICAgICAgIG5vdGU6ICdBZmZlY3RlZCBzb24gb2YgR2VuIEkuJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJSS0zJywgbmFtZTogJ01pbGxpY2VudCcsIGdlbmVyYXRpb246IDIsIHhOb3JtOiAwLjY0LCBzZXg6ICdmZW1hbGUnLCBhZmZlY3RlZDogZmFsc2UsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ2RkJywgcG9ydHJhaXRGcmFtZTogMSwgY2FuQmVWZWlsZWQ6IHRydWUsXG4gICAgICAgICAgICBub3RlOiAnVW5hZmZlY3RlZCB3aWZlIG9mIEdpZGVvbi4nXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0lJLTQnLCBuYW1lOiAnUm9zYWxpbmQnLCBnZW5lcmF0aW9uOiAyLCB4Tm9ybTogMC44Niwgc2V4OiAnZmVtYWxlJywgYWZmZWN0ZWQ6IHRydWUsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ0RkJywgYWNjZXB0YWJsZUdlbm90eXBlczogWydERCcsICdEZCddLCBwb3J0cmFpdEZyYW1lOiAzLFxuICAgICAgICAgICAgcGFyZW50czogWydJLTEnLCAnSS0yJ10sIGNhbkJlVmVpbGVkOiB0cnVlLCBzdGFydHNWZWlsZWQ6IHRydWUsXG4gICAgICAgICAgICBub3RlOiAnQWZmZWN0ZWQgc2lzdGVyIG9mIEdpZGVvbi4nXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0lJSS0xJywgbmFtZTogJ0F1ZHJleScsIGdlbmVyYXRpb246IDMsIHhOb3JtOiAwLjM2LCBzZXg6ICdmZW1hbGUnLCBhZmZlY3RlZDogdHJ1ZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnRGQnLCBwb3J0cmFpdEZyYW1lOiAxLCBwYXJlbnRzOiBbJ0lJLTInLCAnSUktMyddLFxuICAgICAgICAgICAgbm90ZTogJ0FmZmVjdGVkIGRhdWdodGVyIG9mIEdpZGVvbiBhbmQgdW5hZmZlY3RlZCBNaWxsaWNlbnQuJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJSUktMicsIG5hbWU6ICdRdWVudGluJywgZ2VuZXJhdGlvbjogMywgeE5vcm06IDAuNjIsIHNleDogJ21hbGUnLCBhZmZlY3RlZDogZmFsc2UsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ2RkJywgcG9ydHJhaXRGcmFtZTogNixcbiAgICAgICAgICAgIG5vdGU6ICdVbmFmZmVjdGVkIGh1c2JhbmQgb2YgQXVkcmV5LidcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSUlJLTMnLCBuYW1lOiAnRGVzbW9uZCcsIGdlbmVyYXRpb246IDMsIHhOb3JtOiAwLjg0LCBzZXg6ICdtYWxlJywgYWZmZWN0ZWQ6IGZhbHNlLFxuICAgICAgICAgICAgZ2Vub3R5cGU6ICdkZCcsIHBvcnRyYWl0RnJhbWU6IDcsIHBhcmVudHM6IFsnSUktMicsICdJSS0zJ10sIGNhbkJlVmVpbGVkOiB0cnVlLCBzdGFydHNWZWlsZWQ6IHRydWUsXG4gICAgICAgICAgICBub3RlOiAnVW5hZmZlY3RlZCBicm90aGVyIG9mIEF1ZHJleS4nXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0lWLTEnLCBuYW1lOiAnamFzcGVyJywgZ2VuZXJhdGlvbjogNCwgeE5vcm06IDAuMzYsIHNleDogJ21hbGUnLCBhZmZlY3RlZDogZmFsc2UsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ2RkJywgcG9ydHJhaXRGcmFtZTogNywgcGFyZW50czogWydJSUktMScsICdJSUktMiddLFxuICAgICAgICAgICAgbm90ZTogJ1VuYWZmZWN0ZWQgc29uIG9mIEF1ZHJleSBhbmQgUXVlbnRpbi4nXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0lWLTInLCBuYW1lOiAnSXJpcycsIGdlbmVyYXRpb246IDQsIHhOb3JtOiAwLjYyLCBzZXg6ICdmZW1hbGUnLCBhZmZlY3RlZDogZmFsc2UsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ0RkJywgYWNjZXB0YWJsZUdlbm90eXBlczogWydEZCcsICdkZCddLCBwb3J0cmFpdEZyYW1lOiAzLFxuICAgICAgICAgICAgcGFyZW50czogWydJSUktMScsICdJSUktMiddLCBpc1RhcmdldDogdHJ1ZSwgaGlkZVRhcmdldFBoZW5vdHlwZTogdHJ1ZSxcbiAgICAgICAgICAgIG5vdGU6ICdUYXJnZXQgZGF1Z2h0ZXIgKHVudGVzdGVkKTogcHJlZGljdCBwcm9iYWJpbGl0eSBvZiBpbmhlcml0aW5nIERpbXBsZXMuJ1xuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIG1hcnJpYWdlczogW1xuICAgICAgICAgIHsgcGFydG5lckE6ICdJLTEnLCBwYXJ0bmVyQjogJ0ktMicsIGNoaWxkcmVuOiBbJ0lJLTEnLCAnSUktMicsICdJSS00J10gfSxcbiAgICAgICAgICB7IHBhcnRuZXJBOiAnSUktMicsIHBhcnRuZXJCOiAnSUktMycsIGNoaWxkcmVuOiBbJ0lJSS0xJywgJ0lJSS0zJ10gfSxcbiAgICAgICAgICB7IHBhcnRuZXJBOiAnSUlJLTEnLCBwYXJ0bmVyQjogJ0lJSS0yJywgY2hpbGRyZW46IFsnSVYtMScsICdJVi0yJ10gfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHZhcmlhbnRJZDogJ2RkX2InLFxuICAgICAgICB0YXJnZXROb2RlSWQ6ICdJVi0yJyxcbiAgICAgICAgdGFyZ2V0UXVlc3Rpb246ICdQcm9iYWJpbGl0eSB1bmFmZmVjdGVkIGRhdWdodGVyIElWLTIgY2FycmllcyB0aGUgZG9taW5hbnQgYWxsZWxlPycsXG4gICAgICAgIGNvcnJlY3RQcm9iYWJpbGl0eTogMCxcbiAgICAgICAgbW9kZU51ZGdlOlxuICAgICAgICAgICdBZmZlY3RlZCBwYXJlbnRzIElJLTEgYW5kIElJLTIgaGF2ZSB1bmFmZmVjdGVkIHNvbiBJSUktMSwgcHJvdmluZyBhIERvbWluYW50IHRyYWl0LiBCZWNhdXNlIGJvdGggc2V4ZXMgdHJhbnNtaXQgaXQgZXF1YWxseSwgaXQgaXMgQXV0b3NvbWFsIERvbWluYW50LicsXG4gICAgICAgIHByb2JOdWRnZTpcbiAgICAgICAgICAnSW4gYW4gQXV0b3NvbWFsIERvbWluYW50IHRyYWl0LCBhbnlvbmUgd2hvIGNhcnJpZXMgZXZlbiBvbmUgZG9taW5hbnQgYWxsZWxlIChEKSBleHByZXNzZXMgdGhlIHRyYWl0LiBTaW5jZSBJVi0yIGlzIHVuYWZmZWN0ZWQsIHNoZSBtdXN0IGJlIGRkIFx1MjAxNCAwJSBjaGFuY2Ugb2YgY2FycnlpbmcgRCEnLFxuICAgICAgICBzb2x2ZWRTdW1tYXJ5OlxuICAgICAgICAgICdBdXRvc29tYWwgRG9taW5hbnQhIFVuYWZmZWN0ZWQgaW5kaXZpZHVhbHMgaW4gYSBkb21pbmFudCBwZWRpZ3JlZSBjYW5ub3QgYmUgc2lsZW50IGNhcnJpZXJzIFx1MjAxNCBJVi0yIG11c3QgYmUgZGQsIGdpdmluZyBhIDAlIHByb2JhYmlsaXR5IG9mIGNhcnJ5aW5nIHRoZSBkb21pbmFudCBhbGxlbGUuJyxcbiAgICAgICAgbm9kZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0ktMScsIG5hbWU6ICdDb3VudGVzcyBOb3JhJywgZ2VuZXJhdGlvbjogMSwgeE5vcm06IDAuMzYsIHNleDogJ2ZlbWFsZScsIGFmZmVjdGVkOiB0cnVlLFxuICAgICAgICAgICAgZ2Vub3R5cGU6ICdEZCcsIHBvcnRyYWl0RnJhbWU6IDAsIG5vdGU6ICdBZmZlY3RlZCBtYXRyaWFyY2guJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJLTInLCBuYW1lOiAnRWFybCBTdGVybGluZycsIGdlbmVyYXRpb246IDEsIHhOb3JtOiAwLjY0LCBzZXg6ICdtYWxlJywgYWZmZWN0ZWQ6IGZhbHNlLFxuICAgICAgICAgICAgZ2Vub3R5cGU6ICdkZCcsIHBvcnRyYWl0RnJhbWU6IDQsIGNhbkJlVmVpbGVkOiB0cnVlLCBub3RlOiAnVW5hZmZlY3RlZCBwYXRyaWFyY2guJ1xuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgaWQ6ICdJSS0xJywgbmFtZTogJ0dpZGVvbicsIGdlbmVyYXRpb246IDIsIHhOb3JtOiAwLjM2LCBzZXg6ICdtYWxlJywgYWZmZWN0ZWQ6IHRydWUsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ0RkJywgcG9ydHJhaXRGcmFtZTogNSwgcGFyZW50czogWydJLTEnLCAnSS0yJ10sXG4gICAgICAgICAgICBub3RlOiAnQWZmZWN0ZWQgc29uIG9mIEdlbiBJLidcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSUktMicsIG5hbWU6ICdNaWxsaWNlbnQnLCBnZW5lcmF0aW9uOiAyLCB4Tm9ybTogMC42Miwgc2V4OiAnZmVtYWxlJywgYWZmZWN0ZWQ6IHRydWUsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ0RkJywgcG9ydHJhaXRGcmFtZTogMSwgbm90ZTogJ0FmZmVjdGVkIHdpZmUgb2YgR2lkZW9uLidcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSUktMycsIG5hbWU6ICdTeWJpbCcsIGdlbmVyYXRpb246IDIsIHhOb3JtOiAwLjg0LCBzZXg6ICdmZW1hbGUnLCBhZmZlY3RlZDogZmFsc2UsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ2RkJywgcG9ydHJhaXRGcmFtZTogMiwgcGFyZW50czogWydJLTEnLCAnSS0yJ10sIGNhbkJlVmVpbGVkOiB0cnVlLCBzdGFydHNWZWlsZWQ6IHRydWUsXG4gICAgICAgICAgICBub3RlOiAnVW5hZmZlY3RlZCBzaXN0ZXIgb2YgR2lkZW9uLidcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSUlJLTEnLCBuYW1lOiAnRGVzbW9uZCcsIGdlbmVyYXRpb246IDMsIHhOb3JtOiAwLjE4LCBzZXg6ICdtYWxlJywgYWZmZWN0ZWQ6IGZhbHNlLFxuICAgICAgICAgICAgZ2Vub3R5cGU6ICdkZCcsIHBvcnRyYWl0RnJhbWU6IDYsIHBhcmVudHM6IFsnSUktMScsICdJSS0yJ10sXG4gICAgICAgICAgICBub3RlOiAnS2V5IGNsdWU6IHVuYWZmZWN0ZWQgc29uIG9mIHR3byBhZmZlY3RlZCBwYXJlbnRzISdcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGlkOiAnSUlJLTInLCBuYW1lOiAnQXVkcmV5JywgZ2VuZXJhdGlvbjogMywgeE5vcm06IDAuNDQsIHNleDogJ2ZlbWFsZScsIGFmZmVjdGVkOiB0cnVlLFxuICAgICAgICAgICAgZ2Vub3R5cGU6ICdEZCcsIHBvcnRyYWl0RnJhbWU6IDIsIHBhcmVudHM6IFsnSUktMScsICdJSS0yJ10sXG4gICAgICAgICAgICBub3RlOiAnQWZmZWN0ZWQgbW90aGVyIG9mIEdlbiBJVi4nXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0lJSS0zJywgbmFtZTogJ1F1ZW50aW4nLCBnZW5lcmF0aW9uOiAzLCB4Tm9ybTogMC42OCwgc2V4OiAnbWFsZScsIGFmZmVjdGVkOiBmYWxzZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnZGQnLCBwb3J0cmFpdEZyYW1lOiA3LFxuICAgICAgICAgICAgbm90ZTogJ1VuYWZmZWN0ZWQgZmF0aGVyIG9mIEdlbiBJVi4nXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0lWLTEnLCBuYW1lOiAnSmFzcGVyJywgZ2VuZXJhdGlvbjogNCwgeE5vcm06IDAuNDQsIHNleDogJ21hbGUnLCBhZmZlY3RlZDogdHJ1ZSxcbiAgICAgICAgICAgIGdlbm90eXBlOiAnRGQnLCBwb3J0cmFpdEZyYW1lOiA3LCBwYXJlbnRzOiBbJ0lJSS0yJywgJ0lJSS0zJ10sXG4gICAgICAgICAgICBub3RlOiAnQWZmZWN0ZWQgc29uIG9mIEF1ZHJleS4nXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBpZDogJ0lWLTInLCBuYW1lOiAnSXJpcycsIGdlbmVyYXRpb246IDQsIHhOb3JtOiAwLjY4LCBzZXg6ICdmZW1hbGUnLCBhZmZlY3RlZDogZmFsc2UsXG4gICAgICAgICAgICBnZW5vdHlwZTogJ2RkJywgcG9ydHJhaXRGcmFtZTogMywgcGFyZW50czogWydJSUktMicsICdJSUktMyddLCBpc1RhcmdldDogdHJ1ZSxcbiAgICAgICAgICAgIG5vdGU6ICdUYXJnZXQgaW5kaXZpZHVhbDogdW5hZmZlY3RlZCBkYXVnaHRlciBvZiBBdWRyZXkgYW5kIFF1ZW50aW4uJ1xuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICAgIG1hcnJpYWdlczogW1xuICAgICAgICAgIHsgcGFydG5lckE6ICdJLTEnLCBwYXJ0bmVyQjogJ0ktMicsIGNoaWxkcmVuOiBbJ0lJLTEnLCAnSUktMyddIH0sXG4gICAgICAgICAgeyBwYXJ0bmVyQTogJ0lJLTEnLCBwYXJ0bmVyQjogJ0lJLTInLCBjaGlsZHJlbjogWydJSUktMScsICdJSUktMiddIH0sXG4gICAgICAgICAgeyBwYXJ0bmVyQTogJ0lJSS0yJywgcGFydG5lckI6ICdJSUktMycsIGNoaWxkcmVuOiBbJ0lWLTEnLCAnSVYtMiddIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0R2Vub3R5cGVPcHRpb25zRm9yTm9kZShcbiAgdHJhaXRDYXNlOiBUcmFpdENhc2UsXG4gIHNleDogJ2ZlbWFsZScgfCAnbWFsZSdcbik6IHN0cmluZ1tdIHtcbiAgY29uc3QgRCA9IHRyYWl0Q2FzZS5hbGxlbGVEb21pbmFudDtcbiAgY29uc3QgciA9IHRyYWl0Q2FzZS5hbGxlbGVSZWNlc3NpdmU7XG4gIGlmICh0cmFpdENhc2UuaXNYTGlua2VkKSB7XG4gICAgaWYgKHNleCA9PT0gJ21hbGUnKSB7XG4gICAgICByZXR1cm4gW2Ake0R9IFlgLCBgJHtyfSBZYF07XG4gICAgfVxuICAgIHJldHVybiBbYCR7RH0gJHtEfWAsIGAke0R9ICR7cn1gLCBgJHtyfSAke3J9YF07XG4gIH1cbiAgcmV0dXJuIFtgJHtEfSR7RH1gLCBgJHtEfSR7cn1gLCBgJHtyfSR7cn1gXTtcbn1cbiIsICJjb25zdCBtZW1vcnlGYWxsYmFjayA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmc+KCk7XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2F2ZWRCZXN0U2NvcmUoKTogUHJvbWlzZTxudW1iZXI+IHtcbiAgdHJ5IHtcbiAgICBpZiAod2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U/LmdldCkge1xuICAgICAgY29uc3QgdmFsID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgd2luZG93LnBpbGxvd2ZvcnQuc3RvcmFnZS5nZXQoJ3BlZGlncmVlX2Jlc3Rfc2NvcmUnKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNjAwKSksXG4gICAgICBdKTtcbiAgICAgIGlmICh2YWwpIHtcbiAgICAgICAgY29uc3QgcGFyc2VkID0gTnVtYmVyKHZhbCk7XG4gICAgICAgIGlmIChOdW1iZXIuaXNGaW5pdGUocGFyc2VkKSkgcmV0dXJuIHBhcnNlZDtcbiAgICAgIH1cbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIGlnbm9yZSBwbGF0Zm9ybSBzdG9yYWdlIGVycm9yc1xuICB9XG5cbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oJ3BlZGlncmVlX2Jlc3Rfc2NvcmUnKTtcbiAgICBpZiAocmF3KSB7XG4gICAgICBjb25zdCBwYXJzZWQgPSBOdW1iZXIocmF3KTtcbiAgICAgIGlmIChOdW1iZXIuaXNGaW5pdGUocGFyc2VkKSkgcmV0dXJuIHBhcnNlZDtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIGNvbnN0IG1lbSA9IG1lbW9yeUZhbGxiYWNrLmdldCgncGVkaWdyZWVfYmVzdF9zY29yZScpO1xuICAgIGlmIChtZW0pIHJldHVybiBOdW1iZXIobWVtKSB8fCAwO1xuICB9XG4gIHJldHVybiAwO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZUJlc3RTY29yZShzY29yZTogbnVtYmVyKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0ciA9IFN0cmluZyhNYXRoLm1heCgwLCBNYXRoLmZsb29yKHNjb3JlKSkpO1xuICBtZW1vcnlGYWxsYmFjay5zZXQoJ3BlZGlncmVlX2Jlc3Rfc2NvcmUnLCBzdHIpO1xuICB0cnkge1xuICAgIGlmICh3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZT8uc2V0KSB7XG4gICAgICBhd2FpdCB3aW5kb3cucGlsbG93Zm9ydC5zdG9yYWdlLnNldCgncGVkaWdyZWVfYmVzdF9zY29yZScsIHN0cik7XG4gICAgICByZXR1cm47XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBmYWxsYmFjayBiZWxvd1xuICB9XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKCdwZWRpZ3JlZV9iZXN0X3Njb3JlJywgc3RyKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gaWdub3JlIFNlY3VyaXR5RXJyb3IgaW5zaWRlIHNhbmRib3hlZCBpZnJhbWVzXG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQge1xuICBQZWRpZ3JlZU5vZGUsXG4gIFBlZGlncmVlVmFyaWFudCxcbiAgUGxheWVyTm9kZVBpbixcbiAgVHJhaXRDYXNlLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgTWFub3JTY2VuZUhvb2tzIHtcbiAgb25SZWFkeTogKCkgPT4gdm9pZDtcbiAgb25TZWxlY3ROb2RlOiAobm9kZUlkOiBzdHJpbmcpID0+IHZvaWQ7XG4gIG9uUmVzaHVmZmxlVGljazogKHJlbWFpbmluZ1JhdGlvOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uQXV0b1Jlc2h1ZmZsZTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIE5vZGVWaXN1YWwge1xuICBub2RlOiBQZWRpZ3JlZU5vZGU7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgc2NyZWVuWDogbnVtYmVyO1xuICBzY3JlZW5ZOiBudW1iZXI7XG4gIGJhc2VTY2FsZTogbnVtYmVyO1xuICBmcmFtZVNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwb3J0cmFpdFNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBzaGFkZUdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICB2ZWlsU3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHRhcmdldFJpbmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgc2VsZWN0UmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICB0YWdCZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICB0YWdUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgaWRCYWRnZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB0YXJnZXRCYW5uZXI/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbn1cblxuaW50ZXJmYWNlIER1c3RNb3RlIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBiYXNlQWxwaGE6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIE1hbm9yU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGhvb2tzITogTWFub3JTY2VuZUhvb2tzO1xuXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB0aHJlYWRzR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGdsb3dUaHJlYWRzR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGdlbkxhYmVsczogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIGR1c3RNb3RlczogRHVzdE1vdGVbXSA9IFtdO1xuXG4gIHByaXZhdGUgY3VycmVudENhc2U6IFRyYWl0Q2FzZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGN1cnJlbnRWYXJpYW50OiBQZWRpZ3JlZVZhcmlhbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB2ZWlsZWRTZXQgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSBwaW5zID0gbmV3IE1hcDxzdHJpbmcsIFBsYXllck5vZGVQaW4+KCk7XG4gIHByaXZhdGUgbm9kZVZpc3VhbHMgPSBuZXcgTWFwPHN0cmluZywgTm9kZVZpc3VhbD4oKTtcblxuICBwcml2YXRlIHNlbGVjdGVkTm9kZUlkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBob3ZlcmVkTm9kZUlkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIGJvYXJkSW5zZXRUb3AgPSA1MjtcbiAgcHJpdmF0ZSBib2FyZEluc2V0UmlnaHQgPSAzMTI7XG4gIHByaXZhdGUgYW5pbVRpbWUgPSAwO1xuICBwcml2YXRlIHJlc2h1ZmZsZVRpbWVyID0gMjI7XG4gIHByaXZhdGUgcmVzaHVmZmxlRHVyYXRpb24gPSAyMjtcbiAgcHJpdmF0ZSByZXNodWZmbGVBY3RpdmUgPSBmYWxzZTtcblxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnTWFub3JTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0SG9va3MoaG9va3M6IE1hbm9yU2NlbmVIb29rcyk6IHZvaWQge1xuICAgIHRoaXMuaG9va3MgPSBob29rcztcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGFybG9yX2JvYXJkJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9wYXJsb3JfYm9hcmQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdmcmFtZV9mZW1hbGUnLCAnYXNzZXRzL3Nwcml0ZXMvZnJhbWVfZmVtYWxlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZnJhbWVfbWFsZScsICdhc3NldHMvc3ByaXRlcy9mcmFtZV9tYWxlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncG9ydHJhaXRfdmVpbGVkJywgJ2Fzc2V0cy9zcHJpdGVzL3BvcnRyYWl0X3ZlaWxlZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3dheF9zZWFsJywgJ2Fzc2V0cy9zcHJpdGVzL3dheF9zZWFsLnBuZycpO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgncG9ydHJhaXRzX3NoZWV0JywgJ2Fzc2V0cy9zcHJpdGVzL3BvcnRyYWl0c19zaGVldF80eDIucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5ub2RlVmlzdWFscy5jbGVhcigpO1xuICAgIHRoaXMuZ2VuTGFiZWxzID0gW107XG4gICAgdGhpcy5kdXN0TW90ZXMgPSBbXTtcbiAgICB0aGlzLmFuaW1UaW1lID0gMDtcblxuICAgIC8vIDEuIFBhcmxvciB2ZWx2ZXQgYmFja2dyb3VuZFxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdwYXJsb3JfYm9hcmQnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuXG4gICAgLy8gMi4gQW1iaWVudCB3YXJtIGNhbmRsZWxpdCBkdXN0IG1vdGVzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyODsgaSsrKSB7XG4gICAgICBjb25zdCBtb3RlID0gdGhpcy5hZGRcbiAgICAgICAgLmNpcmNsZShcbiAgICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKDAsIHRoaXMuc2NhbGUud2lkdGgpLFxuICAgICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oMCwgdGhpcy5zY2FsZS5oZWlnaHQpLFxuICAgICAgICAgIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigxLjIsIDIuOCksXG4gICAgICAgICAgMHhmN2Q5OGMsXG4gICAgICAgICAgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuMTUsIDAuNDIpXG4gICAgICAgIClcbiAgICAgICAgLnNldERlcHRoKDIpO1xuICAgICAgdGhpcy5kdXN0TW90ZXMucHVzaCh7XG4gICAgICAgIHNwcml0ZTogbW90ZSxcbiAgICAgICAgdng6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtNSwgNSksXG4gICAgICAgIHZ5OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTksIC0yLjUpLFxuICAgICAgICBwaGFzZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAsIE1hdGguUEkgKiAyKSxcbiAgICAgICAgYmFzZUFscGhhOiBtb3RlLmFscGhhLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gMy4gTGluZWFnZSB0aHJlYWQgZ3JhcGhpY3MgbGF5ZXJzXG4gICAgdGhpcy50aHJlYWRzR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg1KTtcbiAgICB0aGlzLmdsb3dUaHJlYWRzR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2KTtcblxuICAgIC8vIDQuIEdlbmVyYXRpb24gUm9tYW4gbnVtZXJhbCBsYWJlbHMgKEksIElJLCBJSUksIElWKVxuICAgIGNvbnN0IHJvbWFucyA9IFsnSScsICdJSScsICdJSUknLCAnSVYnXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMjQsIDAsIHJvbWFuc1tpXSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZDliMTVlJyxcbiAgICAgICAgICBzdHJva2U6ICcjMTExYzE2JyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXREZXB0aCg3KTtcbiAgICAgIHRoaXMuZ2VuTGFiZWxzLnB1c2godHh0KTtcbiAgICB9XG5cbiAgICAvLyBSZXNwb25zaXZlIHJlc2l6ZSBsaXN0ZW5lclxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9ICgpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0Qm9hcmQoKTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5sYXlvdXRCb2FyZCgpO1xuICAgIHRoaXMuaG9va3M/Lm9uUmVhZHkoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRCb2FyZEluc2V0cyh0b3A6IG51bWJlciwgcmlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYm9hcmRJbnNldFRvcCA9IHRvcDtcbiAgICB0aGlzLmJvYXJkSW5zZXRSaWdodCA9IHJpZ2h0O1xuICAgIHRoaXMubGF5b3V0Qm9hcmQoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRSZXNodWZmbGVBY3RpdmUoYWN0aXZlOiBib29sZWFuLCByZXNldFRpbWVyID0gZmFsc2UpOiB2b2lkIHtcbiAgICB0aGlzLnJlc2h1ZmZsZUFjdGl2ZSA9IGFjdGl2ZTtcbiAgICBpZiAocmVzZXRUaW1lcikge1xuICAgICAgdGhpcy5yZXNodWZmbGVUaW1lciA9IHRoaXMucmVzaHVmZmxlRHVyYXRpb247XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldFJlc2h1ZmZsZUNvdW50ZG93bigpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLnJlc2h1ZmZsZVRpbWVyO1xuICB9XG5cbiAgcHVibGljIGdldFJlc2h1ZmZsZUR1cmF0aW9uKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMucmVzaHVmZmxlRHVyYXRpb247XG4gIH1cblxuICBwdWJsaWMgbG9hZFZhcmlhbnQoXG4gICAgdHJhaXRDYXNlOiBUcmFpdENhc2UsXG4gICAgdmFyaWFudDogUGVkaWdyZWVWYXJpYW50LFxuICAgIHBpbnM6IE1hcDxzdHJpbmcsIFBsYXllck5vZGVQaW4+LFxuICAgIHNlbGVjdGVkTm9kZUlkOiBzdHJpbmcgfCBudWxsLFxuICAgIGFuaW1hdGVNdXRhdGlvbiA9IGZhbHNlXG4gICk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudENhc2UgPSB0cmFpdENhc2U7XG4gICAgdGhpcy5jdXJyZW50VmFyaWFudCA9IHZhcmlhbnQ7XG4gICAgdGhpcy5waW5zID0gcGlucztcbiAgICB0aGlzLnNlbGVjdGVkTm9kZUlkID0gc2VsZWN0ZWROb2RlSWQ7XG4gICAgdGhpcy52ZWlsZWRTZXQuY2xlYXIoKTtcbiAgICB0aGlzLnJlc2h1ZmZsZVRpbWVyID0gdGhpcy5yZXNodWZmbGVEdXJhdGlvbjtcblxuICAgIGZvciAoY29uc3QgbiBvZiB2YXJpYW50Lm5vZGVzKSB7XG4gICAgICBpZiAobi5zdGFydHNWZWlsZWQpIHtcbiAgICAgICAgdGhpcy52ZWlsZWRTZXQuYWRkKG4uaWQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucmVidWlsZFBvcnRyYWl0Tm9kZXMoYW5pbWF0ZU11dGF0aW9uKTtcbiAgICB0aGlzLmxheW91dEJvYXJkKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0U2VsZWN0ZWROb2RlKG5vZGVJZDogc3RyaW5nIHwgbnVsbCk6IHZvaWQge1xuICAgIHRoaXMuc2VsZWN0ZWROb2RlSWQgPSBub2RlSWQ7XG4gICAgdGhpcy5yZWZyZXNoTm9kZVZpc3VhbFN0YXRlcygpO1xuICAgIHRoaXMuZHJhd0xpbmVhZ2VUaHJlYWRzKCk7XG4gIH1cblxuICBwdWJsaWMgaXNOb2RlVmVpbGVkKG5vZGVJZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgY29uc3QgcGluID0gdGhpcy5waW5zLmdldChub2RlSWQpO1xuICAgIGlmIChwaW4/Lm1hbnVhbGx5VW52ZWlsZWQpIHJldHVybiBmYWxzZTtcbiAgICByZXR1cm4gdGhpcy52ZWlsZWRTZXQuaGFzKG5vZGVJZCk7XG4gIH1cblxuICBwdWJsaWMgdW52ZWlsTm9kZShub2RlSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHBpbiA9IHRoaXMucGlucy5nZXQobm9kZUlkKSA/PyB7XG4gICAgICBnZW5vdHlwZVRhZzogbnVsbCxcbiAgICAgIG1hcmtlZENhcnJpZXI6IGZhbHNlLFxuICAgICAgbWFudWFsbHlVbnZlaWxlZDogZmFsc2UsXG4gICAgfTtcbiAgICBwaW4ubWFudWFsbHlVbnZlaWxlZCA9IHRydWU7XG4gICAgdGhpcy5waW5zLnNldChub2RlSWQsIHBpbik7XG4gICAgdGhpcy52ZWlsZWRTZXQuZGVsZXRlKG5vZGVJZCk7XG4gICAgdGhpcy5yZWZyZXNoTm9kZVZpc3VhbFN0YXRlcygpO1xuXG4gICAgY29uc3QgdmlzID0gdGhpcy5ub2RlVmlzdWFscy5nZXQobm9kZUlkKTtcbiAgICBpZiAodmlzKSB7XG4gICAgICB0aGlzLnNwYXduR29sZGVuU3BhcmsodmlzLnNjcmVlblgsIHZpcy5zY3JlZW5ZLCAxMik7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlZnJlc2hQaW5zKHBpbnM6IE1hcDxzdHJpbmcsIFBsYXllck5vZGVQaW4+LCBidXJzdE5vZGVJZD86IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMucGlucyA9IHBpbnM7XG4gICAgdGhpcy5yZWZyZXNoTm9kZVZpc3VhbFN0YXRlcygpO1xuICAgIGlmIChidXJzdE5vZGVJZCkge1xuICAgICAgY29uc3QgdmlzID0gdGhpcy5ub2RlVmlzdWFscy5nZXQoYnVyc3ROb2RlSWQpO1xuICAgICAgaWYgKHZpcykge1xuICAgICAgICB0aGlzLnNwYXduR29sZGVuU3BhcmsodmlzLnNjcmVlblgsIHZpcy5zY3JlZW5ZICsgMjYsIDgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8qKiBQZXJpb2RpY2FsbHkgcmVzaHVmZmxlcyB3aGljaCBlbGlnaWJsZSBoaWRkZW4gbm9kZXMgYXJlIHZlaWxlZCAqL1xuICBwdWJsaWMgcGVyZm9ybUNsdWVSZXNodWZmbGUoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN1cnJlbnRWYXJpYW50KSByZXR1cm47XG4gICAgY29uc3QgZWxpZ2libGUgPSB0aGlzLmN1cnJlbnRWYXJpYW50Lm5vZGVzLmZpbHRlcihcbiAgICAgIChuKSA9PiBuLmNhbkJlVmVpbGVkICYmICFuLmlzVGFyZ2V0ICYmICF0aGlzLnBpbnMuZ2V0KG4uaWQpPy5tYW51YWxseVVudmVpbGVkXG4gICAgKTtcbiAgICBpZiAoZWxpZ2libGUubGVuZ3RoIDwgMikge1xuICAgICAgdGhpcy5yZXNodWZmbGVUaW1lciA9IHRoaXMucmVzaHVmZmxlRHVyYXRpb247XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gUm90YXRlIHZlaWwgdG8gYSBkaWZmZXJlbnQgc3Vic2V0IG9mIDEtMiBlbGlnaWJsZSBub2Rlc1xuICAgIGNvbnN0IHByZXZpb3VzbHlWZWlsZWQgPSBuZXcgU2V0KHRoaXMudmVpbGVkU2V0KTtcbiAgICB0aGlzLnZlaWxlZFNldC5jbGVhcigpO1xuXG4gICAgY29uc3QgdW5wcmV2aW91c2x5ID0gZWxpZ2libGUuZmlsdGVyKChuKSA9PiAhcHJldmlvdXNseVZlaWxlZC5oYXMobi5pZCkpO1xuICAgIGNvbnN0IHBpY2tQb29sID0gdW5wcmV2aW91c2x5Lmxlbmd0aCA+IDAgPyB1bnByZXZpb3VzbHkgOiBlbGlnaWJsZTtcbiAgICBjb25zdCBjaG9zZW4gPSBwaWNrUG9vbFtNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBwaWNrUG9vbC5sZW5ndGgpXTtcbiAgICB0aGlzLnZlaWxlZFNldC5hZGQoY2hvc2VuLmlkKTtcblxuICAgIC8vIE9wdGlvbmFsbHkgdmVpbCBhIHNlY29uZCBkaXN0aW5jdCBlbGlnaWJsZSBub2RlIGlmIDMrIGV4aXN0XG4gICAgaWYgKGVsaWdpYmxlLmxlbmd0aCA+PSAzKSB7XG4gICAgICBjb25zdCBvdGhlcnMgPSBlbGlnaWJsZS5maWx0ZXIoKG4pID0+IG4uaWQgIT09IGNob3Nlbi5pZCk7XG4gICAgICBjb25zdCBzZWNvbmQgPSBvdGhlcnNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogb3RoZXJzLmxlbmd0aCldO1xuICAgICAgdGhpcy52ZWlsZWRTZXQuYWRkKHNlY29uZC5pZCk7XG4gICAgfVxuXG4gICAgdGhpcy5yZXNodWZmbGVUaW1lciA9IHRoaXMucmVzaHVmZmxlRHVyYXRpb247XG4gICAgdGhpcy5yZWZyZXNoTm9kZVZpc3VhbFN0YXRlcygpO1xuXG4gICAgLy8gU3VidGxlIGdvbGRlbiBzaGltbWVyIG9uIGNoYW5nZWQgbm9kZXNcbiAgICBmb3IgKGNvbnN0IG4gb2YgZWxpZ2libGUpIHtcbiAgICAgIGNvbnN0IHZpcyA9IHRoaXMubm9kZVZpc3VhbHMuZ2V0KG4uaWQpO1xuICAgICAgaWYgKHZpcykge1xuICAgICAgICB0aGlzLnNwYXduR29sZGVuU3BhcmsodmlzLnNjcmVlblgsIHZpcy5zY3JlZW5ZLCA3KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVNvbHZlZENlbGVicmF0aW9uKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdXJyZW50VmFyaWFudCkgcmV0dXJuO1xuICAgIGNvbnN0IHRhcmdldFZpcyA9IHRoaXMubm9kZVZpc3VhbHMuZ2V0KHRoaXMuY3VycmVudFZhcmlhbnQudGFyZ2V0Tm9kZUlkKTtcbiAgICBpZiAodGFyZ2V0VmlzKSB7XG4gICAgICB0aGlzLnNwYXduR29sZGVuU3BhcmsodGFyZ2V0VmlzLnNjcmVlblgsIHRhcmdldFZpcy5zY3JlZW5ZLCAyOCk7XG4gICAgfVxuICAgIGZvciAoY29uc3QgdmlzIG9mIHRoaXMubm9kZVZpc3VhbHMudmFsdWVzKCkpIHtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHZpcy5jb250YWluZXIsXG4gICAgICAgIHNjYWxlWDogdmlzLmJhc2VTY2FsZSAqIDEuMDcsXG4gICAgICAgIHNjYWxlWTogdmlzLmJhc2VTY2FsZSAqIDEuMDcsXG4gICAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICAgIHlveW86IHRydWUsXG4gICAgICAgIGVhc2U6ICdTaW5lLmVhc2VJbk91dCcsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheU11dGF0aW9uUHVsc2UoKTogdm9pZCB7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uZmxhc2goMzIwLCAxNDUsIDQyLCA0NiwgZmFsc2UpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDIyMCwgMC4wMDQpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0U2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5hbmltVGltZSArPSBkdFNlY29uZHM7XG5cbiAgICAvLyBEcmlmdCBkdXN0IG1vdGVzXG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLmR1c3RNb3Rlcykge1xuICAgICAgbS5zcHJpdGUueCArPSBtLnZ4ICogZHRTZWNvbmRzO1xuICAgICAgbS5zcHJpdGUueSArPSBtLnZ5ICogZHRTZWNvbmRzO1xuICAgICAgbS5zcHJpdGUuYWxwaGEgPSBtLmJhc2VBbHBoYSAqICgwLjY1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAxLjggKyBtLnBoYXNlKSk7XG4gICAgICBpZiAobS5zcHJpdGUueSA8IC04KSB7XG4gICAgICAgIG0uc3ByaXRlLnkgPSBoICsgODtcbiAgICAgICAgbS5zcHJpdGUueCA9IFBoYXNlci5NYXRoLkJldHdlZW4oMCwgTWF0aC5tYXgoMTAsIHcpKTtcbiAgICAgIH1cbiAgICAgIGlmIChtLnNwcml0ZS54IDwgLTgpIG0uc3ByaXRlLnggPSB3ICsgODtcbiAgICAgIGlmIChtLnNwcml0ZS54ID4gdyArIDgpIG0uc3ByaXRlLnggPSAtODtcbiAgICB9XG5cbiAgICAvLyBQdWxzZSB0YXJnZXQgcmluZyAmIHZlaWxlZCBzaHJvdWRcbiAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAzLjQpO1xuICAgIGZvciAoY29uc3QgdmlzIG9mIHRoaXMubm9kZVZpc3VhbHMudmFsdWVzKCkpIHtcbiAgICAgIGlmICh2aXMubm9kZS5pc1RhcmdldCkge1xuICAgICAgICB2aXMudGFyZ2V0UmluZy5zZXRBbHBoYSgwLjU1ICsgMC40NSAqIHB1bHNlKTtcbiAgICAgIH1cbiAgICAgIGlmICh2aXMudmVpbFNwcml0ZS52aXNpYmxlKSB7XG4gICAgICAgIHZpcy52ZWlsU3ByaXRlLnNldFNjYWxlKDAuOTUgKyAwLjAyNSAqIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAyLjIpKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBSZWRyYXcgZ2xvd2luZyB0aHJlYWRzIGZvciBzdWJ0bGUgdHJhdmVsbGluZyBnb2xkZW4gc2hpbW1lclxuICAgIGlmICh0aGlzLmN1cnJlbnRWYXJpYW50KSB7XG4gICAgICB0aGlzLmRyYXdMaW5lYWdlVGhyZWFkcygpO1xuICAgIH1cblxuICAgIC8vIFBlcmlvZGljIGNsdWUgcmVzaHVmZmxlIGNvdW50ZG93blxuICAgIGlmICh0aGlzLnJlc2h1ZmZsZUFjdGl2ZSkge1xuICAgICAgdGhpcy5yZXNodWZmbGVUaW1lciAtPSBkdFNlY29uZHM7XG4gICAgICBpZiAodGhpcy5yZXNodWZmbGVUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMucGVyZm9ybUNsdWVSZXNodWZmbGUoKTtcbiAgICAgICAgdGhpcy5ob29rcz8ub25BdXRvUmVzaHVmZmxlKCk7XG4gICAgICB9XG4gICAgICB0aGlzLmhvb2tzPy5vblJlc2h1ZmZsZVRpY2soTWF0aC5tYXgoMCwgdGhpcy5yZXNodWZmbGVUaW1lciAvIHRoaXMucmVzaHVmZmxlRHVyYXRpb24pKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhIC8gMTAwMCk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRQb3J0cmFpdE5vZGVzKGFuaW1hdGVNdXRhdGlvbjogYm9vbGVhbik6IHZvaWQge1xuICAgIGZvciAoY29uc3QgdmlzIG9mIHRoaXMubm9kZVZpc3VhbHMudmFsdWVzKCkpIHtcbiAgICAgIHZpcy5jb250YWluZXIuZGVzdHJveSh0cnVlKTtcbiAgICB9XG4gICAgdGhpcy5ub2RlVmlzdWFscy5jbGVhcigpO1xuXG4gICAgaWYgKCF0aGlzLmN1cnJlbnRWYXJpYW50KSByZXR1cm47XG5cbiAgICBmb3IgKGNvbnN0IG5vZGUgb2YgdGhpcy5jdXJyZW50VmFyaWFudC5ub2Rlcykge1xuICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEwKTtcblxuICAgICAgLy8gMS4gU2VsZWN0aW9uICYgVGFyZ2V0IGhhbG8gcmluZ3MgYmVoaW5kIGZyYW1lXG4gICAgICBjb25zdCB0YXJnZXRSaW5nID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IHNlbGVjdFJpbmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgICAvLyAyLiBPcm5hdGUgVmljdG9yaWFuIGZyYW1lIChjaXJjbGUgPSBmZW1hbGUsIHNxdWFyZSA9IG1hbGUpXG4gICAgICBjb25zdCBmcmFtZUtleSA9IG5vZGUuc2V4ID09PSAnZmVtYWxlJyA/ICdmcmFtZV9mZW1hbGUnIDogJ2ZyYW1lX21hbGUnO1xuICAgICAgY29uc3QgZnJhbWVTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCBmcmFtZUtleSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgICAgLy8gMy4gUGhlbm90eXBlIHNoYWRpbmcgZmlsbCBpbnNpZGUgdGhlIHBhcmNobWVudCB3aW5kb3dcbiAgICAgIGNvbnN0IHNoYWRlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgICAgLy8gNC4gQ2FtZW8gYnVzdCBwb3J0cmFpdCBpbnNpZGUgdGhlIGZyYW1lXG4gICAgICAvLyBJbiBwb3J0cmFpdHNfc2hlZXRfNHgyICg1MTJ4NTEyIGNlbGxzKSwgdGhlIGJ1c3QgaXMgYm90dG9tLWNlbnRlciBhbmNob3JlZCAoeTB+MjU0Li41MDgpXG4gICAgICBjb25zdCBwb3J0cmFpdFNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSgwLCA4LCAncG9ydHJhaXRzX3NoZWV0Jywgbm9kZS5wb3J0cmFpdEZyYW1lKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC43OClcbiAgICAgICAgLnNldFNjYWxlKDAuMzkpO1xuXG4gICAgICAvLyA1LiBWZWlsZWQgdmVsdmV0IG15c3Rlcnkgc2hyb3VkXG4gICAgICBjb25zdCB2ZWlsU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgNCwgJ3BvcnRyYWl0X3ZlaWxlZCcpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0U2NhbGUoMC45NSk7XG5cbiAgICAgIC8vIDYuIElEIGJhZGdlIGF0IHRvcC1sZWZ0IG9mIGZyYW1lXG4gICAgICBjb25zdCBpZEJhZGdlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIC0xMTIsIG5vZGUuaWQsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzI0cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2Y0ZTdjOCcsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzE5MjkyMCcsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiA4LCB5OiAyIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgICAvLyA3LiBDcmlzcCBwYXJjaG1lbnQgZ2Vub3R5cGUgdGFnIHBpbm5lZCBiZWxvdyB0aGUgZnJhbWVcbiAgICAgIGNvbnN0IHRhZ0JnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IHRhZ1RleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAxMjgsICcnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcyNnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyMyMzE4MTEnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgICAgY29uc3QgY2hpbGRyZW46IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0W10gPSBbXG4gICAgICAgIHRhcmdldFJpbmcsXG4gICAgICAgIHNlbGVjdFJpbmcsXG4gICAgICAgIGZyYW1lU3ByaXRlLFxuICAgICAgICBzaGFkZUdmeCxcbiAgICAgICAgcG9ydHJhaXRTcHJpdGUsXG4gICAgICAgIHZlaWxTcHJpdGUsXG4gICAgICAgIGlkQmFkZ2VUZXh0LFxuICAgICAgICB0YWdCZyxcbiAgICAgICAgdGFnVGV4dCxcbiAgICAgIF07XG5cbiAgICAgIGxldCB0YXJnZXRCYW5uZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0IHwgdW5kZWZpbmVkO1xuICAgICAgaWYgKG5vZGUuaXNUYXJnZXQpIHtcbiAgICAgICAgdGFyZ2V0QmFubmVyID0gdGhpcy5hZGRcbiAgICAgICAgICAudGV4dCgwLCAtMTQ0LCAnXHUyNjA1IFRBUkdFVCBcdTI2MDUnLCB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICAgIGZvbnRTaXplOiAnMjJweCcsXG4gICAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICAgIGNvbG9yOiAnI2ZmZjRkMicsXG4gICAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjOGYyMjI5JyxcbiAgICAgICAgICAgIHBhZGRpbmc6IHsgeDogMTAsIHk6IDIgfSxcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgICAgICBjaGlsZHJlbi5wdXNoKHRhcmdldEJhbm5lcik7XG4gICAgICB9XG5cbiAgICAgIGNvbnRhaW5lci5hZGQoY2hpbGRyZW4pO1xuXG4gICAgICAvLyBJbnRlcmFjdGl2ZSBoaXQgYXJlYSAoZ2VuZXJvdXMgZm9yIHRvdWNoICYgbW91c2UpXG4gICAgICBjb25zdCBoaXRSZWN0ID0gbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgtMTIwLCAtMTIwLCAyNDAsIDI1MCk7XG4gICAgICBjb250YWluZXIuc2V0SW50ZXJhY3RpdmUoaGl0UmVjdCwgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zKTtcbiAgICAgIGlmIChjb250YWluZXIuaW5wdXQpIHtcbiAgICAgICAgY29udGFpbmVyLmlucHV0LmN1cnNvciA9ICdwb2ludGVyJztcbiAgICAgIH1cblxuICAgICAgY29udGFpbmVyLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgICAgdGhpcy5ob3ZlcmVkTm9kZUlkID0gbm9kZS5pZDtcbiAgICAgICAgdGhpcy5kcmF3TGluZWFnZVRocmVhZHMoKTtcbiAgICAgIH0pO1xuICAgICAgY29udGFpbmVyLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5ob3ZlcmVkTm9kZUlkID09PSBub2RlLmlkKSB7XG4gICAgICAgICAgdGhpcy5ob3ZlcmVkTm9kZUlkID0gbnVsbDtcbiAgICAgICAgICB0aGlzLmRyYXdMaW5lYWdlVGhyZWFkcygpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICAgIGNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuaG9va3M/Lm9uU2VsZWN0Tm9kZShub2RlLmlkKTtcbiAgICAgIH0pO1xuXG4gICAgICBjb25zdCB2aXM6IE5vZGVWaXN1YWwgPSB7XG4gICAgICAgIG5vZGUsXG4gICAgICAgIGNvbnRhaW5lcixcbiAgICAgICAgc2NyZWVuWDogMCxcbiAgICAgICAgc2NyZWVuWTogMCxcbiAgICAgICAgYmFzZVNjYWxlOiAwLjQsXG4gICAgICAgIGZyYW1lU3ByaXRlLFxuICAgICAgICBwb3J0cmFpdFNwcml0ZSxcbiAgICAgICAgc2hhZGVHZngsXG4gICAgICAgIHZlaWxTcHJpdGUsXG4gICAgICAgIHRhcmdldFJpbmcsXG4gICAgICAgIHNlbGVjdFJpbmcsXG4gICAgICAgIHRhZ0JnLFxuICAgICAgICB0YWdUZXh0LFxuICAgICAgICBpZEJhZGdlVGV4dCxcbiAgICAgICAgdGFyZ2V0QmFubmVyLFxuICAgICAgfTtcbiAgICAgIHRoaXMubm9kZVZpc3VhbHMuc2V0KG5vZGUuaWQsIHZpcyk7XG5cbiAgICAgIGlmIChhbmltYXRlTXV0YXRpb24pIHtcbiAgICAgICAgY29udGFpbmVyLnNldEFscGhhKDApO1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IGNvbnRhaW5lcixcbiAgICAgICAgICBhbHBoYTogMSxcbiAgICAgICAgICBkdXJhdGlvbjogMzgwLFxuICAgICAgICAgIGRlbGF5OiBub2RlLmdlbmVyYXRpb24gKiA2NSxcbiAgICAgICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5yZWZyZXNoTm9kZVZpc3VhbFN0YXRlcygpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoTm9kZVZpc3VhbFN0YXRlcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHZpcyBvZiB0aGlzLm5vZGVWaXN1YWxzLnZhbHVlcygpKSB7XG4gICAgICBjb25zdCB7IG5vZGUsIHNoYWRlR2Z4LCBwb3J0cmFpdFNwcml0ZSwgdmVpbFNwcml0ZSwgdGFyZ2V0UmluZywgc2VsZWN0UmluZywgdGFnQmcsIHRhZ1RleHQgfSA9XG4gICAgICAgIHZpcztcbiAgICAgIGNvbnN0IHZlaWxlZCA9IHRoaXMuaXNOb2RlVmVpbGVkKG5vZGUuaWQpO1xuICAgICAgY29uc3QgcGluID0gdGhpcy5waW5zLmdldChub2RlLmlkKTtcbiAgICAgIGNvbnN0IGlzVGFyZ2V0SGlkZGVuID0gQm9vbGVhbihub2RlLmlzVGFyZ2V0ICYmIG5vZGUuaGlkZVRhcmdldFBoZW5vdHlwZSk7XG5cbiAgICAgIC8vIFZlaWxlZCBzaHJvdWQgdmlzaWJpbGl0eVxuICAgICAgdmVpbFNwcml0ZS5zZXRWaXNpYmxlKHZlaWxlZCB8fCBpc1RhcmdldEhpZGRlbik7XG4gICAgICBwb3J0cmFpdFNwcml0ZS5zZXRWaXNpYmxlKCF2ZWlsZWQgJiYgIWlzVGFyZ2V0SGlkZGVuKTtcblxuICAgICAgLy8gUGhlbm90eXBlIHNoYWRpbmcgaW5zaWRlIGZyYW1lIChjbGFzc2ljIFBlZGlncmVlIHNoYWRlZCB2cyB1bnNoYWRlZCArIGNhcnJpZXIgaGFsZi1zaGFkZSlcbiAgICAgIHNoYWRlR2Z4LmNsZWFyKCk7XG4gICAgICBpZiAoIXZlaWxlZCAmJiAhaXNUYXJnZXRIaWRkZW4pIHtcbiAgICAgICAgaWYgKG5vZGUuYWZmZWN0ZWQpIHtcbiAgICAgICAgICAvLyBSaWNoIGNyaW1zb24tYnVyZ3VuZHkgcGVkaWdyZWUgc2hhZGluZ1xuICAgICAgICAgIHNoYWRlR2Z4LmZpbGxTdHlsZSgweDdjMWMyNCwgMC44Nik7XG4gICAgICAgICAgaWYgKG5vZGUuc2V4ID09PSAnZmVtYWxlJykge1xuICAgICAgICAgICAgc2hhZGVHZnguZmlsbENpcmNsZSgwLCA1LCA3Myk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHNoYWRlR2Z4LmZpbGxSZWN0KC03NCwgLTY5LCAxNDgsIDE0OCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHBvcnRyYWl0U3ByaXRlLnNldFRpbnQoMHhmZmQ1ZDgpO1xuICAgICAgICAgIHBvcnRyYWl0U3ByaXRlLnNldEFscGhhKDAuOTIpO1xuICAgICAgICB9IGVsc2UgaWYgKHBpbj8ubWFya2VkQ2Fycmllcikge1xuICAgICAgICAgIC8vIENsYXNzaWMgaGFsZi1zaGFkZWQgY2FycmllciBpbmRpY2F0b3JcbiAgICAgICAgICBzaGFkZUdmeC5maWxsU3R5bGUoMHg4YzI0MmMsIDAuNjIpO1xuICAgICAgICAgIGlmIChub2RlLnNleCA9PT0gJ2ZlbWFsZScpIHtcbiAgICAgICAgICAgIHNoYWRlR2Z4LnNsaWNlKDAsIDUsIDczLCBQaGFzZXIuTWF0aC5EZWdUb1JhZCg5MCksIFBoYXNlci5NYXRoLkRlZ1RvUmFkKDI3MCksIGZhbHNlKTtcbiAgICAgICAgICAgIHNoYWRlR2Z4LmZpbGxQYXRoKCk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHNoYWRlR2Z4LmZpbGxSZWN0KC03NCwgLTY5LCA3NCwgMTQ4KTtcbiAgICAgICAgICB9XG4gICAgICAgICAgcG9ydHJhaXRTcHJpdGUuY2xlYXJUaW50KCk7XG4gICAgICAgICAgcG9ydHJhaXRTcHJpdGUuc2V0QWxwaGEoMC45Nik7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcG9ydHJhaXRTcHJpdGUuY2xlYXJUaW50KCk7XG4gICAgICAgICAgcG9ydHJhaXRTcHJpdGUuc2V0QWxwaGEoMC45Nik7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gVGFyZ2V0IGdvbGRlbiBoYWxvXG4gICAgICB0YXJnZXRSaW5nLmNsZWFyKCk7XG4gICAgICBpZiAobm9kZS5pc1RhcmdldCkge1xuICAgICAgICB0YXJnZXRSaW5nLmxpbmVTdHlsZSgxMCwgMHhmNmNmNzQsIDAuOTUpO1xuICAgICAgICBpZiAobm9kZS5zZXggPT09ICdmZW1hbGUnKSB7XG4gICAgICAgICAgdGFyZ2V0UmluZy5zdHJva2VDaXJjbGUoMCwgNCwgMTI2KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0YXJnZXRSaW5nLnN0cm9rZVJvdW5kZWRSZWN0KC0xMjQsIC0xMTgsIDI0OCwgMjQ0LCAxNCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gU2VsZWN0ZWQgaGlnaGxpZ2h0IHJpbmdcbiAgICAgIHNlbGVjdFJpbmcuY2xlYXIoKTtcbiAgICAgIGlmICh0aGlzLnNlbGVjdGVkTm9kZUlkID09PSBub2RlLmlkKSB7XG4gICAgICAgIHNlbGVjdFJpbmcubGluZVN0eWxlKDgsIDB4ZmZmMGJlLCAxKTtcbiAgICAgICAgaWYgKG5vZGUuc2V4ID09PSAnZmVtYWxlJykge1xuICAgICAgICAgIHNlbGVjdFJpbmcuc3Ryb2tlQ2lyY2xlKDAsIDQsIDEzNik7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZWN0UmluZy5zdHJva2VSb3VuZGVkUmVjdCgtMTMyLCAtMTI2LCAyNjQsIDI2MCwgMTYpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIENyaXNwIHBpbm5lZCBwYXJjaG1lbnQgZ2Vub3R5cGUgdGFnIGJlbG93IHBvcnRyYWl0XG4gICAgICB0YWdCZy5jbGVhcigpO1xuICAgICAgY29uc3QgbGFiZWxTdHIgPSBwaW4/Lmdlbm90eXBlVGFnXG4gICAgICAgID8gcGluLmdlbm90eXBlVGFnXG4gICAgICAgIDogcGluPy5tYXJrZWRDYXJyaWVyXG4gICAgICAgICAgPyAnQ2FycmllcidcbiAgICAgICAgICA6ICcnO1xuICAgICAgaWYgKGxhYmVsU3RyKSB7XG4gICAgICAgIHRhZ1RleHQuc2V0VGV4dChsYWJlbFN0cikuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgY29uc3QgcGFkVyA9IE1hdGgubWF4KDg4LCB0YWdUZXh0LndpZHRoICsgMjYpO1xuICAgICAgICBjb25zdCBwYWRIID0gMzg7XG4gICAgICAgIHRhZ0JnLmZpbGxTdHlsZSgweGY1ZTljZCwgMC45OCk7XG4gICAgICAgIHRhZ0JnLmZpbGxSb3VuZGVkUmVjdCgtcGFkVyAvIDIsIDEyOCAtIHBhZEggLyAyLCBwYWRXLCBwYWRILCA2KTtcbiAgICAgICAgdGFnQmcubGluZVN0eWxlKDMsIDB4OWI3NDMzLCAxKTtcbiAgICAgICAgdGFnQmcuc3Ryb2tlUm91bmRlZFJlY3QoLXBhZFcgLyAyLCAxMjggLSBwYWRIIC8gMiwgcGFkVywgcGFkSCwgNik7XG4gICAgICAgIC8vIExpdHRsZSBicmFzcyBwaW4gZG90IGF0IHRvcCBjZW50ZXIgb2YgcGFyY2htZW50IHRhZ1xuICAgICAgICB0YWdCZy5maWxsU3R5bGUoMHhkOWFlNTIsIDEpO1xuICAgICAgICB0YWdCZy5maWxsQ2lyY2xlKDAsIDEyOCAtIHBhZEggLyAyICsgMiwgNSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0YWdUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0Qm9hcmQoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGlmICh3IDw9IDAgfHwgaCA8PSAwKSByZXR1cm47XG5cbiAgICAvLyBDb3Zlci1zY2FsZSB0aGUgcGFybG9yIGJhY2tkcm9wXG4gICAgaWYgKHRoaXMuYmdJbWFnZSAmJiB0aGlzLmJnSW1hZ2UudGV4dHVyZS5rZXkgPT09ICdwYXJsb3JfYm9hcmQnKSB7XG4gICAgICBjb25zdCB0ZXhXID0gdGhpcy5iZ0ltYWdlLndpZHRoIHx8IDIwNDg7XG4gICAgICBjb25zdCB0ZXhIID0gdGhpcy5iZ0ltYWdlLmhlaWdodCB8fCAxMDI0O1xuICAgICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heCh3IC8gdGV4VywgaCAvIHRleEgpO1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2NhbGUoc2NhbGUpO1xuICAgIH1cblxuICAgIC8vIFVzYWJsZSBwbGF5ZmllbGQgYm94IChjbGVhciBvZiB0b3AgSFVELCByaWdodCBEb3NzaWVyLCBhbmQgYm90dG9tIGxlZ2VuZClcbiAgICBjb25zdCBwYWRMZWZ0ID0gTWF0aC5tYXgoNDYsIHcgKiAwLjA0NSk7XG4gICAgY29uc3QgcGFkUmlnaHQgPSB0aGlzLmJvYXJkSW5zZXRSaWdodCArIDI0O1xuICAgIGNvbnN0IHBhZFRvcCA9IHRoaXMuYm9hcmRJbnNldFRvcCArIDMwO1xuICAgIGNvbnN0IHBhZEJvdHRvbSA9IDQ2O1xuXG4gICAgY29uc3QgYm9hcmRXID0gTWF0aC5tYXgoMjQwLCB3IC0gcGFkTGVmdCAtIHBhZFJpZ2h0KTtcbiAgICBjb25zdCBib2FyZEggPSBNYXRoLm1heCgyMjAsIGggLSBwYWRUb3AgLSBwYWRCb3R0b20pO1xuXG4gICAgY29uc3Qgcm93WSA9IFtcbiAgICAgIHBhZFRvcCArIGJvYXJkSCAqIDAuMTEsXG4gICAgICBwYWRUb3AgKyBib2FyZEggKiAwLjM3LFxuICAgICAgcGFkVG9wICsgYm9hcmRIICogMC42MyxcbiAgICAgIHBhZFRvcCArIGJvYXJkSCAqIDAuODksXG4gICAgXTtcblxuICAgIC8vIFBvc2l0aW9uIFJvbWFuIG51bWVyYWwgZ2VuZXJhdGlvbiBsYWJlbHNcbiAgICBjb25zdCBsYWJlbFggPSBNYXRoLm1heCgyMCwgcGFkTGVmdCAqIDAuNTIpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5nZW5MYWJlbHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIHRoaXMuZ2VuTGFiZWxzW2ldLnNldFBvc2l0aW9uKGxhYmVsWCwgcm93WVtpXSk7XG4gICAgICB0aGlzLmdlbkxhYmVsc1tpXS5zZXRGb250U2l6ZShoIDwgNDYwID8gJzE1cHgnIDogJzIwcHgnKTtcbiAgICB9XG5cbiAgICAvLyBDb21wdXRlIHVuaWZvcm0gcG9ydHJhaXQgc2NhbGUgZnJvbSBhdmFpbGFibGUgY2VsbCBzcGFjaW5nXG4gICAgY29uc3Qgcm93U3BhY2luZyA9IGJvYXJkSCAqIDAuMjU1O1xuICAgIGNvbnN0IGNvbFNwYWNpbmcgPSBib2FyZFcgKiAwLjIxO1xuICAgIGNvbnN0IHRhcmdldFNpemUgPSBNYXRoLm1pbihyb3dTcGFjaW5nICogMC43NCwgY29sU3BhY2luZyAqIDAuNzYsIDEwOCk7XG4gICAgY29uc3QgYmFzZVNjYWxlID0gTWF0aC5tYXgoMC4yMiwgTWF0aC5taW4oMC40NCwgdGFyZ2V0U2l6ZSAvIDI1NikpO1xuXG4gICAgZm9yIChjb25zdCB2aXMgb2YgdGhpcy5ub2RlVmlzdWFscy52YWx1ZXMoKSkge1xuICAgICAgY29uc3QgZ3ggPSBwYWRMZWZ0ICsgdmlzLm5vZGUueE5vcm0gKiBib2FyZFc7XG4gICAgICBjb25zdCBneSA9IHJvd1lbdmlzLm5vZGUuZ2VuZXJhdGlvbiAtIDFdO1xuICAgICAgdmlzLnNjcmVlblggPSBneDtcbiAgICAgIHZpcy5zY3JlZW5ZID0gZ3k7XG4gICAgICB2aXMuYmFzZVNjYWxlID0gYmFzZVNjYWxlO1xuICAgICAgdmlzLmNvbnRhaW5lci5zZXRQb3NpdGlvbihneCwgZ3kpLnNldFNjYWxlKGJhc2VTY2FsZSk7XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3TGluZWFnZVRocmVhZHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0xpbmVhZ2VUaHJlYWRzKCk6IHZvaWQge1xuICAgIHRoaXMudGhyZWFkc0dmeC5jbGVhcigpO1xuICAgIHRoaXMuZ2xvd1RocmVhZHNHZnguY2xlYXIoKTtcblxuICAgIGlmICghdGhpcy5jdXJyZW50VmFyaWFudCkgcmV0dXJuO1xuXG4gICAgY29uc3QgYWN0aXZlSWQgPSB0aGlzLmhvdmVyZWROb2RlSWQgPz8gdGhpcy5zZWxlY3RlZE5vZGVJZDtcbiAgICBjb25zdCBwdWxzZUFscGhhID0gMC41NSArIDAuMzUgKiBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogNC4yKTtcblxuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLmN1cnJlbnRWYXJpYW50Lm1hcnJpYWdlcykge1xuICAgICAgY29uc3QgYSA9IHRoaXMubm9kZVZpc3VhbHMuZ2V0KG0ucGFydG5lckEpO1xuICAgICAgY29uc3QgYiA9IHRoaXMubm9kZVZpc3VhbHMuZ2V0KG0ucGFydG5lckIpO1xuICAgICAgaWYgKCFhIHx8ICFiKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgaXNIaWdobGlnaHRlZCA9XG4gICAgICAgIGFjdGl2ZUlkICE9PSBudWxsICYmXG4gICAgICAgIChhY3RpdmVJZCA9PT0gbS5wYXJ0bmVyQSB8fCBhY3RpdmVJZCA9PT0gbS5wYXJ0bmVyQiB8fCBtLmNoaWxkcmVuLmluY2x1ZGVzKGFjdGl2ZUlkKSk7XG5cbiAgICAgIGNvbnN0IG1pZFggPSAoYS5zY3JlZW5YICsgYi5zY3JlZW5YKSAvIDI7XG4gICAgICBjb25zdCBtaWRZID0gKGEuc2NyZWVuWSArIGIuc2NyZWVuWSkgLyAyO1xuXG4gICAgICAvLyBCYXNlIGdvbGRlbiBtYXJyaWFnZSB0aHJlYWRcbiAgICAgIHRoaXMudGhyZWFkc0dmeC5saW5lU3R5bGUoMywgMHhjNzljNDcsIDAuODUpO1xuICAgICAgdGhpcy50aHJlYWRzR2Z4LmxpbmVCZXR3ZWVuKGEuc2NyZWVuWCwgYS5zY3JlZW5ZLCBiLnNjcmVlblgsIGIuc2NyZWVuWSk7XG5cbiAgICAgIGlmIChpc0hpZ2hsaWdodGVkKSB7XG4gICAgICAgIHRoaXMuZ2xvd1RocmVhZHNHZngubGluZVN0eWxlKDgsIDB4ZjdkNjgwLCAwLjM1ICogcHVsc2VBbHBoYSk7XG4gICAgICAgIHRoaXMuZ2xvd1RocmVhZHNHZngubGluZUJldHdlZW4oYS5zY3JlZW5YLCBhLnNjcmVlblksIGIuc2NyZWVuWCwgYi5zY3JlZW5ZKTtcbiAgICAgICAgdGhpcy5nbG93VGhyZWFkc0dmeC5saW5lU3R5bGUoMy41LCAweGZmZjBiZSwgMC45NSk7XG4gICAgICAgIHRoaXMuZ2xvd1RocmVhZHNHZngubGluZUJldHdlZW4oYS5zY3JlZW5YLCBhLnNjcmVlblksIGIuc2NyZWVuWCwgYi5zY3JlZW5ZKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGVzY2VudCBsaW5lcyB0byBjaGlsZHJlblxuICAgICAgY29uc3QgY2hpbGRWaXMgPSBtLmNoaWxkcmVuXG4gICAgICAgIC5tYXAoKGNpZCkgPT4gdGhpcy5ub2RlVmlzdWFscy5nZXQoY2lkKSlcbiAgICAgICAgLmZpbHRlcigodik6IHYgaXMgTm9kZVZpc3VhbCA9PiBCb29sZWFuKHYpKTtcblxuICAgICAgaWYgKGNoaWxkVmlzLmxlbmd0aCA9PT0gMCkgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGNoaWxkWSA9IGNoaWxkVmlzWzBdLnNjcmVlblk7XG4gICAgICBjb25zdCBiYXJZID0gbWlkWSArIChjaGlsZFkgLSBtaWRZKSAqIDAuNTI7XG5cbiAgICAgIGNvbnN0IG1pbkNoaWxkWCA9IE1hdGgubWluKC4uLmNoaWxkVmlzLm1hcCgoYykgPT4gYy5zY3JlZW5YKSwgbWlkWCk7XG4gICAgICBjb25zdCBtYXhDaGlsZFggPSBNYXRoLm1heCguLi5jaGlsZFZpcy5tYXAoKGMpID0+IGMuc2NyZWVuWCksIG1pZFgpO1xuXG4gICAgICAvLyBWZXJ0aWNhbCBkcm9wIGZyb20gbWFycmlhZ2UgbWlkcG9pbnQgdG8gc2libGluZyBiYXJcbiAgICAgIHRoaXMudGhyZWFkc0dmeC5saW5lU3R5bGUoMi41LCAweGM3OWM0NywgMC44Mik7XG4gICAgICB0aGlzLnRocmVhZHNHZngubGluZUJldHdlZW4obWlkWCwgbWlkWSwgbWlkWCwgYmFyWSk7XG4gICAgICAvLyBIb3Jpem9udGFsIHNpYmxpbmcgYmFyXG4gICAgICB0aGlzLnRocmVhZHNHZngubGluZUJldHdlZW4obWluQ2hpbGRYLCBiYXJZLCBtYXhDaGlsZFgsIGJhclkpO1xuXG4gICAgICBpZiAoaXNIaWdobGlnaHRlZCkge1xuICAgICAgICB0aGlzLmdsb3dUaHJlYWRzR2Z4LmxpbmVTdHlsZSg3LCAweGY3ZDY4MCwgMC4zMiAqIHB1bHNlQWxwaGEpO1xuICAgICAgICB0aGlzLmdsb3dUaHJlYWRzR2Z4LmxpbmVCZXR3ZWVuKG1pZFgsIG1pZFksIG1pZFgsIGJhclkpO1xuICAgICAgICB0aGlzLmdsb3dUaHJlYWRzR2Z4LmxpbmVCZXR3ZWVuKG1pbkNoaWxkWCwgYmFyWSwgbWF4Q2hpbGRYLCBiYXJZKTtcbiAgICAgICAgdGhpcy5nbG93VGhyZWFkc0dmeC5saW5lU3R5bGUoMywgMHhmZmYwYmUsIDAuOTIpO1xuICAgICAgICB0aGlzLmdsb3dUaHJlYWRzR2Z4LmxpbmVCZXR3ZWVuKG1pZFgsIG1pZFksIG1pZFgsIGJhclkpO1xuICAgICAgICB0aGlzLmdsb3dUaHJlYWRzR2Z4LmxpbmVCZXR3ZWVuKG1pbkNoaWxkWCwgYmFyWSwgbWF4Q2hpbGRYLCBiYXJZKTtcbiAgICAgIH1cblxuICAgICAgLy8gVmVydGljYWwgZHJvcHMgdG8gZWFjaCBjaGlsZFxuICAgICAgZm9yIChjb25zdCBjIG9mIGNoaWxkVmlzKSB7XG4gICAgICAgIHRoaXMudGhyZWFkc0dmeC5saW5lU3R5bGUoMi41LCAweGM3OWM0NywgMC44Mik7XG4gICAgICAgIHRoaXMudGhyZWFkc0dmeC5saW5lQmV0d2VlbihjLnNjcmVlblgsIGJhclksIGMuc2NyZWVuWCwgYy5zY3JlZW5ZKTtcblxuICAgICAgICBpZiAoaXNIaWdobGlnaHRlZCkge1xuICAgICAgICAgIHRoaXMuZ2xvd1RocmVhZHNHZngubGluZVN0eWxlKDcsIDB4ZjdkNjgwLCAwLjMyICogcHVsc2VBbHBoYSk7XG4gICAgICAgICAgdGhpcy5nbG93VGhyZWFkc0dmeC5saW5lQmV0d2VlbihjLnNjcmVlblgsIGJhclksIGMuc2NyZWVuWCwgYy5zY3JlZW5ZKTtcbiAgICAgICAgICB0aGlzLmdsb3dUaHJlYWRzR2Z4LmxpbmVTdHlsZSgzLCAweGZmZjBiZSwgMC45Mik7XG4gICAgICAgICAgdGhpcy5nbG93VGhyZWFkc0dmeC5saW5lQmV0d2VlbihjLnNjcmVlblgsIGJhclksIGMuc2NyZWVuWCwgYy5zY3JlZW5ZKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBTbWFsbCBnb2xkZW4ganVuY3Rpb24ga25vdCBhdCBtYXJyaWFnZSBtaWRwb2ludFxuICAgICAgdGhpcy50aHJlYWRzR2Z4LmZpbGxTdHlsZShpc0hpZ2hsaWdodGVkID8gMHhmZmYwYmUgOiAweGUwYjU1YiwgMSk7XG4gICAgICB0aGlzLnRocmVhZHNHZnguZmlsbENpcmNsZShtaWRYLCBtaWRZLCBpc0hpZ2hsaWdodGVkID8gNS41IDogNCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkdvbGRlblNwYXJrKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTAuMjUsIDAuMjUpO1xuICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigyNCwgNjYpO1xuICAgICAgY29uc3Qgc3BhcmsgPSB0aGlzLmFkZFxuICAgICAgICAuY2lyY2xlKHgsIHksIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigyLjIsIDQuMiksIDB4ZjlkZTkyLCAwLjk1KVxuICAgICAgICAuc2V0RGVwdGgoMjApO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogc3BhcmssXG4gICAgICAgIHg6IHggKyBNYXRoLmNvcyhhbmdsZSkgKiBkaXN0LFxuICAgICAgICB5OiB5ICsgTWF0aC5zaW4oYW5nbGUpICogZGlzdCxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIHNjYWxlOiAwLjIsXG4gICAgICAgIGR1cmF0aW9uOiBQaGFzZXIuTWF0aC5CZXR3ZWVuKDM2MCwgNjIwKSxcbiAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBzcGFyay5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBnZXRHZW5vdHlwZU9wdGlvbnNGb3JOb2RlIH0gZnJvbSAnLi4vZGF0YS9jYXNlcyc7XG5pbXBvcnQge1xuICBHYW1lU2NyZWVuLFxuICBQZWRpZ3JlZU5vZGUsXG4gIFBlZGlncmVlVmFyaWFudCxcbiAgUGxheWVyTm9kZVBpbixcbiAgUnVudGltZUdhbWVTdGF0ZSxcbiAgVHJhaXRDYXNlLFxuICBUcmFuc21pc3Npb25Nb2RlLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgRG9zc2llckNhbGxiYWNrcyB7XG4gIG9uU3RhcnRHYW1lOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IHZvaWQ7XG4gIG9uUGluR2Vub3R5cGU6IChub2RlSWQ6IHN0cmluZywgdGFnOiBzdHJpbmcgfCBudWxsKSA9PiB2b2lkO1xuICBvblRvZ2dsZUNhcnJpZXI6IChub2RlSWQ6IHN0cmluZykgPT4gdm9pZDtcbiAgb25VbnZlaWxOb2RlOiAobm9kZUlkOiBzdHJpbmcpID0+IHZvaWQ7XG4gIG9uU2VsZWN0TW9kZTogKG1vZGU6IFRyYW5zbWlzc2lvbk1vZGUpID0+IHZvaWQ7XG4gIG9uU2VsZWN0UHJvYmFiaWxpdHk6IChwcm9iOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uU3VibWl0RGVkdWN0aW9uOiAoKSA9PiB2b2lkO1xuICBvbk1vZGFsTmV4dDogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIERvc3NpZXJVSSB7XG4gIHByaXZhdGUgY2I6IERvc3NpZXJDYWxsYmFja3M7XG5cbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZEJhcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgd29ya3NwYWNlUm93OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRDYXNlTnVtOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRDYXNlVGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZEZpbGVzU2VhbHM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNjb3JlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRSZXNodWZmbGVGaWxsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TdGFydDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBpbnNwZWN0b3JJZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaW5zcGVjdG9yTmFtZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaW5zcGVjdG9yTWV0YTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ2Vub3R5cGVUYWdzRWw6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgbW9kZUJ1dHRvbnM6IEhUTUxCdXR0b25FbGVtZW50W107XG4gIHByaXZhdGUgcHJvYlF1ZXN0aW9uOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwcm9iQnV0dG9uczogSFRNTEJ1dHRvbkVsZW1lbnRbXTtcbiAgcHJpdmF0ZSBidG5TdWJtaXQ6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgbnVkZ2VCYW5uZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG51ZGdlVGV4dDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbnVkZ2VUaW1lcjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSBtb2RhbE92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsU3RhbXA6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsQm9keTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxTdGF0czogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTW9kYWxOZXh0OiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGN1cnJlbnROb2RlSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogRG9zc2llckNhbGxiYWNrcykge1xuICAgIHRoaXMuY2IgPSBjYWxsYmFja3M7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICAgIHRoaXMuaHVkQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1iYXInKSE7XG4gICAgdGhpcy53b3Jrc3BhY2VSb3cgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd29ya3NwYWNlLXJvdycpITtcbiAgICB0aGlzLmh1ZENhc2VOdW0gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWNhc2UtbnVtJykhO1xuICAgIHRoaXMuaHVkQ2FzZVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1jYXNlLXRpdGxlJykhO1xuICAgIHRoaXMuaHVkRmlsZXNTZWFscyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZmlsZXMtc2VhbHMnKSE7XG4gICAgdGhpcy5odWRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gICAgdGhpcy5odWRSZXNodWZmbGVGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1yZXNodWZmbGUtZmlsbCcpITtcbiAgICB0aGlzLmJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5pbnNwZWN0b3JJZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwZWN0b3ItaWQnKSE7XG4gICAgdGhpcy5pbnNwZWN0b3JOYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3BlY3Rvci1uYW1lJykhO1xuICAgIHRoaXMuaW5zcGVjdG9yTWV0YSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwZWN0b3ItbWV0YScpITtcbiAgICB0aGlzLmdlbm90eXBlVGFnc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dlbm90eXBlLXRhZ3MnKSE7XG5cbiAgICB0aGlzLm1vZGVCdXR0b25zID0gQXJyYXkuZnJvbShcbiAgICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoJyNtb2RlLWNob2ljZXMgYnV0dG9uJylcbiAgICApIGFzIEhUTUxCdXR0b25FbGVtZW50W107XG4gICAgdGhpcy5wcm9iUXVlc3Rpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHJvYi1xdWVzdGlvbicpITtcbiAgICB0aGlzLnByb2JCdXR0b25zID0gQXJyYXkuZnJvbShcbiAgICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoJyNwcm9iLWNob2ljZXMgYnV0dG9uJylcbiAgICApIGFzIEhUTUxCdXR0b25FbGVtZW50W107XG4gICAgdGhpcy5idG5TdWJtaXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN1Ym1pdCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5udWRnZUJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdudWRnZS1iYW5uZXInKSE7XG4gICAgdGhpcy5udWRnZVRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbnVkZ2UtdGV4dCcpITtcblxuICAgIHRoaXMubW9kYWxPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLW92ZXJsYXknKSE7XG4gICAgdGhpcy5tb2RhbFN0YW1wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXN0YW1wJykhO1xuICAgIHRoaXMubW9kYWxCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWJvZHknKSE7XG4gICAgdGhpcy5tb2RhbFN0YXRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXN0YXRzJykhO1xuICAgIHRoaXMuYnRuTW9kYWxOZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tb2RhbC1uZXh0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblN0YXJ0R2FtZSgpKTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMudGl0bGVPdmVybGF5KSB7XG4gICAgICAgIHRoaXMuY2Iub25TdGFydEdhbWUoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25Ub2dnbGVNdXRlKCkpO1xuICAgIGNvbnN0IG51ZGdlQ2xvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW51ZGdlLWNsb3NlJyk7XG4gICAgaWYgKG51ZGdlQ2xvc2UpIHtcbiAgICAgIG51ZGdlQ2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhpZGVOdWRnZSgpKTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLm1vZGVCdXR0b25zKSB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IG1vZGUgPSBidG4uZGF0YXNldC5tb2RlIGFzIFRyYW5zbWlzc2lvbk1vZGU7XG4gICAgICAgIGlmIChtb2RlKSB0aGlzLmNiLm9uU2VsZWN0TW9kZShtb2RlKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgYnRuIG9mIHRoaXMucHJvYkJ1dHRvbnMpIHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgcHJvYiA9IE51bWJlcihidG4uZGF0YXNldC5wcm9iKTtcbiAgICAgICAgaWYgKE51bWJlci5pc0Zpbml0ZShwcm9iKSkgdGhpcy5jYi5vblNlbGVjdFByb2JhYmlsaXR5KHByb2IpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5idG5TdWJtaXQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uU3VibWl0RGVkdWN0aW9uKCkpO1xuICAgIHRoaXMuYnRuTW9kYWxOZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbk1vZGFsTmV4dCgpKTtcbiAgfVxuXG4gIHB1YmxpYyBzeW5jU2NyZWVuKHNjcmVlbjogR2FtZVNjcmVlbik6IHZvaWQge1xuICAgIGNvbnN0IGlzVGl0bGUgPSBzY3JlZW4gPT09ICd0aXRsZSc7XG4gICAgY29uc3QgaXNQbGF5aW5nID0gc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgY29uc3QgaXNNb2RhbCA9IHNjcmVlbiA9PT0gJ3NvbHZlZCcgfHwgc2NyZWVuID09PSAnZ2FtZW92ZXInIHx8IHNjcmVlbiA9PT0gJ3ZpY3RvcnknO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzVGl0bGUpO1xuICAgIHRoaXMuaHVkQmFyLmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCAhaXNUaXRsZSk7XG4gICAgdGhpcy53b3Jrc3BhY2VSb3cuY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScsICFpc1RpdGxlKTtcbiAgICB0aGlzLm1vZGFsT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgaXNNb2RhbCk7XG5cbiAgICBpZiAoaXNUaXRsZSB8fCBpc01vZGFsKSB7XG4gICAgICB0aGlzLmhpZGVOdWRnZSgpO1xuICAgIH1cbiAgICBpZiAoIWlzUGxheWluZyAmJiB0aGlzLm51ZGdlVGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy5udWRnZVRpbWVyKTtcbiAgICAgIHRoaXMubnVkZ2VUaW1lciA9IG51bGw7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN5bmNIdWQoXG4gICAgc3RhdGU6IFJ1bnRpbWVHYW1lU3RhdGUsXG4gICAgdHJhaXRDYXNlOiBUcmFpdENhc2UsXG4gICAgdG90YWxDYXNlczogbnVtYmVyLFxuICAgIHZhcmlhbnQ6IFBlZGlncmVlVmFyaWFudFxuICApOiB2b2lkIHtcbiAgICB0aGlzLmh1ZENhc2VOdW0udGV4dENvbnRlbnQgPSBgQ2FzZSAke3RyYWl0Q2FzZS5yb21hbn0gLyAke3RvdGFsQ2FzZXN9YDtcbiAgICB0aGlzLmh1ZENhc2VUaXRsZS50ZXh0Q29udGVudCA9IHRyYWl0Q2FzZS50aXRsZTtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHN0YXRlLnNjb3JlKTtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBzdGF0ZS5tdXRlZCA/ICdNdXRlZCcgOiAnQXVkaW8nO1xuXG4gICAgLy8gQ2FzZSBmaWxlIHdheCBzZWFsc1xuICAgIHRoaXMuaHVkRmlsZXNTZWFscy5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0YXRlLm1heExpdmVzOyBpKyspIHtcbiAgICAgIGNvbnN0IHBpcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIHBpcC5jbGFzc05hbWUgPSAnc2VhbC1waXAnICsgKGkgPj0gc3RhdGUubGl2ZXMgPyAnIHNwZW50JyA6ICcnKTtcbiAgICAgIHRoaXMuaHVkRmlsZXNTZWFscy5hcHBlbmRDaGlsZChwaXApO1xuICAgIH1cblxuICAgIHRoaXMucHJvYlF1ZXN0aW9uLnRleHRDb250ZW50ID0gdmFyaWFudC50YXJnZXRRdWVzdGlvbjtcblxuICAgIC8vIE1vZGUgc2VsZWN0aW9uIGJ1dHRvbnNcbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLm1vZGVCdXR0b25zKSB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnc2VsZWN0ZWQnLCBidG4uZGF0YXNldC5tb2RlID09PSBzdGF0ZS5zZWxlY3RlZE1vZGUpO1xuICAgIH1cblxuICAgIC8vIFByb2JhYmlsaXR5IGJ1dHRvbnNcbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLnByb2JCdXR0b25zKSB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZShcbiAgICAgICAgJ3NlbGVjdGVkJyxcbiAgICAgICAgc3RhdGUuc2VsZWN0ZWRQcm9iYWJpbGl0eSAhPT0gbnVsbCAmJiBOdW1iZXIoYnRuLmRhdGFzZXQucHJvYikgPT09IHN0YXRlLnNlbGVjdGVkUHJvYmFiaWxpdHlcbiAgICAgICk7XG4gICAgfVxuXG4gICAgdGhpcy5idG5TdWJtaXQuZGlzYWJsZWQgPVxuICAgICAgc3RhdGUuc2VsZWN0ZWRNb2RlID09PSBudWxsIHx8IHN0YXRlLnNlbGVjdGVkUHJvYmFiaWxpdHkgPT09IG51bGwgfHwgc3RhdGUuc2NyZWVuICE9PSAncGxheWluZyc7XG4gIH1cblxuICBwdWJsaWMgc3luY1Jlc2h1ZmZsZU1ldGVyKHJhdGlvOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBwY3QgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHJhdGlvICogMTAwKSk7XG4gICAgdGhpcy5odWRSZXNodWZmbGVGaWxsLnN0eWxlLndpZHRoID0gYCR7cGN0LnRvRml4ZWQoMSl9JWA7XG4gIH1cblxuICBwdWJsaWMgc3luY0luc3BlY3RvcihcbiAgICBub2RlOiBQZWRpZ3JlZU5vZGUgfCBudWxsLFxuICAgIGlzVmVpbGVkOiBib29sZWFuLFxuICAgIHBpbjogUGxheWVyTm9kZVBpbiB8IG51bGwsXG4gICAgdHJhaXRDYXNlOiBUcmFpdENhc2VcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5jdXJyZW50Tm9kZUlkID0gbm9kZSA/IG5vZGUuaWQgOiBudWxsO1xuICAgIHRoaXMuZ2Vub3R5cGVUYWdzRWwuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBpZiAoIW5vZGUpIHtcbiAgICAgIHRoaXMuaW5zcGVjdG9ySWQudGV4dENvbnRlbnQgPSAnXHUyMDE0JztcbiAgICAgIHRoaXMuaW5zcGVjdG9yTmFtZS50ZXh0Q29udGVudCA9ICdTZWxlY3QgYSBQb3J0cmFpdCc7XG4gICAgICB0aGlzLmluc3BlY3Rvck1ldGEudGV4dENvbnRlbnQgPVxuICAgICAgICAnVGFwIGFueSBmcmFtZWQgYW5jZXN0b3Igb24gdGhlIHRyZWUgdG8gaW5zcGVjdCBjbHVlcyBhbmQgcGluIGEgZ2Vub3R5cGUgdGFnLic7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3Qgc2V4TGFiZWwgPSBub2RlLnNleCA9PT0gJ2ZlbWFsZScgPyAnRmVtYWxlIChDaXJjbGUpJyA6ICdNYWxlIChTcXVhcmUpJztcbiAgICBsZXQgc3RhdHVzTGFiZWwgPSBub2RlLmFmZmVjdGVkID8gJ0FmZmVjdGVkJyA6ICdVbmFmZmVjdGVkJztcbiAgICBpZiAobm9kZS5pc1RhcmdldCAmJiBub2RlLmhpZGVUYXJnZXRQaGVub3R5cGUpIHtcbiAgICAgIHN0YXR1c0xhYmVsID0gJ1VudGVzdGVkIFRhcmdldCc7XG4gICAgfSBlbHNlIGlmIChpc1ZlaWxlZCkge1xuICAgICAgc3RhdHVzTGFiZWwgPSAnVmVpbGVkIENsdWUnO1xuICAgIH1cblxuICAgIHRoaXMuaW5zcGVjdG9ySWQudGV4dENvbnRlbnQgPSBgJHtub2RlLmlkfSBcdTAwQjcgR2VuICR7WydJJywgJ0lJJywgJ0lJSScsICdJViddW25vZGUuZ2VuZXJhdGlvbiAtIDFdfWA7XG4gICAgdGhpcy5pbnNwZWN0b3JOYW1lLnRleHRDb250ZW50ID0gbm9kZS5uYW1lO1xuICAgIHRoaXMuaW5zcGVjdG9yTWV0YS50ZXh0Q29udGVudCA9IGAke3NleExhYmVsfSBcdTAwQjcgJHtzdGF0dXNMYWJlbH0uICR7XG4gICAgICBpc1ZlaWxlZCA/ICdMaWZ0aW5nIHRoZSB2ZWx2ZXQgc2hyb3VkIHJldmVhbHMgdGhpcyBhbmNlc3Rvclx1MjAxOXMgcGhlbm90eXBlLicgOiBub2RlLm5vdGVcbiAgICB9YDtcblxuICAgIGlmIChpc1ZlaWxlZCkge1xuICAgICAgY29uc3QgdW52ZWlsQnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICB1bnZlaWxCdG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgdW52ZWlsQnRuLmNsYXNzTmFtZSA9ICd0YWctY2hpcCB1bnZlaWwtYnRuJztcbiAgICAgIHVudmVpbEJ0bi50ZXh0Q29udGVudCA9ICdVbnZlaWwgUG9ydHJhaXQnO1xuICAgICAgdW52ZWlsQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblVudmVpbE5vZGUobm9kZS5pZCkpO1xuICAgICAgdGhpcy5nZW5vdHlwZVRhZ3NFbC5hcHBlbmRDaGlsZCh1bnZlaWxCdG4pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IG9wdGlvbnMgPSBnZXRHZW5vdHlwZU9wdGlvbnNGb3JOb2RlKHRyYWl0Q2FzZSwgbm9kZS5zZXgpO1xuICAgIGZvciAoY29uc3Qgb3B0IG9mIG9wdGlvbnMpIHtcbiAgICAgIGNvbnN0IGNoaXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGNoaXAudHlwZSA9ICdidXR0b24nO1xuICAgICAgY2hpcC5jbGFzc05hbWUgPSAndGFnLWNoaXAnICsgKHBpbj8uZ2Vub3R5cGVUYWcgPT09IG9wdCA/ICcgYWN0aXZlJyA6ICcnKTtcbiAgICAgIGNoaXAudGV4dENvbnRlbnQgPSBvcHQ7XG4gICAgICBjaGlwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBuZXh0ID0gcGluPy5nZW5vdHlwZVRhZyA9PT0gb3B0ID8gbnVsbCA6IG9wdDtcbiAgICAgICAgdGhpcy5jYi5vblBpbkdlbm90eXBlKG5vZGUuaWQsIG5leHQpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmdlbm90eXBlVGFnc0VsLmFwcGVuZENoaWxkKGNoaXApO1xuICAgIH1cblxuICAgIC8vIENhcnJpZXIgbWFya2VyIHRvZ2dsZSBmb3IgdW5hZmZlY3RlZCBub2Rlc1xuICAgIGlmICghbm9kZS5hZmZlY3RlZCAmJiAhKG5vZGUuaXNUYXJnZXQgJiYgbm9kZS5oaWRlVGFyZ2V0UGhlbm90eXBlKSkge1xuICAgICAgY29uc3QgY2FycmllckJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgY2FycmllckJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBjYXJyaWVyQnRuLmNsYXNzTmFtZSA9ICd0YWctY2hpcCBjYXJyaWVyLWJ0bicgKyAocGluPy5tYXJrZWRDYXJyaWVyID8gJyBhY3RpdmUnIDogJycpO1xuICAgICAgY2FycmllckJ0bi50ZXh0Q29udGVudCA9IHBpbj8ubWFya2VkQ2FycmllciA/ICdcdTI2MDUgQ2FycmllcicgOiAnTWFyayBDYXJyaWVyJztcbiAgICAgIGNhcnJpZXJCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uVG9nZ2xlQ2Fycmllcihub2RlLmlkKSk7XG4gICAgICB0aGlzLmdlbm90eXBlVGFnc0VsLmFwcGVuZENoaWxkKGNhcnJpZXJCdG4pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzaG93TnVkZ2UobWVzc2FnZTogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5udWRnZVRleHQudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIHRoaXMubnVkZ2VCYW5uZXIuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIGlmICh0aGlzLm51ZGdlVGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy5udWRnZVRpbWVyKTtcbiAgICB9XG4gICAgdGhpcy5udWRnZVRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy5udWRnZUJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgICB0aGlzLm51ZGdlVGltZXIgPSBudWxsO1xuICAgIH0sIDk1MDApO1xuICB9XG5cbiAgcHVibGljIGhpZGVOdWRnZSgpOiB2b2lkIHtcbiAgICB0aGlzLm51ZGdlQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93TW9kYWwob3B0czoge1xuICAgIHN0YW1wOiBzdHJpbmc7XG4gICAgYm9keTogc3RyaW5nO1xuICAgIHN0YXRzOiBzdHJpbmdbXTtcbiAgICBidXR0b25MYWJlbDogc3RyaW5nO1xuICB9KTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbFN0YW1wLnRleHRDb250ZW50ID0gb3B0cy5zdGFtcDtcbiAgICB0aGlzLm1vZGFsQm9keS50ZXh0Q29udGVudCA9IG9wdHMuYm9keTtcbiAgICB0aGlzLm1vZGFsU3RhdHMuaW5uZXJIVE1MID0gb3B0cy5zdGF0cy5tYXAoKHMpID0+IGA8c3Bhbj4ke3N9PC9zcGFuPmApLmpvaW4oJycpO1xuICAgIHRoaXMuYnRuTW9kYWxOZXh0LnRleHRDb250ZW50ID0gb3B0cy5idXR0b25MYWJlbDtcbiAgICB0aGlzLm1vZGFsT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gIH1cblxuICBwdWJsaWMgZ2V0Qm9hcmRSaWdodEluc2V0KCk6IG51bWJlciB7XG4gICAgaWYgKHRoaXMud29ya3NwYWNlUm93LmNsYXNzTGlzdC5jb250YWlucygndmlzaWJsZScpKSB7XG4gICAgICBjb25zdCBwYW5lbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkb3NzaWVyLXBhbmVsJyk7XG4gICAgICBpZiAocGFuZWwpIHtcbiAgICAgICAgcmV0dXJuIHBhbmVsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpLndpZHRoO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gMDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRCb2FyZFRvcEluc2V0KCk6IG51bWJlciB7XG4gICAgaWYgKHRoaXMuaHVkQmFyLmNsYXNzTGlzdC5jb250YWlucygndmlzaWJsZScpKSB7XG4gICAgICByZXR1cm4gdGhpcy5odWRCYXIuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCkuaGVpZ2h0O1xuICAgIH1cbiAgICByZXR1cm4gMDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTZWxlY3RlZE5vZGVJZCgpOiBzdHJpbmcgfCBudWxsIHtcbiAgICByZXR1cm4gdGhpcy5jdXJyZW50Tm9kZUlkO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBVUEsT0FBQyxXQUFXO0FBRVY7QUFTQSxZQUFJQSxnQkFBZSxXQUFXO0FBQzVCLGVBQUssS0FBSztBQUFBLFFBQ1o7QUFDQSxRQUFBQSxjQUFhLFlBQVk7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBS3ZCLE1BQU0sV0FBVztBQUNmLGdCQUFJLE9BQU8sUUFBUUM7QUFHbkIsaUJBQUssV0FBVztBQUdoQixpQkFBSyxrQkFBa0IsQ0FBQztBQUN4QixpQkFBSyxnQkFBZ0I7QUFHckIsaUJBQUssVUFBVSxDQUFDO0FBQ2hCLGlCQUFLLFNBQVMsQ0FBQztBQUNmLGlCQUFLLFNBQVM7QUFDZCxpQkFBSyxVQUFVO0FBQ2YsaUJBQUssZ0JBQWdCO0FBQ3JCLGlCQUFLLGFBQWMsT0FBTyxXQUFXLGVBQWUsT0FBTyxZQUFhLE9BQU8sWUFBWTtBQUczRixpQkFBSyxhQUFhO0FBQ2xCLGlCQUFLLFVBQVU7QUFDZixpQkFBSyxnQkFBZ0I7QUFDckIsaUJBQUssY0FBYztBQUNuQixpQkFBSyxNQUFNO0FBR1gsaUJBQUssYUFBYTtBQUdsQixpQkFBSyxPQUFPO0FBRVosbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBT0EsUUFBUSxTQUFTLEtBQUs7QUFDcEIsZ0JBQUksT0FBTyxRQUFRQTtBQUNuQixrQkFBTSxXQUFXLEdBQUc7QUFHcEIsZ0JBQUksQ0FBQyxLQUFLLEtBQUs7QUFDYixnQ0FBa0I7QUFBQSxZQUNwQjtBQUVBLGdCQUFJLE9BQU8sUUFBUSxlQUFlLE9BQU8sS0FBSyxPQUFPLEdBQUc7QUFDdEQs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QixVQUFJLEtBQUssTUFBTSxXQUFXLFVBQVU7QUFDbEMsYUFBSyxNQUFNLGFBQWE7QUFDeEIsYUFBSyxNQUFNLGVBQWU7QUFDMUIsYUFBSyxNQUFNLFNBQVM7QUFDcEIsYUFBSyxHQUFHLFdBQVcsU0FBUztBQUM1QixhQUFLLGdCQUFnQjtBQUNyQixhQUFLLGdCQUFnQixJQUFJO0FBQ3pCLGFBQUssTUFBTSxtQkFBbUIsTUFBTSxJQUFJO0FBQ3hDLGFBQUssTUFBTSxRQUFRLFNBQVM7QUFBQSxNQUM5QixXQUFXLEtBQUssTUFBTSxXQUFXLGNBQWMsS0FBSyxNQUFNLFdBQVcsV0FBVztBQUM5RSxhQUFLLFVBQVU7QUFBQSxNQUNqQjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGFBQW1CO0FBQ3pCLFdBQUssTUFBTSxRQUFRLEtBQUssTUFBTSxXQUFXO0FBQ3pDLFdBQUssR0FBRyxRQUFRLEtBQUssT0FBTyxLQUFLLGVBQWUsR0FBRyxZQUFZLFFBQVEsS0FBSyxrQkFBa0IsQ0FBQztBQUFBLElBQ2pHO0FBQUEsSUFFUSx1QkFBNkI7QUFDbkMsYUFBTyxPQUFPO0FBQUEsUUFDWixPQUFPLEtBQUs7QUFBQSxRQUNaLEtBQUssQ0FBQyxZQUFvQjtBQUN4QixjQUFJLEtBQUssT0FBUTtBQUNqQixnQkFBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLEVBQUUsQ0FBQztBQUNsRCxnQkFBTSxLQUFLLFVBQVU7QUFDckIsbUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGlCQUFLLE1BQU0sZUFBZSxFQUFFO0FBQUEsVUFDOUI7QUFBQSxRQUNGO0FBQUEsUUFDQSxPQUFPLE1BQU07QUFDWCxlQUFLLFNBQVM7QUFDZCxlQUFLLE1BQU0sbUJBQW1CLEtBQUs7QUFBQSxRQUNyQztBQUFBLFFBQ0EsUUFBUSxNQUFNO0FBQ1osZUFBSyxTQUFTO0FBQ2QsY0FBSSxLQUFLLE1BQU0sV0FBVyxXQUFXO0FBQ25DLGlCQUFLLE1BQU0sbUJBQW1CLElBQUk7QUFBQSxVQUNwQztBQUFBLFFBQ0Y7QUFBQSxRQUNBLFdBQVcsTUFBTSxLQUFLLFVBQVU7QUFBQSxRQUNoQyxZQUFZLENBQUMsV0FBbUIsS0FBSyxXQUFXLE1BQU07QUFBQSxRQUN0RCxpQkFBaUIsQ0FBQyxNQUF3QixTQUFpQjtBQUN6RCxlQUFLLE1BQU0sZUFBZTtBQUMxQixlQUFLLE1BQU0sc0JBQXNCO0FBQ2pDLGlCQUFPLEtBQUssa0JBQWtCLE1BQU0sSUFBSTtBQUFBLFFBQzFDO0FBQUEsUUFDQSxrQkFBa0IsTUFBTTtBQUN0QixlQUFLLE1BQU0scUJBQXFCO0FBQ2hDLGVBQUssaUJBQWlCO0FBQUEsUUFDeEI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxNQUFNLE1BQU0sSUFBSSxpQkFBaUI7QUFDakMsTUFBSSxLQUFLOyIsCiAgIm5hbWVzIjogWyJIb3dsZXJHbG9iYWwiLCAiSG93bGVyIiwgImUiLCAiaSIsICJIb3dsIiwgIlNvdW5kIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
