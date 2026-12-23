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

  // ../tmp/pf-build-phaser-shim-ohotc7/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-ohotc7/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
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

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/audio.ts
  var import_howler = __toESM(require_howler());
  var AudioManager = class {
    bgm = null;
    sfx = {};
    unlocked = false;
    muted = false;
    constructor(initialMuted = false) {
      this.muted = initialMuted;
      import_howler.Howler.mute(initialMuted);
    }
    init() {
      if (this.bgm) return;
      this.bgm = new import_howler.Howl({
        src: ["assets/audio/bgm_lab.mp3"],
        loop: true,
        volume: 0.34,
        preload: true
      });
      const files = {
        equip: ["assets/audio/sfx_equip.wav", 0.55],
        shed: ["assets/audio/sfx_shed.wav", 0.6],
        adapt: ["assets/audio/sfx_adapt.wav", 0.58],
        alert: ["assets/audio/sfx_alert.wav", 0.58],
        ripple: ["assets/audio/sfx_ripple.wav", 0.5],
        pickup: ["assets/audio/sfx_pickup.wav", 0.5],
        crash: ["assets/audio/sfx_crash.wav", 0.6],
        victory: ["assets/audio/sfx_victory.wav", 0.62],
        click: ["assets/audio/sfx_click.wav", 0.4]
      };
      for (const [key, [src, volume]] of Object.entries(files)) {
        this.sfx[key] = new import_howler.Howl({
          src: [src],
          volume,
          preload: true
        });
      }
    }
    unlockAndStartBgm() {
      this.init();
      if (this.unlocked) {
        if (this.bgm && !this.bgm.playing() && !this.muted) {
          this.bgm.play();
        }
        return;
      }
      this.unlocked = true;
      try {
        const ctx = import_howler.Howler.ctx;
        if (ctx && ctx.state === "suspended") {
          ctx.resume().catch(() => {
          });
        }
        if (this.bgm && !this.bgm.playing()) {
          this.bgm.play();
        }
      } catch {
      }
    }
    play(name) {
      if (this.muted) return;
      this.init();
      const sound = this.sfx[name];
      if (sound) {
        try {
          sound.play();
        } catch {
        }
      }
    }
    setMuted(muted) {
      this.muted = muted;
      import_howler.Howler.mute(muted);
      if (!muted && this.unlocked && this.bgm && !this.bgm.playing()) {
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
  };

  // src/platform.ts
  var STORAGE_KEY = "biome_evolution_lab_save_v1";
  var memoryFallback = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    biomesCleared: [],
    muted: false
  };
  function validBiomes(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.filter(
      (b) => b === "desert" || b === "tundra" || b === "ocean"
    );
  }
  async function loadSave() {
    try {
      const storage = window.pillowfort?.storage;
      if (storage) {
        const raw = await Promise.race([
          storage.get(STORAGE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        if (raw && typeof raw === "object") {
          return {
            ...DEFAULT_SAVE,
            highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
            biomesCleared: validBiomes(raw.biomesCleared),
            muted: Boolean(raw.muted)
          };
        }
        return { ...DEFAULT_SAVE, biomesCleared: [] };
      }
      try {
        const item = window.localStorage.getItem(STORAGE_KEY);
        if (item) {
          const parsed = JSON.parse(item);
          return {
            ...DEFAULT_SAVE,
            highScore: Number.isFinite(parsed.highScore) ? Math.max(0, Number(parsed.highScore)) : 0,
            biomesCleared: validBiomes(parsed.biomesCleared),
            muted: Boolean(parsed.muted)
          };
        }
      } catch {
        const mem = memoryFallback.get(STORAGE_KEY);
        if (mem) {
          return {
            ...DEFAULT_SAVE,
            highScore: Number.isFinite(mem.highScore) ? Number(mem.highScore) : 0,
            biomesCleared: validBiomes(mem.biomesCleared),
            muted: Boolean(mem.muted)
          };
        }
      }
    } catch {
    }
    return { ...DEFAULT_SAVE, biomesCleared: [] };
  }
  function persistSave(data) {
    const payload = {
      schemaVersion: 1,
      highScore: Math.max(0, Math.round(data.highScore)),
      biomesCleared: [...new Set(data.biomesCleared)],
      muted: Boolean(data.muted)
    };
    const storage = window.pillowfort?.storage;
    if (storage) {
      storage.set(STORAGE_KEY, payload).catch(() => {
      });
      return;
    }
    memoryFallback.set(STORAGE_KEY, payload);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
    }
  }
  function registerAutoSave(getSnapshot) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({ [STORAGE_KEY]: getSnapshot() }),
        { intervalMs: 12e3 }
      );
    }
    return () => {
    };
  }

  // src/scenes/GameScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data.ts
  var METABOLIC_BUDGET_MAX = 10;
  var SHED_ENERGY_RECOVERY = 22;
  var BIOME_ORDER = ["desert", "tundra", "ocean"];
  var BIOMES = {
    desert: {
      id: "desert",
      name: "Scorching Desert",
      shortName: "Desert",
      bgKey: "bg_desert",
      bgPath: "assets/backgrounds/bg_desert.png",
      disruptionName: "DUST STORM!",
      disruptionDesc: "Blistering sand winds drain hydration rapidly!",
      forecastTag: "EXTREME HEAT \u2022 ARID",
      forecastHint: "Needs heat dissipation & water conservation. Avoid heavy insulation!",
      distanceGoal: 2400,
      ambientHeatDelta: 5.4,
      baseHydrationDrain: 4.4,
      baseEnergyDrain: 2.3,
      rippleColor: 16096779,
      disruptionAt: 0.44,
      disruptionDuration: 6.5,
      scienceFact: "Desert animals radiate excess heat through large vascular ears and avoid peak sun by burrowing."
    },
    tundra: {
      id: "tundra",
      name: "Arctic Tundra",
      shortName: "Tundra",
      bgKey: "bg_tundra",
      bgPath: "assets/backgrounds/bg_tundra.png",
      disruptionName: "FLASH FREEZE!",
      disruptionDesc: "Sub-zero polar gale plunges body temperature!",
      forecastTag: "SUB-ZERO \u2022 POLAR WIND",
      forecastHint: "Needs thick thermal insulation & snowy camouflage. Large ears lose heat!",
      distanceGoal: 2500,
      ambientHeatDelta: -5.6,
      baseHydrationDrain: 1.5,
      baseEnergyDrain: 2.5,
      rippleColor: 3718648,
      disruptionAt: 0.45,
      disruptionDuration: 6.5,
      scienceFact: "Arctic mammals trap warmth with thick insulating blubber and blend into snow with white fur."
    },
    ocean: {
      id: "ocean",
      name: "Deep Ocean Trench",
      shortName: "Deep Ocean",
      bgKey: "bg_ocean",
      bgPath: "assets/backgrounds/bg_ocean.png",
      disruptionName: "ABYSSAL CURRENT!",
      disruptionDesc: "Pitch-black rushing trench currents push back & drain energy!",
      forecastTag: "LIGHTLESS \u2022 HIGH PRESSURE",
      forecastHint: "Needs bioluminescent light & hydrodynamic fins/gills to cut through currents!",
      distanceGoal: 2600,
      ambientHeatDelta: -2.4,
      baseHydrationDrain: 0.4,
      baseEnergyDrain: 2.8,
      rippleColor: 2282478,
      disruptionAt: 0.46,
      disruptionDuration: 6.5,
      scienceFact: "Deep-sea creatures produce bioluminescent light in pitch-black depths and use sleek fins to navigate currents."
    }
  };
  var TRAITS = [
    {
      id: "ears",
      name: "Heat-Radiating Ears",
      shortName: "Heat Ears",
      kind: "structural",
      cost: 3,
      spriteKey: "trait_ears",
      spritePath: "assets/sprites/trait_ears.png",
      bestBiome: "desert",
      badBiomes: ["tundra"],
      summary: "Oversized vascular ears vent excess body heat and conserve water.",
      strengthNote: "Desert: Strong cooling + slows dehydration",
      weaknessNote: "Tundra: Rapid heat loss in freezing winds",
      attachX: 88,
      attachY: -34,
      attachScale: 0.52,
      attachDepth: 4
    },
    {
      id: "burrow",
      name: "Nocturnal Burrowing",
      shortName: "Burrowing",
      kind: "behavioral",
      cost: 2,
      spriteKey: "trait_burrow",
      spritePath: "assets/sprites/trait_burrow.png",
      bestBiome: "desert",
      badBiomes: ["ocean"],
      summary: "Behavioral instinct to shelter underground during scorching heat & Dust Storms.",
      strengthNote: "Desert: Auto-shelters during Dust Storms + saves water",
      weaknessNote: "Ocean: Useless underwater, wastes metabolic energy",
      attachX: -76,
      attachY: -18,
      attachScale: 0.34,
      attachDepth: 6
    },
    {
      id: "blubber",
      name: "Thick Blubber",
      shortName: "Blubber",
      kind: "structural",
      cost: 3,
      spriteKey: "trait_blubber",
      spritePath: "assets/sprites/trait_blubber.png",
      bestBiome: "tundra",
      badBiomes: ["desert"],
      summary: "Dense thermal fat layer that locks in warmth during Arctic freezes.",
      strengthNote: "Tundra: Blocks freezing cold & Flash Freezes",
      weaknessNote: "Desert: Causes severe OVERHEATING!",
      attachX: 16,
      attachY: 122,
      attachScale: 0.72,
      attachDepth: 3
    },
    {
      id: "fur",
      name: "White Camouflage",
      shortName: "White Fur",
      kind: "structural",
      cost: 2,
      spriteKey: "trait_fur",
      spritePath: "assets/sprites/trait_fur.png",
      bestBiome: "tundra",
      badBiomes: ["desert"],
      summary: "Fluffy snow-white coat that insulates against wind and blends into ice.",
      strengthNote: "Tundra: Wind shield + bonus adaptation score",
      weaknessNote: "Desert: Traps unwanted heat in the sun",
      attachX: 28,
      attachY: 74,
      attachScale: 0.84,
      attachDepth: 2
    },
    {
      id: "lure",
      name: "Bioluminescent Lure",
      shortName: "Bio-Lure",
      kind: "structural",
      cost: 3,
      spriteKey: "trait_lure",
      spritePath: "assets/sprites/trait_lure.png",
      bestBiome: "ocean",
      badBiomes: ["desert", "tundra"],
      summary: "Glowing cyan lantern stalk that lights up pitch-black abyssal waters.",
      strengthNote: "Deep Ocean: Illuminates darkness + reveals orbs",
      weaknessNote: "Desert/Tundra: Wastes energy in bright light!",
      attachX: 146,
      attachY: -14,
      attachScale: 0.54,
      attachDepth: 5
    },
    {
      id: "fins",
      name: "Deep-Sea Fins & Gills",
      shortName: "Fins & Gills",
      kind: "structural",
      cost: 3,
      spriteKey: "trait_fins",
      spritePath: "assets/sprites/trait_fins.png",
      bestBiome: "ocean",
      badBiomes: ["desert"],
      summary: "Hydrodynamic fins and aquatic gills built for deep trench currents.",
      strengthNote: "Deep Ocean: Slices through Abyssal Currents + speed boost",
      weaknessNote: "Desert: Dries out gills, draining hydration faster",
      attachX: -10,
      attachY: 46,
      attachScale: 0.68,
      attachDepth: 1
    }
  ];
  var TRAIT_MAP = TRAITS.reduce(
    (acc, trait) => {
      acc[trait.id] = trait;
      return acc;
    },
    {}
  );

  // src/scenes/GameScene.ts
  var GameScene = class extends import_phaser.default.Scene {
    bus;
    audio;
    // Game state
    phase = "title";
    biomeId = "desert";
    equippedTraits = /* @__PURE__ */ new Set(["ears", "burrow"]);
    score = 0;
    highScore = 0;
    biomesCleared = /* @__PURE__ */ new Set();
    paused = false;
    // Expedition state
    distance = 0;
    disruptionTriggered = false;
    adaptPulseCooldown = 0;
    spawnTimer = 0;
    runTime = 0;
    shedCountThisRun = 0;
    adaptSuccessCount = 0;
    lastHudEmit = 0;
    vitals = {
      temperature: 0,
      hydration: 100,
      energy: 100,
      progress: 0,
      isSlowed: false,
      disruptionActive: false,
      disruptionRemaining: 0,
      burrowing: false
    };
    // Display objects
    biodomeBg;
    biomeTile;
    nextBiomeTile;
    darknessOverlay;
    weatherGfx;
    rippleGfx;
    glowRing;
    lureHalo;
    burrowMound;
    creatureContainer;
    creatureBase;
    traitSprites = {};
    pickups = [];
    confetti = [];
    weatherParticles = [];
    ripples = [];
    // Movement / steering
    laneY = 0;
    targetLaneY = 0;
    minLaneY = 200;
    maxLaneY = 500;
    creatureX = 240;
    baseCreatureScale = 0.42;
    gaitPhase = 0;
    manualBurrowTimer = 0;
    isPointerDown = false;
    cursors;
    keyW;
    keyS;
    keySpace;
    resizeHandler;
    constructor(bus, audio) {
      super({ key: "GameScene" });
      this.bus = bus;
      this.audio = audio;
    }
    setPersistedState(highScore, cleared) {
      this.highScore = Math.max(this.highScore, highScore);
      for (const b of cleared) this.biomesCleared.add(b);
      this.emitState();
    }
    preload() {
      this.load.image("bg_biodome", "assets/backgrounds/bg_biodome.png");
      for (const biome of Object.values(BIOMES)) {
        this.load.image(biome.bgKey, biome.bgPath);
      }
      this.load.image("creature_base", "assets/sprites/creature_base.png");
      for (const trait of TRAITS) {
        this.load.image(trait.spriteKey, trait.spritePath);
      }
      this.load.image("pickup_energy", "assets/sprites/pickup_energy.png");
      this.load.image("pickup_water", "assets/sprites/pickup_water.png");
    }
    create() {
      this.paused = false;
      this.pickups = [];
      this.confetti = [];
      this.weatherParticles = [];
      this.ripples = [];
      const w = this.scale.width;
      const h = this.scale.height;
      this.biodomeBg = this.add.image(w / 2, h / 2, "bg_biodome").setDepth(0);
      this.biomeTile = this.add.tileSprite(w / 2, h / 2, w, h, BIOMES[this.biomeId].bgKey).setDepth(1).setAlpha(0);
      this.nextBiomeTile = this.add.tileSprite(w / 2, h / 2, w, h, BIOMES[this.biomeId].bgKey).setDepth(2).setAlpha(0);
      this.glowRing = this.add.circle(0, 0, 120, 16707722, 0).setDepth(8).setBlendMode(import_phaser.default.BlendModes.ADD);
      this.creatureContainer = this.add.container(w * 0.5, h * 0.62).setDepth(10);
      this.lureHalo = this.add.circle(196, -24, 115, 2282478, 0.28).setBlendMode(import_phaser.default.BlendModes.ADD).setVisible(false);
      this.creatureContainer.add(this.lureHalo);
      this.creatureBase = this.add.image(0, 0, "creature_base").setOrigin(0.5, 0.5);
      this.creatureContainer.add(this.creatureBase);
      this.traitSprites = {};
      const sortedTraits = [...TRAITS].sort((a, b) => a.attachDepth - b.attachDepth);
      for (const trait of sortedTraits) {
        const img = this.add.image(trait.attachX, trait.attachY, trait.spriteKey).setOrigin(0.5, 0.5).setScale(trait.attachScale).setVisible(false);
        this.traitSprites[trait.id] = img;
        this.creatureContainer.add(img);
      }
      this.reorderCreatureLayers();
      this.burrowMound = this.add.graphics().setDepth(12).setVisible(false);
      this.darknessOverlay = this.add.graphics().setDepth(15);
      this.weatherGfx = this.add.graphics().setDepth(16);
      this.rippleGfx = this.add.graphics().setDepth(18);
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keyW = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W);
        this.keyS = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S);
        this.keySpace = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE);
      }
      this.input.on("pointerdown", (pointer) => {
        this.audio.unlockAndStartBgm();
        if (this.phase === "expedition") {
          this.isPointerDown = true;
          this.targetLaneY = import_phaser.default.Math.Clamp(pointer.y, this.minLaneY, this.maxLaneY);
          const dist = import_phaser.default.Math.Distance.Between(
            pointer.x,
            pointer.y,
            this.creatureContainer.x,
            this.creatureContainer.y
          );
          if (dist < 75 && this.equippedTraits.has("burrow") && this.biomeId === "desert") {
            this.triggerManualBurrow();
          }
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (this.phase === "expedition" && (this.isPointerDown || pointer.isDown)) {
          this.targetLaneY = import_phaser.default.Math.Clamp(pointer.y, this.minLaneY, this.maxLaneY);
        }
      });
      this.input.on("pointerup", () => {
        this.isPointerDown = false;
      });
      this.resizeHandler = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.syncTraitVisuals();
      this.layout(w, h);
      this.emitState();
      this.bus.emit("scene:ready");
    }
    reorderCreatureLayers() {
      const order = [];
      if (this.traitSprites.fins) order.push(this.traitSprites.fins);
      order.push(this.creatureBase);
      if (this.traitSprites.fur) order.push(this.traitSprites.fur);
      if (this.traitSprites.blubber) order.push(this.traitSprites.blubber);
      if (this.traitSprites.ears) order.push(this.traitSprites.ears);
      if (this.lureHalo) order.push(this.lureHalo);
      if (this.traitSprites.lure) order.push(this.traitSprites.lure);
      if (this.traitSprites.burrow) order.push(this.traitSprites.burrow);
      this.creatureContainer.removeAll(false);
      for (const obj of order) {
        this.creatureContainer.add(obj);
      }
    }
    layout(w, h) {
      const safeW = Math.max(320, w);
      const safeH = Math.max(240, h);
      if (this.biodomeBg) {
        const tex = this.textures.get("bg_biodome").getSourceImage();
        const coverScale = Math.max(safeW / tex.width, safeH / tex.height);
        this.biodomeBg.setPosition(safeW / 2, safeH / 2).setScale(coverScale);
      }
      const scaleTile = (tile, key) => {
        const tex = this.textures.get(key).getSourceImage();
        const s = safeH / tex.height;
        tile.setPosition(safeW / 2, safeH / 2).setSize(safeW, safeH).setTileScale(s, s);
      };
      if (this.biomeTile) {
        scaleTile(this.biomeTile, BIOMES[this.biomeId].bgKey);
      }
      if (this.nextBiomeTile) {
        scaleTile(this.nextBiomeTile, this.nextBiomeTile.texture.key);
      }
      const compact = safeH < 480;
      this.baseCreatureScale = import_phaser.default.Math.Clamp(safeH / 1650, 0.24, 0.46);
      this.minLaneY = safeH * (compact ? 0.26 : 0.28);
      this.maxLaneY = safeH * (compact ? 0.72 : 0.76);
      if (this.phase === "title") {
        this.creatureX = safeW * 0.5;
        this.laneY = safeH * 0.63;
      } else if (this.phase === "lab") {
        this.creatureX = safeW * 0.5;
        this.laneY = safeH * (compact ? 0.36 : 0.41);
      } else {
        this.creatureX = safeW * 0.24;
        if (this.laneY < this.minLaneY || this.laneY > this.maxLaneY) {
          this.laneY = (this.minLaneY + this.maxLaneY) * 0.55;
        }
        this.targetLaneY = import_phaser.default.Math.Clamp(
          this.targetLaneY || this.laneY,
          this.minLaneY,
          this.maxLaneY
        );
      }
      if (this.creatureContainer) {
        this.creatureContainer.setPosition(this.creatureX, this.laneY);
        this.creatureContainer.setScale(this.baseCreatureScale);
      }
    }
    // ---------- Public Controls (called by UI & window.game) ----------
    startLab() {
      this.audio.unlockAndStartBgm();
      this.audio.play("click");
      this.phase = "lab";
      this.clearPickups();
      this.weatherParticles = [];
      this.vitals.disruptionActive = false;
      this.vitals.burrowing = false;
      this.burrowMound.setVisible(false);
      this.creatureContainer.setAngle(0);
      this.creatureBase.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
      this.biomeTile.setTexture(BIOMES[this.biomeId].bgKey);
      this.tweens.killTweensOf([this.biomeTile, this.biodomeBg]);
      this.biodomeBg.setAlpha(1);
      this.biomeTile.setAlpha(0.24);
      this.triggerBiomeRipple(BIOMES[this.biomeId].rippleColor);
      this.layout(this.scale.width, this.scale.height);
      this.emitState();
    }
    selectBiome(id) {
      if (!BIOMES[id]) return;
      this.audio.unlockAndStartBgm();
      if (this.biomeId === id && this.phase === "lab") return;
      this.biomeId = id;
      this.audio.play("ripple");
      this.biomeTile.setTexture(BIOMES[id].bgKey);
      this.layout(this.scale.width, this.scale.height);
      this.triggerBiomeRipple(BIOMES[id].rippleColor);
      this.emitState();
    }
    getBudgetUsed() {
      let total = 0;
      for (const id of this.equippedTraits) {
        total += TRAIT_MAP[id].cost;
      }
      return total;
    }
    toggleTrait(id) {
      this.audio.unlockAndStartBgm();
      if (this.phase !== "lab") return false;
      if (this.equippedTraits.has(id)) {
        this.equippedTraits.delete(id);
        this.audio.play("shed");
        this.syncTraitVisuals();
        this.popCreature(0.94);
        this.emitState();
        return true;
      }
      const trait = TRAIT_MAP[id];
      if (this.getBudgetUsed() + trait.cost > METABOLIC_BUDGET_MAX) {
        this.audio.play("alert");
        this.bus.emit("ui:budget_warning", `Need ${trait.cost}\u26A1! Shed another trait first.`);
        return false;
      }
      this.equippedTraits.add(id);
      this.audio.play("equip");
      this.syncTraitVisuals();
      this.popCreature(1.1);
      if (trait.bestBiome === this.biomeId) {
        this.triggerAdaptationPulse(`${trait.shortName.toUpperCase()} READY!`, 3462041, false);
      }
      this.emitState();
      return true;
    }
    launchExpedition() {
      this.audio.unlockAndStartBgm();
      const biome = BIOMES[this.biomeId];
      this.phase = "expedition";
      this.distance = 0;
      this.runTime = 0;
      this.disruptionTriggered = false;
      this.adaptPulseCooldown = 1.6;
      this.spawnTimer = 1.2;
      this.shedCountThisRun = 0;
      this.adaptSuccessCount = 0;
      this.manualBurrowTimer = 0;
      this.vitals = {
        temperature: 0,
        hydration: 100,
        energy: 100,
        progress: 0,
        isSlowed: false,
        disruptionActive: false,
        disruptionRemaining: 0,
        burrowing: false
      };
      this.clearPickups();
      this.weatherParticles = [];
      this.creatureContainer.setAngle(0);
      this.creatureBase.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
      this.biomeTile.setTexture(biome.bgKey);
      this.biomeTile.setAlpha(1);
      this.biodomeBg.setAlpha(0);
      this.audio.play("ripple");
      this.triggerBiomeRipple(biome.rippleColor);
      this.layout(this.scale.width, this.scale.height);
      this.laneY = (this.minLaneY + this.maxLaneY) * 0.58;
      this.targetLaneY = this.laneY;
      this.creatureContainer.setPosition(this.creatureX, this.laneY);
      this.syncTraitVisuals();
      this.emitState();
    }
    shedTrait(id) {
      if (this.phase !== "expedition") return false;
      if (!this.equippedTraits.has(id)) return false;
      const trait = TRAIT_MAP[id];
      this.equippedTraits.delete(id);
      this.shedCountThisRun += 1;
      this.vitals.energy = Math.min(100, this.vitals.energy + SHED_ENERGY_RECOVERY);
      this.audio.play("shed");
      const sprite = this.traitSprites[id];
      if (sprite) {
        const worldX = this.creatureContainer.x + trait.attachX * this.baseCreatureScale;
        const worldY = this.creatureContainer.y + trait.attachY * this.baseCreatureScale;
        const ghost = this.add.image(worldX, worldY, trait.spriteKey).setScale(trait.attachScale * this.baseCreatureScale).setDepth(14);
        this.tweens.add({
          targets: ghost,
          x: worldX - 90,
          y: worldY - 70,
          angle: -35,
          alpha: 0,
          scale: ghost.scale * 0.5,
          duration: 420,
          ease: "Cubic.easeOut",
          onComplete: () => ghost.destroy()
        });
      }
      this.spawnFloatingText(
        this.creatureContainer.x,
        this.creatureContainer.y - 68,
        `SHED ${trait.shortName.toUpperCase()}! +${SHED_ENERGY_RECOVERY}\u26A1`,
        "#fde68a"
      );
      this.syncTraitVisuals();
      this.popCreature(1.08);
      this.emitState();
      return true;
    }
    advanceNextBiome() {
      const idx = BIOME_ORDER.indexOf(this.biomeId);
      const nextBiome = BIOME_ORDER[(idx + 1) % BIOME_ORDER.length];
      this.biomeId = nextBiome;
      this.startLab();
    }
    pause() {
      this.paused = true;
    }
    resume() {
      this.paused = false;
    }
    triggerManualBurrow() {
      if (this.phase === "expedition" && this.biomeId === "desert" && this.equippedTraits.has("burrow") && this.manualBurrowTimer <= 0) {
        this.manualBurrowTimer = 2.6;
        this.audio.play("click");
        this.spawnFloatingText(
          this.creatureContainer.x,
          this.creatureContainer.y - 60,
          "BURROWING! COOLING DOWN",
          "#6ee7b7"
        );
      }
    }
    // ---------- Visual Rig & Juice ----------
    syncTraitVisuals() {
      for (const trait of TRAITS) {
        const img = this.traitSprites[trait.id];
        if (!img) continue;
        img.setVisible(this.equippedTraits.has(trait.id));
      }
      if (this.lureHalo) {
        this.lureHalo.setVisible(this.equippedTraits.has("lure"));
      }
      if (this.creatureBase) {
        if (this.equippedTraits.has("fur")) {
          this.creatureBase.setTint(15268863).setTintMode(import_phaser.default.TintModes.MULTIPLY);
        } else {
          this.creatureBase.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
        }
      }
    }
    popCreature(peakScaleMult) {
      if (!this.creatureContainer) return;
      this.tweens.killTweensOf(this.creatureContainer);
      this.creatureContainer.setScale(this.baseCreatureScale);
      this.tweens.add({
        targets: this.creatureContainer,
        scaleX: this.baseCreatureScale * peakScaleMult,
        scaleY: this.baseCreatureScale * (2 - peakScaleMult),
        duration: 130,
        yoyo: true,
        ease: "Back.easeOut"
      });
    }
    triggerBiomeRipple(color) {
      const cx = this.creatureContainer ? this.creatureContainer.x : this.scale.width * 0.5;
      const cy = this.creatureContainer ? this.creatureContainer.y : this.scale.height * 0.5;
      const maxR = Math.hypot(this.scale.width, this.scale.height);
      this.ripples.push(
        { x: cx, y: cy, radius: 18, maxRadius: maxR, color, alpha: 0.85 },
        { x: cx, y: cy, radius: 2, maxRadius: maxR * 0.88, color: 16777215, alpha: 0.65 }
      );
    }
    triggerAdaptationPulse(label, glowColor = 16707722, withConfetti = true) {
      this.audio.play("adapt");
      this.glowRing.setPosition(this.creatureContainer.x, this.creatureContainer.y).setFillStyle(glowColor, 0.72).setScale(0.35).setAlpha(0.95);
      this.tweens.killTweensOf(this.glowRing);
      this.tweens.add({
        targets: this.glowRing,
        scale: 2.3,
        alpha: 0,
        duration: 560,
        ease: "Cubic.easeOut"
      });
      this.popCreature(1.14);
      if (withConfetti) {
        this.spawnConfettiBurst(this.creatureContainer.x, this.creatureContainer.y, 26);
      }
      this.spawnFloatingText(
        this.creatureContainer.x,
        this.creatureContainer.y - 76,
        label,
        "#fef08a"
      );
    }
    spawnConfettiBurst(x, y, count) {
      const colors = [16436245, 3462041, 3718648, 16020150, 16486972, 16777215];
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + import_phaser.default.Math.FloatBetween(-0.25, 0.25);
        const speed = import_phaser.default.Math.FloatBetween(110, 310);
        const rect = this.add.rectangle(
          x,
          y,
          import_phaser.default.Math.Between(7, 13),
          import_phaser.default.Math.Between(5, 10),
          colors[i % colors.length]
        ).setDepth(17).setAngle(import_phaser.default.Math.Between(0, 360));
        this.confetti.push({
          gfx: rect,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 90,
          rotSpeed: import_phaser.default.Math.FloatBetween(-380, 380),
          life: 0,
          maxLife: import_phaser.default.Math.FloatBetween(0.75, 1.25)
        });
      }
    }
    spawnFloatingText(x, y, text, color) {
      const label = this.add.text(x, y, text, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color,
        stroke: "#13313a",
        strokeThickness: 5
      }).setOrigin(0.5).setDepth(19);
      this.tweens.add({
        targets: label,
        y: y - 54,
        alpha: 0,
        duration: 1100,
        ease: "Cubic.easeOut",
        onComplete: () => label.destroy()
      });
    }
    // ---------- Main Update & Deterministic Simulation ----------
    update(_time, delta) {
      if (this.paused) return;
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    sim(seconds) {
      const step = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 1e-4) {
        const dt = Math.min(step, remaining);
        this.stepSimulation(dt);
        remaining -= dt;
      }
      this.emitState();
    }
    stepSimulation(dt) {
      this.gaitPhase += dt;
      this.updateRipples(dt);
      this.updateConfetti(dt);
      const lure = this.traitSprites.lure;
      if (lure && lure.visible) {
        lure.y = TRAIT_MAP.lure.attachY + Math.sin(this.gaitPhase * 5) * 6;
        this.lureHalo.setAlpha(0.22 + Math.sin(this.gaitPhase * 6) * 0.1);
      }
      const ears = this.traitSprites.ears;
      if (ears && ears.visible) {
        ears.setAngle(Math.sin(this.gaitPhase * 3.5) * 4);
      }
      const fins = this.traitSprites.fins;
      if (fins && fins.visible) {
        fins.setAngle(Math.sin(this.gaitPhase * 6) * 5);
      }
      if (this.phase === "title" || this.phase === "lab") {
        const bob2 = Math.sin(this.gaitPhase * 2.6) * 6;
        this.creatureContainer.setPosition(this.creatureX, this.laneY + bob2);
        if (this.phase === "lab") {
          this.biomeTile.tilePositionX += dt * 26;
        }
        this.darknessOverlay.clear();
        this.weatherGfx.clear();
        return;
      }
      if (this.phase !== "expedition") {
        this.darknessOverlay.clear();
        this.weatherGfx.clear();
        return;
      }
      this.runTime += dt;
      const biome = BIOMES[this.biomeId];
      const has = (t) => this.equippedTraits.has(t);
      let moveDir = 0;
      if (this.cursors?.up.isDown || this.keyW?.isDown) moveDir -= 1;
      if (this.cursors?.down.isDown || this.keyS?.isDown) moveDir += 1;
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (pad) {
        const ay = pad.axes[1] || 0;
        if (Math.abs(ay) > 0.25) moveDir = ay;
        if (pad.buttons[0]?.pressed) this.triggerManualBurrow();
      }
      if (this.keySpace && import_phaser.default.Input.Keyboard.JustDown(this.keySpace)) {
        this.triggerManualBurrow();
      }
      if (moveDir !== 0) {
        this.targetLaneY = import_phaser.default.Math.Clamp(
          this.targetLaneY + moveDir * 290 * dt,
          this.minLaneY,
          this.maxLaneY
        );
      }
      if (!this.disruptionTriggered && this.vitals.progress >= biome.disruptionAt) {
        this.disruptionTriggered = true;
        this.vitals.disruptionActive = true;
        this.vitals.disruptionRemaining = biome.disruptionDuration;
        this.audio.play("alert");
        this.bus.emit("expedition:disruption", {
          name: biome.disruptionName,
          desc: biome.disruptionDesc
        });
      }
      if (this.vitals.disruptionActive) {
        this.vitals.disruptionRemaining -= dt;
        if (this.vitals.disruptionRemaining <= 0) {
          this.vitals.disruptionActive = false;
          this.vitals.disruptionRemaining = 0;
          this.bus.emit("expedition:disruption_end");
          this.score += 180;
          this.triggerAdaptationPulse("DISRUPTION SURVIVED! +180", 3462041, true);
        }
      }
      if (this.manualBurrowTimer > 0) this.manualBurrowTimer -= dt;
      const autoBurrow = this.biomeId === "desert" && has("burrow") && (this.vitals.disruptionActive || this.vitals.temperature > 55);
      this.vitals.burrowing = this.biomeId === "desert" && has("burrow") && (autoBurrow || this.manualBurrowTimer > 0);
      let tempDelta = biome.ambientHeatDelta;
      let hydroDrain = biome.baseHydrationDrain;
      let energyDrain = biome.baseEnergyDrain + this.getBudgetUsed() * 0.42;
      let speedMult = 1;
      if (this.vitals.disruptionActive) {
        if (this.biomeId === "desert") {
          tempDelta += 4.2;
          hydroDrain += 5.4;
        } else if (this.biomeId === "tundra") {
          tempDelta -= 6.5;
        } else if (this.biomeId === "ocean") {
          speedMult *= 0.68;
          energyDrain += 2.6;
        }
      }
      if (this.biomeId === "desert") {
        if (has("ears")) {
          tempDelta -= 4.8;
          hydroDrain -= 2.1;
        }
        if (has("burrow")) {
          if (this.vitals.burrowing) {
            tempDelta -= 5;
            hydroDrain -= 3.6;
            speedMult *= 0.88;
          } else {
            hydroDrain -= 0.8;
          }
        }
        if (has("blubber")) {
          tempDelta += 6.2;
        }
        if (has("fur")) {
          tempDelta += 2.4;
        }
        if (has("fins")) {
          hydroDrain += 2.6;
        }
        if (has("lure")) {
          energyDrain += 3.2;
        }
      } else if (this.biomeId === "tundra") {
        if (has("blubber")) {
          tempDelta += 5.8;
        }
        if (has("fur")) {
          tempDelta += 3;
          energyDrain -= 0.6;
        }
        if (has("ears")) {
          tempDelta -= 4.4;
        }
        if (has("lure")) {
          energyDrain += 3.2;
        }
        if (has("burrow")) {
          energyDrain += 1.4;
        }
      } else if (this.biomeId === "ocean") {
        if (has("lure")) {
          energyDrain -= 0.9;
          speedMult *= 1.1;
        } else {
          speedMult *= 0.78;
          energyDrain += 2.2;
        }
        if (has("fins")) {
          speedMult *= 1.32;
          energyDrain -= 1;
        }
        if (has("blubber")) {
          tempDelta += 2.4;
        }
        if (has("burrow")) {
          energyDrain += 2.6;
        }
      }
      this.vitals.temperature = import_phaser.default.Math.Clamp(
        this.vitals.temperature + tempDelta * dt,
        -100,
        100
      );
      if (Math.abs(tempDelta) < 1.2) {
        this.vitals.temperature *= 1 - dt * 0.35;
      }
      if (Math.abs(this.vitals.temperature) > 55) {
        energyDrain += 2.2;
      }
      this.vitals.hydration = import_phaser.default.Math.Clamp(
        this.vitals.hydration - Math.max(0.2, hydroDrain) * dt,
        0,
        100
      );
      this.vitals.energy = import_phaser.default.Math.Clamp(
        this.vitals.energy - Math.max(0.4, energyDrain) * dt,
        0,
        100
      );
      this.vitals.isSlowed = this.vitals.energy < 30;
      if (this.vitals.isSlowed) {
        speedMult *= 0.54;
      }
      const baseSpeed = 165;
      const actualSpeed = baseSpeed * speedMult;
      this.distance += actualSpeed * dt;
      this.vitals.progress = import_phaser.default.Math.Clamp(this.distance / biome.distanceGoal, 0, 1);
      this.biomeTile.tilePositionX += actualSpeed * dt * 1.1;
      const steerLerp = 1 - Math.exp(-9 * dt);
      this.laneY = import_phaser.default.Math.Linear(this.laneY, this.targetLaneY, steerLerp);
      const gaitSpeed = this.vitals.isSlowed ? 5.5 : 10.5;
      const bob = Math.sin(this.gaitPhase * gaitSpeed) * (this.vitals.burrowing ? 2 : 7);
      this.creatureContainer.setPosition(this.creatureX, this.laneY + bob);
      this.creatureContainer.setAngle(
        Math.sin(this.gaitPhase * gaitSpeed * 0.5) * (this.vitals.isSlowed ? 2 : 4.5)
      );
      if (this.vitals.burrowing) {
        const moundY = this.creatureContainer.y + 185 * this.baseCreatureScale;
        const moundW = 290 * this.baseCreatureScale;
        const moundH = 115 * this.baseCreatureScale;
        this.burrowMound.setVisible(true).clear();
        this.burrowMound.fillStyle(14251782, 0.94);
        this.burrowMound.lineStyle(3, 1257786, 1);
        this.burrowMound.fillEllipse(this.creatureContainer.x, moundY, moundW, moundH);
        this.burrowMound.strokeEllipse(this.creatureContainer.x, moundY, moundW, moundH);
      } else {
        this.burrowMound.setVisible(false);
      }
      this.adaptPulseCooldown -= dt;
      if (this.adaptPulseCooldown <= 0) {
        const matched = [...this.equippedTraits].filter(
          (id) => TRAIT_MAP[id].bestBiome === this.biomeId
        );
        if (matched.length > 0 && Math.abs(this.vitals.temperature) < 55 && this.vitals.energy > 25) {
          this.adaptPulseCooldown = 4.6;
          this.adaptSuccessCount += 1;
          this.score += 120 * matched.length;
          const chosen = TRAIT_MAP[matched[this.adaptSuccessCount % matched.length]];
          const msg = chosen.id === "ears" ? "HEAT RADIATED! +120" : chosen.id === "burrow" ? "WATER CONSERVED! +120" : chosen.id === "blubber" ? "BLUBBER INSULATED! +120" : chosen.id === "fur" ? "CAMO ADAPTED! +120" : chosen.id === "lure" ? "ABYSS ILLUMINATED! +120" : "CURRENT MASTERED! +120";
          this.triggerAdaptationPulse(msg, biome.rippleColor, true);
        } else {
          this.adaptPulseCooldown = 2.5;
        }
      }
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnTimer = import_phaser.default.Math.FloatBetween(1.45, 2.25);
        this.spawnPickup();
      }
      this.updatePickups(dt, actualSpeed);
      this.updateWeatherAndOverlays(dt);
      if (this.vitals.energy <= 0) {
        this.finishExpedition("metabolic_crash", "METABOLIC CRASH!", "Your creature ran out of metabolic energy!");
        return;
      }
      if (this.vitals.temperature >= 100) {
        this.finishExpedition("metabolic_crash", "OVERHEATED!", "Body temperature spiked to critical levels in the heat!");
        return;
      }
      if (this.vitals.temperature <= -100) {
        this.finishExpedition("metabolic_crash", "FROZEN SOLID!", "Body temperature dropped too low in the polar cold!");
        return;
      }
      if (this.vitals.hydration <= 0) {
        this.finishExpedition("metabolic_crash", "DEHYDRATION CRASH!", "Hydration depleted before reaching the oasis exit!");
        return;
      }
      if (this.vitals.progress >= 1) {
        this.finishExpedition("biome_cleared", `${biome.name.toUpperCase()} CLEARED!`, biome.scienceFact);
        return;
      }
      this.lastHudEmit += dt;
      if (this.lastHudEmit >= 0.05) {
        this.lastHudEmit = 0;
        this.emitState();
      }
    }
    spawnPickup() {
      const w = this.scale.width;
      const isWater = this.biomeId === "desert" ? Math.random() < 0.58 : Math.random() < 0.35;
      const kind = isWater ? "water" : "energy";
      const y = import_phaser.default.Math.FloatBetween(this.minLaneY + 14, this.maxLaneY - 14);
      const sprite = this.add.image(w + 50, y, kind === "water" ? "pickup_water" : "pickup_energy").setScale(this.baseCreatureScale * 0.56).setDepth(9);
      this.pickups.push({
        sprite,
        kind,
        baseY: y,
        phase: Math.random() * Math.PI * 2,
        collected: false
      });
    }
    updatePickups(dt, scrollSpeed) {
      const cx = this.creatureContainer.x;
      const cy = this.creatureContainer.y;
      const pickupRadius = 68;
      for (let i = this.pickups.length - 1; i >= 0; i--) {
        const p = this.pickups[i];
        p.phase += dt * 4;
        p.sprite.x -= scrollSpeed * 1.18 * dt;
        p.sprite.y = p.baseY + Math.sin(p.phase) * 9;
        if (this.biomeId === "ocean" && !this.equippedTraits.has("lure")) {
          const d = import_phaser.default.Math.Distance.Between(cx, cy, p.sprite.x, p.sprite.y);
          p.sprite.setAlpha(import_phaser.default.Math.Clamp(1.1 - d / 260, 0.14, 0.9));
        } else {
          p.sprite.setAlpha(1);
        }
        if (!p.collected && import_phaser.default.Math.Distance.Between(cx, cy, p.sprite.x, p.sprite.y) < pickupRadius) {
          p.collected = true;
          this.audio.play("pickup");
          this.score += 65;
          if (p.kind === "energy") {
            this.vitals.energy = Math.min(100, this.vitals.energy + 18);
            this.spawnFloatingText(p.sprite.x, p.sprite.y - 20, "+18\u26A1 ENERGY", "#bef264");
          } else {
            this.vitals.hydration = Math.min(100, this.vitals.hydration + 22);
            this.spawnFloatingText(p.sprite.x, p.sprite.y - 20, "+22\u{1F4A7} WATER", "#7dd3fc");
          }
          p.sprite.destroy();
          this.pickups.splice(i, 1);
          continue;
        }
        if (p.sprite.x < -80) {
          p.sprite.destroy();
          this.pickups.splice(i, 1);
        }
      }
    }
    clearPickups() {
      for (const p of this.pickups) {
        p.sprite.destroy();
      }
      this.pickups = [];
    }
    updateWeatherAndOverlays(dt) {
      const w = this.scale.width;
      const h = this.scale.height;
      this.darknessOverlay.clear();
      this.weatherGfx.clear();
      if (this.biomeId === "ocean") {
        const hasLure = this.equippedTraits.has("lure");
        const baseDark = this.vitals.disruptionActive ? 0.62 : 0.48;
        this.darknessOverlay.fillStyle(266790, hasLure ? baseDark * 0.42 : baseDark);
        this.darknessOverlay.fillRect(0, 0, w, h);
        if (hasLure) {
          this.darknessOverlay.fillStyle(2282478, 0.14);
          this.darknessOverlay.fillCircle(
            this.creatureContainer.x + 56,
            this.creatureContainer.y - 22,
            170
          );
        }
      }
      if (this.vitals.disruptionActive) {
        if (this.biomeId === "desert") {
          this.darknessOverlay.fillStyle(14251782, 0.24);
          this.darknessOverlay.fillRect(0, 0, w, h);
        } else if (this.biomeId === "tundra") {
          this.darknessOverlay.fillStyle(8246268, 0.22);
          this.darknessOverlay.fillRect(0, 0, w, h);
        }
      }
      const desiredCount = this.vitals.disruptionActive ? 64 : 18;
      while (this.weatherParticles.length < desiredCount) {
        if (this.biomeId === "desert") {
          this.weatherParticles.push({
            x: Math.random() * w,
            y: Math.random() * h,
            vx: this.vitals.disruptionActive ? -import_phaser.default.Math.FloatBetween(380, 620) : -90,
            vy: import_phaser.default.Math.FloatBetween(-20, 35),
            size: this.vitals.disruptionActive ? import_phaser.default.Math.FloatBetween(4, 10) : 3,
            alpha: this.vitals.disruptionActive ? 0.65 : 0.35,
            color: 16639626
          });
        } else if (this.biomeId === "tundra") {
          this.weatherParticles.push({
            x: Math.random() * w,
            y: Math.random() * h,
            vx: this.vitals.disruptionActive ? -import_phaser.default.Math.FloatBetween(260, 440) : -65,
            vy: this.vitals.disruptionActive ? import_phaser.default.Math.FloatBetween(130, 240) : 55,
            size: import_phaser.default.Math.FloatBetween(3, 6),
            alpha: 0.85,
            color: 16777215
          });
        } else {
          this.weatherParticles.push({
            x: Math.random() * w,
            y: Math.random() * h,
            vx: this.vitals.disruptionActive ? -import_phaser.default.Math.FloatBetween(340, 560) : -70,
            vy: import_phaser.default.Math.FloatBetween(-25, 25),
            size: this.vitals.disruptionActive ? 5 : 3,
            alpha: 0.6,
            color: this.vitals.disruptionActive ? 3718648 : 6809849
          });
        }
      }
      for (const pt of this.weatherParticles) {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        if (pt.x < -20) {
          pt.x = w + 15;
          pt.y = Math.random() * h;
        }
        if (pt.y > h + 20) pt.y = -10;
        if (pt.y < -20) pt.y = h + 10;
        this.weatherGfx.fillStyle(pt.color, pt.alpha);
        if (this.vitals.disruptionActive && (this.biomeId === "desert" || this.biomeId === "ocean")) {
          this.weatherGfx.fillRoundedRect(pt.x, pt.y, pt.size * 3.4, Math.max(2, pt.size * 0.45), 2);
        } else {
          this.weatherGfx.fillCircle(pt.x, pt.y, pt.size);
        }
      }
    }
    updateRipples(dt) {
      this.rippleGfx.clear();
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const r = this.ripples[i];
        r.radius += dt * 1150;
        r.alpha = Math.max(0, 1 - r.radius / r.maxRadius) * 0.82;
        if (r.radius >= r.maxRadius) {
          this.ripples.splice(i, 1);
          continue;
        }
        this.rippleGfx.lineStyle(12 * r.alpha + 3, r.color, r.alpha);
        this.rippleGfx.strokeCircle(r.x, r.y, r.radius);
        this.rippleGfx.lineStyle(4, 16777215, r.alpha * 0.6);
        this.rippleGfx.strokeCircle(r.x, r.y, Math.max(4, r.radius - 14));
      }
    }
    updateConfetti(dt) {
      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const c = this.confetti[i];
        c.life += dt;
        if (c.life >= c.maxLife) {
          c.gfx.destroy();
          this.confetti.splice(i, 1);
          continue;
        }
        c.vy += 420 * dt;
        c.gfx.x += c.vx * dt;
        c.gfx.y += c.vy * dt;
        c.gfx.angle += c.rotSpeed * dt;
        c.gfx.setAlpha(1 - c.life / c.maxLife);
      }
    }
    finishExpedition(kind, title, subtitle) {
      this.phase = "result";
      this.clearPickups();
      this.vitals.disruptionActive = false;
      this.vitals.burrowing = false;
      this.burrowMound.setVisible(false);
      const biome = BIOMES[this.biomeId];
      const notes = [];
      let scoreEarned = 0;
      if (kind === "biome_cleared") {
        scoreEarned = 300 + Math.round(this.vitals.energy * 3) + Math.round(this.vitals.hydration * 2) + this.adaptSuccessCount * 50;
        this.score += scoreEarned;
        this.biomesCleared.add(this.biomeId);
        if (this.score > this.highScore) this.highScore = this.score;
        this.audio.play("victory");
        this.triggerBiomeRipple(biome.rippleColor);
        this.spawnConfettiBurst(this.creatureContainer.x, this.creatureContainer.y, 44);
        this.triggerAdaptationPulse("EVOLUTION SUCCESS!", 16436245, true);
        const matched = [...this.equippedTraits].filter(
          (id) => TRAIT_MAP[id].bestBiome === this.biomeId
        );
        if (matched.length > 0) {
          notes.push(
            `Key adaptations: ${matched.map((id) => TRAIT_MAP[id].name).join(" & ")}.`
          );
        }
        if (this.shedCountThisRun > 0) {
          notes.push(
            `Clutch emergency shedding (${this.shedCountThisRun}\xD7) saved metabolic energy!`
          );
        }
        notes.push(`Remaining Energy: ${Math.round(this.vitals.energy)}% \u2022 Hydration: ${Math.round(this.vitals.hydration)}%`);
      } else {
        this.audio.play("crash");
        this.creatureContainer.setAngle(-22);
        this.creatureBase.setTint(16557477).setTintMode(import_phaser.default.TintModes.MULTIPLY);
        const badEquipped = [...this.equippedTraits].filter(
          (id) => TRAIT_MAP[id].badBiomes.includes(this.biomeId)
        );
        if (badEquipped.length > 0) {
          notes.push(
            `Mismatched trait penalty: ${badEquipped.map((id) => TRAIT_MAP[id].name).join(", ")} hurt survival in ${biome.name}.`
          );
        }
        notes.push(`Tip: ${biome.forecastHint}`);
        notes.push("Remember: You can SHED traits mid-run to recover +22\u26A1 energy & stop penalties!");
      }
      const allCleared = BIOME_ORDER.every((b) => this.biomesCleared.has(b));
      const finalKind = kind === "biome_cleared" && allCleared ? "grand_victory" : kind;
      const payload = {
        kind: finalKind,
        biomeId: this.biomeId,
        title: finalKind === "grand_victory" ? "ALL 3 BIOMES MASTERED!" : title,
        subtitle: finalKind === "grand_victory" ? "Your evolutionary designs conquered Desert, Tundra, and Deep Ocean!" : subtitle,
        scoreEarned,
        totalScore: this.score,
        notes,
        canAdvance: kind === "biome_cleared"
      };
      this.bus.emit("expedition:result", payload);
      this.bus.emit("save:needed");
      this.emitState();
    }
    getSnapshot() {
      const screen = this.phase === "title" ? "title" : this.phase === "result" ? "gameover" : "playing";
      return {
        screen,
        phase: this.phase,
        score: this.score,
        highScore: this.highScore,
        lives: this.vitals.energy > 0 ? 1 : 0,
        biomeId: this.biomeId,
        equippedTraits: [...this.equippedTraits],
        budgetUsed: this.getBudgetUsed(),
        budgetMax: METABOLIC_BUDGET_MAX,
        vitals: { ...this.vitals },
        biomesCleared: [...this.biomesCleared],
        player: {
          x: Math.round(this.creatureContainer?.x ?? 0),
          y: Math.round(this.creatureContainer?.y ?? 0)
        }
      };
    }
    emitState() {
      this.bus.emit("state:change", this.getSnapshot());
    }
  };

  // src/ui.ts
  var UIController = class {
    root;
    bus;
    actions;
    audio;
    state = null;
    hoveredTrait = null;
    budgetWarning = "";
    budgetWarningTimer = null;
    disruptionText = null;
    lastResult = null;
    isTouch = window.matchMedia?.("(pointer: coarse)").matches ?? false;
    // Persistent DOM sections
    titleEl;
    topBarEl;
    labDockEl;
    expHudEl;
    expBottomEl;
    disruptionEl;
    resultModalEl;
    constructor(root, bus, actions, audio) {
      this.root = root;
      this.bus = bus;
      this.actions = actions;
      this.audio = audio;
      this.preloadTraitImages();
      this.buildDom();
      this.bindEvents();
    }
    preloadTraitImages() {
      for (const trait of TRAITS) {
        const img = new Image();
        img.src = trait.spritePath;
      }
    }
    buildDom() {
      this.root.innerHTML = "";
      this.titleEl = document.createElement("div");
      this.titleEl.id = "title-screen";
      this.titleEl.innerHTML = `
      <div class="title-hero">
        <div class="title-badge">EVOLUTIONARY BIO-DOME</div>
        <h1 class="title-main">BIOME EVOLUTION LAB</h1>
        <div class="title-sub">Equip traits. Balance metabolic energy. Survive 3 extreme biomes!</div>
      </div>
      <div class="title-footer">
        <button id="btn-start-lab" class="lab-btn lab-btn-primary title-cta" type="button">
          ENTER BIO-DOME LAB
        </button>
        <div id="title-meta" class="title-meta">
          <span class="meta-pill">3 Biomes: Desert \u2022 Tundra \u2022 Deep Ocean</span>
          <span class="meta-pill" id="title-best-pill">Best Score: 0</span>
        </div>
      </div>
    `;
      this.root.appendChild(this.titleEl);
      const startBtn = this.titleEl.querySelector("#btn-start-lab");
      startBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.actions.onStartLab();
      });
      this.topBarEl = document.createElement("div");
      this.topBarEl.id = "top-bar";
      this.topBarEl.className = "hidden";
      this.root.appendChild(this.topBarEl);
      this.expHudEl = document.createElement("div");
      this.expHudEl.id = "expedition-hud";
      this.expHudEl.className = "hidden";
      this.root.appendChild(this.expHudEl);
      this.disruptionEl = document.createElement("div");
      this.disruptionEl.id = "disruption-banner";
      this.disruptionEl.className = "hidden";
      this.root.appendChild(this.disruptionEl);
      this.labDockEl = document.createElement("div");
      this.labDockEl.id = "lab-dock";
      this.labDockEl.className = "hidden pointer-auto";
      this.root.appendChild(this.labDockEl);
      this.expBottomEl = document.createElement("div");
      this.expBottomEl.id = "expedition-bottom";
      this.expBottomEl.className = "hidden";
      this.root.appendChild(this.expBottomEl);
      this.resultModalEl = document.createElement("div");
      this.resultModalEl.id = "result-modal";
      this.resultModalEl.className = "hidden";
      this.root.appendChild(this.resultModalEl);
    }
    bindEvents() {
      this.bus.on("state:change", (snap) => {
        const prevPhase = this.state?.phase;
        const prevBiome = this.state?.biomeId;
        const prevTraitsKey = this.state?.equippedTraits.join(",") ?? "";
        this.state = snap;
        if (prevPhase !== snap.phase) {
          if (snap.phase !== "expedition") {
            this.disruptionText = null;
          }
          if (snap.phase !== "result") {
            this.lastResult = null;
          }
        }
        this.render(
          prevPhase !== snap.phase || prevBiome !== snap.biomeId || prevTraitsKey !== snap.equippedTraits.join(",")
        );
      });
      this.bus.on("ui:budget_warning", (msg) => {
        this.budgetWarning = msg;
        if (this.budgetWarningTimer) window.clearTimeout(this.budgetWarningTimer);
        this.budgetWarningTimer = window.setTimeout(() => {
          this.budgetWarning = "";
          if (this.state?.phase === "lab") this.renderLabDock();
        }, 2200);
        if (this.state?.phase === "lab") this.renderLabDock();
      });
      this.bus.on("expedition:disruption", (info) => {
        this.disruptionText = `\u26A0 ${info.name} ${info.desc}`;
        this.renderDisruptionBanner();
      });
      this.bus.on("expedition:disruption_end", () => {
        this.disruptionText = null;
        this.renderDisruptionBanner();
      });
      this.bus.on("expedition:result", (payload) => {
        this.lastResult = payload;
        this.renderResultModal();
      });
    }
    render(fullRebuild) {
      if (!this.state) return;
      const { phase, highScore, biomesCleared } = this.state;
      this.titleEl.classList.toggle("hidden", phase !== "title");
      this.topBarEl.classList.toggle("hidden", phase !== "lab");
      this.labDockEl.classList.toggle("hidden", phase !== "lab");
      this.expHudEl.classList.toggle("hidden", phase !== "expedition");
      this.expBottomEl.classList.toggle("hidden", phase !== "expedition");
      this.resultModalEl.classList.toggle("hidden", phase !== "result");
      if (phase === "title") {
        const bestEl = this.titleEl.querySelector("#title-best-pill");
        if (bestEl) {
          bestEl.textContent = biomesCleared.length > 0 ? `Best: ${highScore} \u2022 Biomes Cleared: ${biomesCleared.length}/3` : `Best Score: ${highScore}`;
        }
        return;
      }
      if (phase === "lab") {
        if (fullRebuild) {
          this.renderLabTopBar();
          this.renderLabDock();
        }
      } else if (phase === "expedition") {
        this.renderExpeditionHud();
        this.renderDisruptionBanner();
        if (fullRebuild) {
          this.renderExpeditionBottom();
        }
      } else if (phase === "result") {
        this.renderResultModal();
      }
    }
    renderLabTopBar() {
      if (!this.state) return;
      const biome = BIOMES[this.state.biomeId];
      const muted = this.audio.isMuted();
      this.topBarEl.innerHTML = `
      <div class="hud-plate pointer-auto biome-header">
        <span class="biome-pill biome-${biome.id}">${biome.name}</span>
        <div class="biome-tabs">
          ${BIOME_ORDER.map((id) => {
        const b = BIOMES[id];
        const active = id === this.state.biomeId ? "active" : "";
        const cleared = this.state.biomesCleared.includes(id) ? "cleared" : "";
        return `<button type="button" class="biome-tab ${active} ${cleared}" data-biome="${id}">${b.shortName}</button>`;
      }).join("")}
        </div>
        <span style="font-size:12px;font-weight:700;color:#475569;">${biome.forecastTag}</span>
      </div>
      <div class="top-right-controls pointer-auto">
        <div class="score-chip">SCORE: ${this.state.score}</div>
        <button type="button" id="btn-mute-lab" class="lab-btn lab-btn-cream lab-btn-sm" aria-label="Toggle Audio">
          ${muted ? "\u{1F507} Muted" : "\u{1F50A} Audio"}
        </button>
      </div>
    `;
      this.topBarEl.querySelectorAll("[data-biome]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.actions.onSelectBiome(btn.dataset.biome);
        });
      });
      this.topBarEl.querySelector("#btn-mute-lab")?.addEventListener("click", () => {
        this.actions.onToggleMute();
        this.renderLabTopBar();
      });
    }
    renderLabDock() {
      if (!this.state) return;
      const { equippedTraits, budgetUsed, budgetMax, biomeId } = this.state;
      const biome = BIOMES[biomeId];
      const focusTrait = this.hoveredTrait ? TRAIT_MAP[this.hoveredTrait] : null;
      const pipsHtml = Array.from({ length: budgetMax }, (_, idx) => {
        const cls = idx < budgetUsed ? "budget-pip used" : "budget-pip";
        return `<span class="${cls}"></span>`;
      }).join("");
      let tooltipHtml = "";
      if (this.budgetWarning) {
        tooltipHtml = `<span class="tooltip-bad">\u26A1 ${this.budgetWarning}</span>`;
      } else if (focusTrait) {
        tooltipHtml = `
        <span><span class="tooltip-strong">${focusTrait.name} (${focusTrait.cost}\u26A1):</span> ${focusTrait.summary}</span>
        <span><span class="tooltip-good">\u2713 ${focusTrait.strengthNote}</span> &nbsp;|&nbsp; <span class="tooltip-bad">\u2715 ${focusTrait.weaknessNote}</span></span>
      `;
      } else {
        tooltipHtml = `
        <span><span class="tooltip-strong">Forecast (${biome.shortName}):</span> ${biome.forecastHint}</span>
        <span style="color:#94a3b8;">${this.isTouch ? "Tap" : "Click"} traits to equip on your creature</span>
      `;
      }
      this.labDockEl.innerHTML = `
      <div class="lab-main-panel">
        <div class="lab-top-strip">
          <div class="budget-wrap">
            <span class="budget-title">\u26A1 METABOLIC BUDGET: ${budgetUsed}/${budgetMax}</span>
            <div class="budget-pips">${pipsHtml}</div>
          </div>
          <button type="button" id="btn-launch" class="lab-btn lab-btn-amber">
            LAUNCH EXPEDITION \u2192
          </button>
        </div>
        <div class="tooltip-strip">${tooltipHtml}</div>
        <div class="trait-grid">
          ${TRAITS.map((t) => {
        const isEq = equippedTraits.includes(t.id);
        const cantAfford = !isEq && budgetUsed + t.cost > budgetMax;
        return `
              <button
                type="button"
                class="trait-card ${isEq ? "equipped" : ""} ${cantAfford ? "cant-afford" : ""}"
                data-trait="${t.id}"
              >
                <span class="trait-kind-badge ${t.kind}">${t.kind === "behavioral" ? "BEH" : "STR"}</span>
                <span class="trait-cost-badge">${t.cost}\u26A1</span>
                <img class="trait-thumb" src="${t.spritePath}" alt="${t.name}" width="46" height="46" loading="eager" decoding="sync" />
                <span class="trait-name">${t.shortName}</span>
              </button>
            `;
      }).join("")}
        </div>
      </div>
    `;
      this.labDockEl.querySelector("#btn-launch")?.addEventListener("click", () => {
        this.actions.onLaunchExpedition();
      });
      this.labDockEl.querySelectorAll("[data-trait]").forEach((card) => {
        const id = card.dataset.trait;
        card.addEventListener("mouseenter", () => {
          this.hoveredTrait = id;
          this.updateTooltipOnly();
        });
        card.addEventListener("click", () => {
          this.hoveredTrait = id;
          this.actions.onToggleTrait(id);
        });
      });
    }
    updateTooltipOnly() {
      if (!this.state || this.state.phase !== "lab") return;
      const strip = this.labDockEl.querySelector(".tooltip-strip");
      if (!strip || !this.hoveredTrait) return;
      const t = TRAIT_MAP[this.hoveredTrait];
      strip.innerHTML = `
      <span><span class="tooltip-strong">${t.name} (${t.cost}\u26A1):</span> ${t.summary}</span>
      <span><span class="tooltip-good">\u2713 ${t.strengthNote}</span> &nbsp;|&nbsp; <span class="tooltip-bad">\u2715 ${t.weaknessNote}</span></span>
    `;
    }
    renderExpeditionHud() {
      if (!this.state) return;
      const { vitals, biomeId, score } = this.state;
      const biome = BIOMES[biomeId];
      const tempPct = (vitals.temperature + 100) / 200 * 100;
      const tempStatus = vitals.temperature > 55 ? "HOT!" : vitals.temperature < -55 ? "COLD!" : "OPTIMAL";
      const tempWarn = Math.abs(vitals.temperature) > 65 ? "meter-warn" : "";
      const hydroWarn = vitals.hydration < 28 ? "meter-warn" : "";
      const energyWarn = vitals.isSlowed ? "meter-warn" : "";
      const energyColor = vitals.isSlowed ? "#ef4444" : "#facc15";
      const muted = this.audio.isMuted();
      this.expHudEl.innerHTML = `
      <div class="exp-top-row">
        <div class="meters-grid">
          <div class="meter-box ${tempWarn}">
            <div class="meter-label-row">
              <span>\u{1F321} BODY TEMP</span>
              <span>${tempStatus}</span>
            </div>
            <div class="meter-track temp-track">
              <div class="temp-marker" style="left:${tempPct.toFixed(1)}%"></div>
            </div>
          </div>

          <div class="meter-box ${hydroWarn}">
            <div class="meter-label-row">
              <span>\u{1F4A7} HYDRATION</span>
              <span>${Math.round(vitals.hydration)}%</span>
            </div>
            <div class="meter-track">
              <div class="meter-fill" style="width:${vitals.hydration.toFixed(1)}%;background:#38bdf8;"></div>
            </div>
          </div>

          <div class="meter-box ${energyWarn}">
            <div class="meter-label-row">
              <span>\u26A1 ENERGY</span>
              <span>${vitals.isSlowed ? "SLOWED!" : `${Math.round(vitals.energy)}%`}</span>
            </div>
            <div class="meter-track">
              <div class="meter-fill" style="width:${vitals.energy.toFixed(1)}%;background:${energyColor};"></div>
            </div>
          </div>
        </div>

        <div class="progress-box">
          <div class="meter-label-row" style="margin-bottom:2px;">
            <span class="font-display" style="font-size:14px;">${biome.name.toUpperCase()}</span>
            <span>${Math.round(vitals.progress * 100)}% \u2022 ${score} PTS</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${(vitals.progress * 100).toFixed(1)}%"></div>
            <span class="disruption-pin" style="left:${Math.round(biome.disruptionAt * 100)}%" title="${biome.disruptionName}">!</span>
          </div>
        </div>

        <button type="button" id="btn-mute-exp" class="lab-btn lab-btn-cream lab-btn-sm pointer-auto" aria-label="Toggle Audio">
          ${muted ? "\u{1F507}" : "\u{1F50A}"}
        </button>
      </div>
    `;
      this.expHudEl.querySelector("#btn-mute-exp")?.addEventListener("click", () => {
        this.actions.onToggleMute();
        this.renderExpeditionHud();
      });
    }
    renderDisruptionBanner() {
      if (!this.disruptionText || this.state?.phase !== "expedition") {
        this.disruptionEl.classList.add("hidden");
        return;
      }
      this.disruptionEl.classList.remove("hidden");
      this.disruptionEl.textContent = this.disruptionText;
    }
    renderExpeditionBottom() {
      if (!this.state) return;
      const { equippedTraits } = this.state;
      const chipsHtml = equippedTraits.length > 0 ? equippedTraits.map((id) => {
        const t = TRAIT_MAP[id];
        return `
                <button type="button" class="shed-chip" data-shed="${t.id}">
                  <img src="${t.spritePath}" alt="${t.shortName}" />
                  <span>${t.shortName}</span>
                  <span class="shed-tag">SHED +${SHED_ENERGY_RECOVERY}\u26A1</span>
                </button>
              `;
      }).join("") : `<span style="font-size:12px;color:#cbd5e1;">No traits left to shed</span>`;
      const hint = this.isTouch ? "Drag up/down to grab Energy & Water orbs" : "W/S or \u2191/\u2193 to steer \u2022 Click any trait to Emergency Shed";
      this.expBottomEl.innerHTML = `
      <div class="shed-bar pointer-auto">
        <span class="shed-title">EMERGENCY SHED:</span>
        ${chipsHtml}
      </div>
      <div class="controls-hint">${hint}</div>
    `;
      this.expBottomEl.querySelectorAll("[data-shed]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.actions.onShedTrait(btn.dataset.shed);
        });
      });
    }
    renderResultModal() {
      if (!this.lastResult) return;
      const r = this.lastResult;
      const isWin = r.kind !== "metabolic_crash";
      this.resultModalEl.innerHTML = `
      <div class="result-card">
        <h2 class="result-title ${isWin ? "win" : "crash"}">${r.title}</h2>
        <p class="result-body">${r.subtitle}</p>
        <div class="result-notes">
          ${r.notes.map((n) => `<div>\u2022 ${n}</div>`).join("")}
          <div style="margin-top:4px;font-weight:700;">
            ${isWin ? `Expedition Bonus: +${r.scoreEarned} PTS \u2022 ` : ""}Total Score: ${r.totalScore} PTS
          </div>
        </div>
        <div class="result-actions">
          ${r.canAdvance ? `<button type="button" id="btn-next-biome" class="lab-btn lab-btn-primary">
                   ${r.kind === "grand_victory" ? "PLAY NEXT BIOME \u2192" : "NEXT BIOME LAB \u2192"}
                 </button>` : ""}
          <button type="button" id="btn-back-lab" class="lab-btn ${r.canAdvance ? "lab-btn-cream" : "lab-btn-amber"}">
            ${r.canAdvance ? "RE-CUSTOMIZE" : "BACK TO BIO-DOME LAB"}
          </button>
        </div>
      </div>
    `;
      this.resultModalEl.querySelector("#btn-next-biome")?.addEventListener("click", () => {
        this.actions.onAdvanceBiome();
      });
      this.resultModalEl.querySelector("#btn-back-lab")?.addEventListener("click", () => {
        this.actions.onRetryBiome();
      });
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
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f?.u0 === 0 && f?.v0 === 1 && f?.u1 === 1 && f?.v1 === 0;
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
  async function boot() {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    } catch {
    }
    const bus = new eventemitter3_default();
    const audio = new AudioManager(false);
    const scene = new GameScene(bus, audio);
    const uiRoot = document.getElementById("ui-root");
    if (uiRoot) {
      new UIController(
        uiRoot,
        bus,
        {
          onStartLab: () => scene.startLab(),
          onSelectBiome: (id) => scene.selectBiome(id),
          onToggleTrait: (id) => {
            scene.toggleTrait(id);
          },
          onLaunchExpedition: () => scene.launchExpedition(),
          onShedTrait: (id) => {
            scene.shedTrait(id);
          },
          onAdvanceBiome: () => scene.advanceNextBiome(),
          onRetryBiome: () => scene.startLab(),
          onToggleMute: () => {
            const muted = audio.toggleMute();
            saveNow();
            return muted;
          }
        },
        audio
      );
    }
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#102a33",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: (game) => {
          enableTileSpriteHardwareRepeat(game);
          game.canvas.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
          });
        }
      },
      scene: [scene]
    };
    new import_phaser2.default.Game(config);
    const saveNow = () => {
      const snap = scene.getSnapshot();
      persistSave({
        schemaVersion: 1,
        highScore: Math.max(snap.highScore, snap.score),
        biomesCleared: snap.biomesCleared,
        muted: audio.isMuted()
      });
    };
    bus.on("save:needed", saveNow);
    registerAutoSave(() => {
      const snap = scene.getSnapshot();
      return {
        schemaVersion: 1,
        highScore: Math.max(snap.highScore, snap.score),
        biomesCleared: snap.biomesCleared,
        muted: audio.isMuted()
      };
    });
    loadSave().then((saved) => {
      audio.setMuted(saved.muted);
      scene.setPersistedState(saved.highScore, saved.biomesCleared);
    }).catch(() => {
    });
    window.game = {
      get state() {
        return scene.getSnapshot();
      },
      sim(seconds) {
        scene.sim(seconds);
      },
      pause() {
        scene.pause();
      },
      resume() {
        scene.resume();
      },
      startLab() {
        scene.startLab();
      },
      launchExpedition() {
        scene.launchExpedition();
      },
      toggleTrait(id) {
        scene.toggleTrait(id);
      },
      shedTrait(id) {
        scene.shedTrait(id);
      },
      selectBiome(id) {
        scene.selectBiome(id);
      }
    };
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLW9ob3RjNy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2hvd2xlci9kaXN0L2hvd2xlci5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lcy9HYW1lU2NlbmUudHMiLCAiLi4vc3JjL2RhdGEudHMiLCAiLi4vc3JjL3VpLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICIvKiFcbiAqICBob3dsZXIuanMgdjIuMi40XG4gKiAgaG93bGVyanMuY29tXG4gKlxuICogIChjKSAyMDEzLTIwMjAsIEphbWVzIFNpbXBzb24gb2YgR29sZEZpcmUgU3R1ZGlvc1xuICogIGdvbGRmaXJlc3R1ZGlvcy5jb21cbiAqXG4gKiAgTUlUIExpY2Vuc2VcbiAqL1xuXG4oZnVuY3Rpb24oKSB7XG5cbiAgJ3VzZSBzdHJpY3QnO1xuXG4gIC8qKiBHbG9iYWwgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQ3JlYXRlIHRoZSBnbG9iYWwgY29udHJvbGxlci4gQWxsIGNvbnRhaW5lZCBtZXRob2RzIGFuZCBwcm9wZXJ0aWVzIGFwcGx5XG4gICAqIHRvIGFsbCBzb3VuZHMgdGhhdCBhcmUgY3VycmVudGx5IHBsYXlpbmcgb3Igd2lsbCBiZSBpbiB0aGUgZnV0dXJlLlxuICAgKi9cbiAgdmFyIEhvd2xlckdsb2JhbCA9IGZ1bmN0aW9uKCkge1xuICAgIHRoaXMuaW5pdCgpO1xuICB9O1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlID0ge1xuICAgIC8qKlxuICAgICAqIEluaXRpYWxpemUgdGhlIGdsb2JhbCBIb3dsZXIgb2JqZWN0LlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIENyZWF0ZSBhIGdsb2JhbCBJRCBjb3VudGVyLlxuICAgICAgc2VsZi5fY291bnRlciA9IDEwMDA7XG5cbiAgICAgIC8vIFBvb2wgb2YgdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0cy5cbiAgICAgIHNlbGYuX2h0bWw1QXVkaW9Qb29sID0gW107XG4gICAgICBzZWxmLmh0bWw1UG9vbFNpemUgPSAxMDtcblxuICAgICAgLy8gSW50ZXJuYWwgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX2NvZGVjcyA9IHt9O1xuICAgICAgc2VsZi5faG93bHMgPSBbXTtcbiAgICAgIHNlbGYuX211dGVkID0gZmFsc2U7XG4gICAgICBzZWxmLl92b2x1bWUgPSAxO1xuICAgICAgc2VsZi5fY2FuUGxheUV2ZW50ID0gJ2NhbnBsYXl0aHJvdWdoJztcbiAgICAgIHNlbGYuX25hdmlnYXRvciA9ICh0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJiB3aW5kb3cubmF2aWdhdG9yKSA/IHdpbmRvdy5uYXZpZ2F0b3IgOiBudWxsO1xuXG4gICAgICAvLyBQdWJsaWMgcHJvcGVydGllcy5cbiAgICAgIHNlbGYubWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBzZWxmLm5vQXVkaW8gPSBmYWxzZTtcbiAgICAgIHNlbGYudXNpbmdXZWJBdWRpbyA9IHRydWU7XG4gICAgICBzZWxmLmF1dG9TdXNwZW5kID0gdHJ1ZTtcbiAgICAgIHNlbGYuY3R4ID0gbnVsbDtcblxuICAgICAgLy8gU2V0IHRvIGZhbHNlIHRvIGRpc2FibGUgdGhlIGF1dG8gYXVkaW8gdW5sb2NrZXIuXG4gICAgICBzZWxmLmF1dG9VbmxvY2sgPSB0cnVlO1xuXG4gICAgICAvLyBTZXR1cCB0aGUgdmFyaW91cyBzdGF0ZSB2YWx1ZXMgZm9yIGdsb2JhbCB0cmFja2luZy5cbiAgICAgIHNlbGYuX3NldHVwKCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBnbG9iYWwgdm9sdW1lIGZvciBhbGwgc291bmRzLlxuICAgICAqIEBwYXJhbSAge0Zsb2F0fSB2b2wgVm9sdW1lIGZyb20gMC4wIHRvIDEuMC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXIvRmxvYXR9ICAgICBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCB2b2x1bWUuXG4gICAgICovXG4gICAgdm9sdW1lOiBmdW5jdGlvbih2b2wpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG4gICAgICB2b2wgPSBwYXJzZUZsb2F0KHZvbCk7XG5cbiAgICAgIC8vIElmIHdlIGRvbid0IGhhdmUgYW4gQXVkaW9Db250ZXh0IGNyZWF0ZWQgeWV0LCBydW4gdGhlIHNldHVwLlxuICAgICAgaWYgKCFzZWxmLmN0eCkge1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICBpZiAodHlwZW9mIHZvbCAhPT0gJ3VuZGVmaW5lZCcgJiYgdm9sID49IDAgJiYgdm9sIDw9IDEpIHtcbiAgICAgICAgc2VsZi5fdm9sdW1lID0gdm9sO1xuXG4gICAgICAgIC8vIERvbid0IHVwZGF0ZSBhbnkgb2YgdGhlIG5vZGVzIGlmIHdlIGFyZSBtdXRlZC5cbiAgICAgICAgaWYgKHNlbGYuX211dGVkKSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBXaGVuIHVzaW5nIFdlYiBBdWRpbywgd2UganVzdCBuZWVkIHRvIGFkanVzdCB0aGUgbWFzdGVyIGdhaW4uXG4gICAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgICBzZWxmLm1hc3RlckdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2wsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFuZCBjaGFuZ2Ugdm9sdW1lIGZvciBhbGwgSFRNTDUgYXVkaW8gbm9kZXMuXG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAvLyBHZXQgYWxsIG9mIHRoZSBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2hvd2xzW2ldLl9nZXRTb3VuZElkcygpO1xuXG4gICAgICAgICAgICAvLyBMb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgY2hhbmdlIHRoZSB2b2x1bWVzLlxuICAgICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9ob3dsc1tpXS5fc291bmRCeUlkKGlkc1tqXSk7XG5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUudm9sdW1lID0gc291bmQuX3ZvbHVtZSAqIHZvbDtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZi5fdm9sdW1lO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIYW5kbGUgbXV0aW5nIGFuZCB1bm11dGluZyBnbG9iYWxseS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBtdXRlZCBJcyBtdXRlZCBvciBub3QuXG4gICAgICovXG4gICAgbXV0ZTogZnVuY3Rpb24obXV0ZWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIElmIHdlIGRvbid0IGhhdmUgYW4gQXVkaW9Db250ZXh0IGNyZWF0ZWQgeWV0LCBydW4gdGhlIHNldHVwLlxuICAgICAgaWYgKCFzZWxmLmN0eCkge1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9tdXRlZCA9IG11dGVkO1xuXG4gICAgICAvLyBXaXRoIFdlYiBBdWRpbywgd2UganVzdCBuZWVkIHRvIG11dGUgdGhlIG1hc3RlciBnYWluLlxuICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICBzZWxmLm1hc3RlckdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZShtdXRlZCA/IDAgOiBzZWxmLl92b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgfVxuXG4gICAgICAvLyBMb29wIHRocm91Z2ggYW5kIG11dGUgYWxsIEhUTUw1IEF1ZGlvIG5vZGVzLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAvLyBMb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgbWFyayB0aGUgYXVkaW8gbm9kZSBhcyBtdXRlZC5cbiAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9ob3dsc1tpXS5fc291bmRCeUlkKGlkc1tqXSk7XG5cbiAgICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5tdXRlZCA9IChtdXRlZCkgPyB0cnVlIDogc291bmQuX211dGVkO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSGFuZGxlIHN0b3BwaW5nIGFsbCBzb3VuZHMgZ2xvYmFsbHkuXG4gICAgICovXG4gICAgc3RvcDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBMb29wIHRocm91Z2ggYWxsIEhvd2xzIGFuZCBzdG9wIHRoZW0uXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgc2VsZi5faG93bHNbaV0uc3RvcCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogVW5sb2FkIGFuZCBkZXN0cm95IGFsbCBjdXJyZW50bHkgbG9hZGVkIEhvd2wgb2JqZWN0cy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgdW5sb2FkOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIGZvciAodmFyIGk9c2VsZi5faG93bHMubGVuZ3RoLTE7IGk+PTA7IGktLSkge1xuICAgICAgICBzZWxmLl9ob3dsc1tpXS51bmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ3JlYXRlIGEgbmV3IEF1ZGlvQ29udGV4dCB0byBtYWtlIHN1cmUgaXQgaXMgZnVsbHkgcmVzZXQuXG4gICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvICYmIHNlbGYuY3R4ICYmIHR5cGVvZiBzZWxmLmN0eC5jbG9zZSAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHguY2xvc2UoKTtcbiAgICAgICAgc2VsZi5jdHggPSBudWxsO1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2hlY2sgZm9yIGNvZGVjIHN1cHBvcnQgb2Ygc3BlY2lmaWMgZXh0ZW5zaW9uLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gZXh0IEF1ZGlvIGZpbGUgZXh0ZW50aW9uLlxuICAgICAqIEByZXR1cm4ge0Jvb2xlYW59XG4gICAgICovXG4gICAgY29kZWNzOiBmdW5jdGlvbihleHQpIHtcbiAgICAgIHJldHVybiAodGhpcyB8fCBIb3dsZXIpLl9jb2RlY3NbZXh0LnJlcGxhY2UoL154LS8sICcnKV07XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFNldHVwIHZhcmlvdXMgc3RhdGUgdmFsdWVzIGZvciBnbG9iYWwgdHJhY2tpbmcuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9zZXR1cDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBLZWVwcyB0cmFjayBvZiB0aGUgc3VzcGVuZC9yZXN1bWUgc3RhdGUgb2YgdGhlIEF1ZGlvQ29udGV4dC5cbiAgICAgIHNlbGYuc3RhdGUgPSBzZWxmLmN0eCA/IHNlbGYuY3R4LnN0YXRlIHx8ICdzdXNwZW5kZWQnIDogJ3N1c3BlbmRlZCc7XG5cbiAgICAgIC8vIEF1dG9tYXRpY2FsbHkgYmVnaW4gdGhlIDMwLXNlY29uZCBzdXNwZW5kIHByb2Nlc3NcbiAgICAgIHNlbGYuX2F1dG9TdXNwZW5kKCk7XG5cbiAgICAgIC8vIENoZWNrIGlmIGF1ZGlvIGlzIGF2YWlsYWJsZS5cbiAgICAgIGlmICghc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIE5vIGF1ZGlvIGlzIGF2YWlsYWJsZSBvbiB0aGlzIHN5c3RlbSBpZiBub0F1ZGlvIGlzIHNldCB0byB0cnVlLlxuICAgICAgICBpZiAodHlwZW9mIEF1ZGlvICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICB2YXIgdGVzdCA9IG5ldyBBdWRpbygpO1xuXG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGUgY2FucGxheXRocm91Z2ggZXZlbnQgaXMgYXZhaWxhYmxlLlxuICAgICAgICAgICAgaWYgKHR5cGVvZiB0ZXN0Lm9uY2FucGxheXRocm91Z2ggPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2NhblBsYXlFdmVudCA9ICdjYW5wbGF5JztcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9IGNhdGNoKGUpIHtcbiAgICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gVGVzdCB0byBtYWtlIHN1cmUgYXVkaW8gaXNuJ3QgZGlzYWJsZWQgaW4gSW50ZXJuZXQgRXhwbG9yZXIuXG4gICAgICB0cnkge1xuICAgICAgICB2YXIgdGVzdCA9IG5ldyBBdWRpbygpO1xuICAgICAgICBpZiAodGVzdC5tdXRlZCkge1xuICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgIH0gY2F0Y2ggKGUpIHt9XG5cbiAgICAgIC8vIENoZWNrIGZvciBzdXBwb3J0ZWQgY29kZWNzLlxuICAgICAgaWYgKCFzZWxmLm5vQXVkaW8pIHtcbiAgICAgICAgc2VsZi5fc2V0dXBDb2RlY3MoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGZvciBicm93c2VyIHN1cHBvcnQgZm9yIHZhcmlvdXMgY29kZWNzIGFuZCBjYWNoZSB0aGUgcmVzdWx0cy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3NldHVwQ29kZWNzOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG4gICAgICB2YXIgYXVkaW9UZXN0ID0gbnVsbDtcblxuICAgICAgLy8gTXVzdCB3cmFwIGluIGEgdHJ5L2NhdGNoIGJlY2F1c2UgSUUxMSBpbiBzZXJ2ZXIgbW9kZSB0aHJvd3MgYW4gZXJyb3IuXG4gICAgICB0cnkge1xuICAgICAgICBhdWRpb1Rlc3QgPSAodHlwZW9mIEF1ZGlvICE9PSAndW5kZWZpbmVkJykgPyBuZXcgQXVkaW8oKSA6IG51bGw7XG4gICAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIGlmICghYXVkaW9UZXN0IHx8IHR5cGVvZiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUgIT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIHZhciBtcGVnVGVzdCA9IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXBlZzsnKS5yZXBsYWNlKC9ebm8kLywgJycpO1xuXG4gICAgICAvLyBPcGVyYSB2ZXJzaW9uIDwzMyBoYXMgbWl4ZWQgTVAzIHN1cHBvcnQsIHNvIHdlIG5lZWQgdG8gY2hlY2sgZm9yIGFuZCBibG9jayBpdC5cbiAgICAgIHZhciB1YSA9IHNlbGYuX25hdmlnYXRvciA/IHNlbGYuX25hdmlnYXRvci51c2VyQWdlbnQgOiAnJztcbiAgICAgIHZhciBjaGVja09wZXJhID0gdWEubWF0Y2goL09QUlxcLyhcXGQrKS9nKTtcbiAgICAgIHZhciBpc09sZE9wZXJhID0gKGNoZWNrT3BlcmEgJiYgcGFyc2VJbnQoY2hlY2tPcGVyYVswXS5zcGxpdCgnLycpWzFdLCAxMCkgPCAzMyk7XG4gICAgICB2YXIgY2hlY2tTYWZhcmkgPSB1YS5pbmRleE9mKCdTYWZhcmknKSAhPT0gLTEgJiYgdWEuaW5kZXhPZignQ2hyb21lJykgPT09IC0xO1xuICAgICAgdmFyIHNhZmFyaVZlcnNpb24gPSB1YS5tYXRjaCgvVmVyc2lvblxcLyguKj8pIC8pO1xuICAgICAgdmFyIGlzT2xkU2FmYXJpID0gKGNoZWNrU2FmYXJpICYmIHNhZmFyaVZlcnNpb24gJiYgcGFyc2VJbnQoc2FmYXJpVmVyc2lvblsxXSwgMTApIDwgMTUpO1xuXG4gICAgICBzZWxmLl9jb2RlY3MgPSB7XG4gICAgICAgIG1wMzogISEoIWlzT2xkT3BlcmEgJiYgKG1wZWdUZXN0IHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXAzOycpLnJlcGxhY2UoL15ubyQvLCAnJykpKSxcbiAgICAgICAgbXBlZzogISFtcGVnVGVzdCxcbiAgICAgICAgb3B1czogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL29nZzsgY29kZWNzPVwib3B1c1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgb2dnOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG9nYTogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL29nZzsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICB3YXY6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2F2OyBjb2RlY3M9XCIxXCInKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dhdicpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBhYWM6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgY2FmOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1jYWY7JykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbTRhOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbTRhOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbTRhOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtNGI6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tNGI7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tNGI7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG1wNDogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW1wNDsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wNDsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgd2ViYTogISEoIWlzT2xkU2FmYXJpICYmIGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2VibTsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpKSxcbiAgICAgICAgd2VibTogISEoIWlzT2xkU2FmYXJpICYmIGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2VibTsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpKSxcbiAgICAgICAgZG9sYnk6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDQ7IGNvZGVjcz1cImVjLTNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGZsYWM6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1mbGFjOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vZmxhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKVxuICAgICAgfTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFNvbWUgYnJvd3NlcnMvZGV2aWNlcyB3aWxsIG9ubHkgYWxsb3cgYXVkaW8gdG8gYmUgcGxheWVkIGFmdGVyIGEgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgKiBBdHRlbXB0IHRvIGF1dG9tYXRpY2FsbHkgdW5sb2NrIGF1ZGlvIG9uIHRoZSBmaXJzdCB1c2VyIGludGVyYWN0aW9uLlxuICAgICAqIENvbmNlcHQgZnJvbTogaHR0cDovL3BhdWxiYWthdXMuY29tL3R1dG9yaWFscy9odG1sNS93ZWItYXVkaW8tb24taW9zL1xuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfdW5sb2NrQXVkaW86IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gT25seSBydW4gdGhpcyBpZiBXZWIgQXVkaW8gaXMgc3VwcG9ydGVkIGFuZCBpdCBoYXNuJ3QgYWxyZWFkeSBiZWVuIHVubG9ja2VkLlxuICAgICAgaWYgKHNlbGYuX2F1ZGlvVW5sb2NrZWQgfHwgIXNlbGYuY3R4KSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fYXVkaW9VbmxvY2tlZCA9IGZhbHNlO1xuICAgICAgc2VsZi5hdXRvVW5sb2NrID0gZmFsc2U7XG5cbiAgICAgIC8vIFNvbWUgbW9iaWxlIGRldmljZXMvcGxhdGZvcm1zIGhhdmUgZGlzdG9ydGlvbiBpc3N1ZXMgd2hlbiBvcGVuaW5nL2Nsb3NpbmcgdGFicyBhbmQvb3Igd2ViIHZpZXdzLlxuICAgICAgLy8gQnVncyBpbiB0aGUgYnJvd3NlciAoZXNwZWNpYWxseSBNb2JpbGUgU2FmYXJpKSBjYW4gY2F1c2UgdGhlIHNhbXBsZVJhdGUgdG8gY2hhbmdlIGZyb20gNDQxMDAgdG8gNDgwMDAuXG4gICAgICAvLyBCeSBjYWxsaW5nIEhvd2xlci51bmxvYWQoKSwgd2UgY3JlYXRlIGEgbmV3IEF1ZGlvQ29udGV4dCB3aXRoIHRoZSBjb3JyZWN0IHNhbXBsZVJhdGUuXG4gICAgICBpZiAoIXNlbGYuX21vYmlsZVVubG9hZGVkICYmIHNlbGYuY3R4LnNhbXBsZVJhdGUgIT09IDQ0MTAwKSB7XG4gICAgICAgIHNlbGYuX21vYmlsZVVubG9hZGVkID0gdHJ1ZTtcbiAgICAgICAgc2VsZi51bmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2NyYXRjaCBidWZmZXIgZm9yIGVuYWJsaW5nIGlPUyB0byBkaXNwb3NlIG9mIHdlYiBhdWRpbyBidWZmZXJzIGNvcnJlY3RseSwgYXMgcGVyOlxuICAgICAgLy8gaHR0cDovL3N0YWNrb3ZlcmZsb3cuY29tL3F1ZXN0aW9ucy8yNDExOTY4NFxuICAgICAgc2VsZi5fc2NyYXRjaEJ1ZmZlciA9IHNlbGYuY3R4LmNyZWF0ZUJ1ZmZlcigxLCAxLCAyMjA1MCk7XG5cbiAgICAgIC8vIENhbGwgdGhpcyBtZXRob2Qgb24gdG91Y2ggc3RhcnQgdG8gY3JlYXRlIGFuZCBwbGF5IGEgYnVmZmVyLFxuICAgICAgLy8gdGhlbiBjaGVjayBpZiB0aGUgYXVkaW8gYWN0dWFsbHkgcGxheWVkIHRvIGRldGVybWluZSBpZlxuICAgICAgLy8gYXVkaW8gaGFzIG5vdyBiZWVuIHVubG9ja2VkIG9uIGlPUywgQW5kcm9pZCwgZXRjLlxuICAgICAgdmFyIHVubG9jayA9IGZ1bmN0aW9uKGUpIHtcbiAgICAgICAgLy8gQ3JlYXRlIGEgcG9vbCBvZiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3RzIHRoYXQgY2FuXG4gICAgICAgIC8vIGJlIHVzZWQgZm9yIHBsYXlpbmcgc291bmRzIHdpdGhvdXQgdXNlciBpbnRlcmFjdGlvbi4gSFRNTDVcbiAgICAgICAgLy8gQXVkaW8gb2JqZWN0cyBtdXN0IGJlIGluZGl2aWR1YWxseSB1bmxvY2tlZCwgYXMgb3Bwb3NlZFxuICAgICAgICAvLyB0byB0aGUgV2ViQXVkaW8gQVBJIHdoaWNoIG9ubHkgbmVlZHMgYSBzaW5nbGUgYWN0aXZhdGlvbi5cbiAgICAgICAgLy8gVGhpcyBtdXN0IG9jY3VyIGJlZm9yZSBXZWJBdWRpbyBzZXR1cCBvciB0aGUgc291cmNlLm9uZW5kZWRcbiAgICAgICAgLy8gZXZlbnQgd2lsbCBub3QgZmlyZS5cbiAgICAgICAgd2hpbGUgKHNlbGYuX2h0bWw1QXVkaW9Qb29sLmxlbmd0aCA8IHNlbGYuaHRtbDVQb29sU2l6ZSkge1xuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICB2YXIgYXVkaW9Ob2RlID0gbmV3IEF1ZGlvKCk7XG5cbiAgICAgICAgICAgIC8vIE1hcmsgdGhpcyBBdWRpbyBvYmplY3QgYXMgdW5sb2NrZWQgdG8gZW5zdXJlIGl0IGNhbiBnZXQgcmV0dXJuZWRcbiAgICAgICAgICAgIC8vIHRvIHRoZSB1bmxvY2tlZCBwb29sIHdoZW4gcmVsZWFzZWQuXG4gICAgICAgICAgICBhdWRpb05vZGUuX3VubG9ja2VkID0gdHJ1ZTtcblxuICAgICAgICAgICAgLy8gQWRkIHRoZSBhdWRpbyBub2RlIHRvIHRoZSBwb29sLlxuICAgICAgICAgICAgc2VsZi5fcmVsZWFzZUh0bWw1QXVkaW8oYXVkaW9Ob2RlKTtcbiAgICAgICAgICB9IGNhdGNoIChlKSB7XG4gICAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFueSBhc3NpZ25lZCBhdWRpbyBub2RlcyBhbmQgdW5sb2NrIHRoZW0uXG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAvLyBHZXQgYWxsIG9mIHRoZSBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2hvd2xzW2ldLl9nZXRTb3VuZElkcygpO1xuXG4gICAgICAgICAgICAvLyBMb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgdW5sb2NrIHRoZSBhdWRpbyBub2Rlcy5cbiAgICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX25vZGUuX3VubG9ja2VkKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuX3VubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5sb2FkKCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBGaXggQW5kcm9pZCBjYW4gbm90IHBsYXkgaW4gc3VzcGVuZCBzdGF0ZS5cbiAgICAgICAgc2VsZi5fYXV0b1Jlc3VtZSgpO1xuXG4gICAgICAgIC8vIENyZWF0ZSBhbiBlbXB0eSBidWZmZXIuXG4gICAgICAgIHZhciBzb3VyY2UgPSBzZWxmLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IHNlbGYuX3NjcmF0Y2hCdWZmZXI7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KHNlbGYuY3R4LmRlc3RpbmF0aW9uKTtcblxuICAgICAgICAvLyBQbGF5IHRoZSBlbXB0eSBidWZmZXIuXG4gICAgICAgIGlmICh0eXBlb2Ygc291cmNlLnN0YXJ0ID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNvdXJjZS5ub3RlT24oMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc291cmNlLnN0YXJ0KDApO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2FsbGluZyByZXN1bWUoKSBvbiBhIHN0YWNrIGluaXRpYXRlZCBieSB1c2VyIGdlc3R1cmUgaXMgd2hhdCBhY3R1YWxseSB1bmxvY2tzIHRoZSBhdWRpbyBvbiBBbmRyb2lkIENocm9tZSA+PSA1NS5cbiAgICAgICAgaWYgKHR5cGVvZiBzZWxmLmN0eC5yZXN1bWUgPT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgICBzZWxmLmN0eC5yZXN1bWUoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldHVwIGEgdGltZW91dCB0byBjaGVjayB0aGF0IHdlIGFyZSB1bmxvY2tlZCBvbiB0aGUgbmV4dCBldmVudCBsb29wLlxuICAgICAgICBzb3VyY2Uub25lbmRlZCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNvdXJjZS5kaXNjb25uZWN0KDApO1xuXG4gICAgICAgICAgLy8gVXBkYXRlIHRoZSB1bmxvY2tlZCBzdGF0ZSBhbmQgcHJldmVudCB0aGlzIGNoZWNrIGZyb20gaGFwcGVuaW5nIGFnYWluLlxuICAgICAgICAgIHNlbGYuX2F1ZGlvVW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gUmVtb3ZlIHRoZSB0b3VjaCBzdGFydCBsaXN0ZW5lci5cbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCd0b3VjaHN0YXJ0JywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCd0b3VjaGVuZCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcignY2xpY2snLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2ssIHRydWUpO1xuXG4gICAgICAgICAgLy8gTGV0IGFsbCBzb3VuZHMga25vdyB0aGF0IGF1ZGlvIGhhcyBiZWVuIHVubG9ja2VkLlxuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgc2VsZi5faG93bHNbaV0uX2VtaXQoJ3VubG9jaycpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcbiAgICAgIH07XG5cbiAgICAgIC8vIFNldHVwIGEgdG91Y2ggc3RhcnQgbGlzdGVuZXIgdG8gYXR0ZW1wdCBhbiB1bmxvY2sgaW4uXG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCd0b3VjaHN0YXJ0JywgdW5sb2NrLCB0cnVlKTtcbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ3RvdWNoZW5kJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2ssIHRydWUpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IGFuIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdCBmcm9tIHRoZSBwb29sLiBJZiBub25lIGFyZSBsZWZ0LFxuICAgICAqIHJldHVybiBhIG5ldyBBdWRpbyBvYmplY3QgYW5kIHRocm93IGEgd2FybmluZy5cbiAgICAgKiBAcmV0dXJuIHtBdWRpb30gSFRNTDUgQXVkaW8gb2JqZWN0LlxuICAgICAqL1xuICAgIF9vYnRhaW5IdG1sNUF1ZGlvOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIFJldHVybiB0aGUgbmV4dCBvYmplY3QgZnJvbSB0aGUgcG9vbCBpZiBvbmUgZXhpc3RzLlxuICAgICAgaWYgKHNlbGYuX2h0bWw1QXVkaW9Qb29sLmxlbmd0aCkge1xuICAgICAgICByZXR1cm4gc2VsZi5faHRtbDVBdWRpb1Bvb2wucG9wKCk7XG4gICAgICB9XG5cbiAgICAgIC8vLkNoZWNrIGlmIHRoZSBhdWRpbyBpcyBsb2NrZWQgYW5kIHRocm93IGEgd2FybmluZy5cbiAgICAgIHZhciB0ZXN0UGxheSA9IG5ldyBBdWRpbygpLnBsYXkoKTtcbiAgICAgIGlmICh0ZXN0UGxheSAmJiB0eXBlb2YgUHJvbWlzZSAhPT0gJ3VuZGVmaW5lZCcgJiYgKHRlc3RQbGF5IGluc3RhbmNlb2YgUHJvbWlzZSB8fCB0eXBlb2YgdGVzdFBsYXkudGhlbiA9PT0gJ2Z1bmN0aW9uJykpIHtcbiAgICAgICAgdGVzdFBsYXkuY2F0Y2goZnVuY3Rpb24oKSB7XG4gICAgICAgICAgY29uc29sZS53YXJuKCdIVE1MNSBBdWRpbyBwb29sIGV4aGF1c3RlZCwgcmV0dXJuaW5nIHBvdGVudGlhbGx5IGxvY2tlZCBhdWRpbyBvYmplY3QuJyk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gbmV3IEF1ZGlvKCk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybiBhbiBhY3RpdmF0ZWQgSFRNTDUgQXVkaW8gb2JqZWN0IHRvIHRoZSBwb29sLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfcmVsZWFzZUh0bWw1QXVkaW86IGZ1bmN0aW9uKGF1ZGlvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBEb24ndCBhZGQgYXVkaW8gdG8gdGhlIHBvb2wgaWYgd2UgZG9uJ3Qga25vdyBpZiBpdCBoYXMgYmVlbiB1bmxvY2tlZC5cbiAgICAgIGlmIChhdWRpby5fdW5sb2NrZWQpIHtcbiAgICAgICAgc2VsZi5faHRtbDVBdWRpb1Bvb2wucHVzaChhdWRpbyk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBBdXRvbWF0aWNhbGx5IHN1c3BlbmQgdGhlIFdlYiBBdWRpbyBBdWRpb0NvbnRleHQgYWZ0ZXIgbm8gc291bmQgaGFzIHBsYXllZCBmb3IgMzAgc2Vjb25kcy5cbiAgICAgKiBUaGlzIHNhdmVzIHByb2Nlc3NpbmcvZW5lcmd5IGFuZCBmaXhlcyB2YXJpb3VzIGJyb3dzZXItc3BlY2lmaWMgYnVncyB3aXRoIGF1ZGlvIGdldHRpbmcgc3R1Y2suXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9hdXRvU3VzcGVuZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICghc2VsZi5hdXRvU3VzcGVuZCB8fCAhc2VsZi5jdHggfHwgdHlwZW9mIHNlbGYuY3R4LnN1c3BlbmQgPT09ICd1bmRlZmluZWQnIHx8ICFIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIGlmIGFueSBzb3VuZHMgYXJlIHBsYXlpbmcuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgIGZvciAodmFyIGo9MDsgajxzZWxmLl9ob3dsc1tpXS5fc291bmRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl9zb3VuZHNbal0uX3BhdXNlZCkge1xuICAgICAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gc291bmQgaGFzIHBsYXllZCBhZnRlciAzMCBzZWNvbmRzLCBzdXNwZW5kIHRoZSBjb250ZXh0LlxuICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gc2V0VGltZW91dChmdW5jdGlvbigpIHtcbiAgICAgICAgaWYgKCFzZWxmLmF1dG9TdXNwZW5kKSB7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gbnVsbDtcbiAgICAgICAgc2VsZi5zdGF0ZSA9ICdzdXNwZW5kaW5nJztcblxuICAgICAgICAvLyBIYW5kbGUgdXBkYXRpbmcgdGhlIHN0YXRlIG9mIHRoZSBhdWRpbyBjb250ZXh0IGFmdGVyIHN1c3BlbmRpbmcuXG4gICAgICAgIHZhciBoYW5kbGVTdXNwZW5zaW9uID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGF0ZSA9ICdzdXNwZW5kZWQnO1xuXG4gICAgICAgICAgaWYgKHNlbGYuX3Jlc3VtZUFmdGVyU3VzcGVuZCkge1xuICAgICAgICAgICAgZGVsZXRlIHNlbGYuX3Jlc3VtZUFmdGVyU3VzcGVuZDtcbiAgICAgICAgICAgIHNlbGYuX2F1dG9SZXN1bWUoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gRWl0aGVyIHRoZSBzdGF0ZSBnZXRzIHN1c3BlbmRlZCBvciBpdCBpcyBpbnRlcnJ1cHRlZC5cbiAgICAgICAgLy8gRWl0aGVyIHdheSwgd2UgbmVlZCB0byB1cGRhdGUgdGhlIHN0YXRlIHRvIHN1c3BlbmRlZC5cbiAgICAgICAgc2VsZi5jdHguc3VzcGVuZCgpLnRoZW4oaGFuZGxlU3VzcGVuc2lvbiwgaGFuZGxlU3VzcGVuc2lvbik7XG4gICAgICB9LCAzMDAwMCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBBdXRvbWF0aWNhbGx5IHJlc3VtZSB0aGUgV2ViIEF1ZGlvIEF1ZGlvQ29udGV4dCB3aGVuIGEgbmV3IHNvdW5kIGlzIHBsYXllZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX2F1dG9SZXN1bWU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoIXNlbGYuY3R4IHx8IHR5cGVvZiBzZWxmLmN0eC5yZXN1bWUgPT09ICd1bmRlZmluZWQnIHx8ICFIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmIChzZWxmLnN0YXRlID09PSAncnVubmluZycgJiYgc2VsZi5jdHguc3RhdGUgIT09ICdpbnRlcnJ1cHRlZCcgJiYgc2VsZi5fc3VzcGVuZFRpbWVyKSB7XG4gICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCBzZWxmLnN0YXRlID09PSAncnVubmluZycgJiYgc2VsZi5jdHguc3RhdGUgPT09ICdpbnRlcnJ1cHRlZCcpIHtcbiAgICAgICAgc2VsZi5jdHgucmVzdW1lKCkudGhlbihmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnN0YXRlID0gJ3J1bm5pbmcnO1xuXG4gICAgICAgICAgLy8gRW1pdCB0byBhbGwgSG93bHMgdGhhdCB0aGUgYXVkaW8gaGFzIHJlc3VtZWQuXG4gICAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBzZWxmLl9ob3dsc1tpXS5fZW1pdCgncmVzdW1lJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICBpZiAoc2VsZi5fc3VzcGVuZFRpbWVyKSB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChzZWxmLnN0YXRlID09PSAnc3VzcGVuZGluZycpIHtcbiAgICAgICAgc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kID0gdHJ1ZTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuICB9O1xuXG4gIC8vIFNldHVwIHRoZSBnbG9iYWwgYXVkaW8gY29udHJvbGxlci5cbiAgdmFyIEhvd2xlciA9IG5ldyBIb3dsZXJHbG9iYWwoKTtcblxuICAvKiogR3JvdXAgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQ3JlYXRlIGFuIGF1ZGlvIGdyb3VwIGNvbnRyb2xsZXIuXG4gICAqIEBwYXJhbSB7T2JqZWN0fSBvIFBhc3NlZCBpbiBwcm9wZXJ0aWVzIGZvciB0aGlzIGdyb3VwLlxuICAgKi9cbiAgdmFyIEhvd2wgPSBmdW5jdGlvbihvKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gVGhyb3cgYW4gZXJyb3IgaWYgbm8gc291cmNlIGlzIHByb3ZpZGVkLlxuICAgIGlmICghby5zcmMgfHwgby5zcmMubGVuZ3RoID09PSAwKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdBbiBhcnJheSBvZiBzb3VyY2UgZmlsZXMgbXVzdCBiZSBwYXNzZWQgd2l0aCBhbnkgbmV3IEhvd2wuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgc2VsZi5pbml0KG8pO1xuICB9O1xuICBIb3dsLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIGEgbmV3IEhvd2wgZ3JvdXAgb2JqZWN0LlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gbyBQYXNzZWQgaW4gcHJvcGVydGllcyBmb3IgdGhpcyBncm91cC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIGluaXQ6IGZ1bmN0aW9uKG8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIUhvd2xlci5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2V0dXAgdXNlci1kZWZpbmVkIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX2F1dG9wbGF5ID0gby5hdXRvcGxheSB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX2Zvcm1hdCA9ICh0eXBlb2Ygby5mb3JtYXQgIT09ICdzdHJpbmcnKSA/IG8uZm9ybWF0IDogW28uZm9ybWF0XTtcbiAgICAgIHNlbGYuX2h0bWw1ID0gby5odG1sNSB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX211dGVkID0gby5tdXRlIHx8IGZhbHNlO1xuICAgICAgc2VsZi5fbG9vcCA9IG8ubG9vcCB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX3Bvb2wgPSBvLnBvb2wgfHwgNTtcbiAgICAgIHNlbGYuX3ByZWxvYWQgPSAodHlwZW9mIG8ucHJlbG9hZCA9PT0gJ2Jvb2xlYW4nIHx8IG8ucHJlbG9hZCA9PT0gJ21ldGFkYXRhJykgPyBvLnByZWxvYWQgOiB0cnVlO1xuICAgICAgc2VsZi5fcmF0ZSA9IG8ucmF0ZSB8fCAxO1xuICAgICAgc2VsZi5fc3ByaXRlID0gby5zcHJpdGUgfHwge307XG4gICAgICBzZWxmLl9zcmMgPSAodHlwZW9mIG8uc3JjICE9PSAnc3RyaW5nJykgPyBvLnNyYyA6IFtvLnNyY107XG4gICAgICBzZWxmLl92b2x1bWUgPSBvLnZvbHVtZSAhPT0gdW5kZWZpbmVkID8gby52b2x1bWUgOiAxO1xuICAgICAgc2VsZi5feGhyID0ge1xuICAgICAgICBtZXRob2Q6IG8ueGhyICYmIG8ueGhyLm1ldGhvZCA/IG8ueGhyLm1ldGhvZCA6ICdHRVQnLFxuICAgICAgICBoZWFkZXJzOiBvLnhociAmJiBvLnhoci5oZWFkZXJzID8gby54aHIuaGVhZGVycyA6IG51bGwsXG4gICAgICAgIHdpdGhDcmVkZW50aWFsczogby54aHIgJiYgby54aHIud2l0aENyZWRlbnRpYWxzID8gby54aHIud2l0aENyZWRlbnRpYWxzIDogZmFsc2UsXG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBhbGwgb3RoZXIgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fZHVyYXRpb24gPSAwO1xuICAgICAgc2VsZi5fc3RhdGUgPSAndW5sb2FkZWQnO1xuICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICBzZWxmLl9lbmRUaW1lcnMgPSB7fTtcbiAgICAgIHNlbGYuX3F1ZXVlID0gW107XG4gICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuXG4gICAgICAvLyBTZXR1cCBldmVudCBsaXN0ZW5lcnMuXG4gICAgICBzZWxmLl9vbmVuZCA9IG8ub25lbmQgPyBbe2ZuOiBvLm9uZW5kfV0gOiBbXTtcbiAgICAgIHNlbGYuX29uZmFkZSA9IG8ub25mYWRlID8gW3tmbjogby5vbmZhZGV9XSA6IFtdO1xuICAgICAgc2VsZi5fb25sb2FkID0gby5vbmxvYWQgPyBbe2ZuOiBvLm9ubG9hZH1dIDogW107XG4gICAgICBzZWxmLl9vbmxvYWRlcnJvciA9IG8ub25sb2FkZXJyb3IgPyBbe2ZuOiBvLm9ubG9hZGVycm9yfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGxheWVycm9yID0gby5vbnBsYXllcnJvciA/IFt7Zm46IG8ub25wbGF5ZXJyb3J9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wYXVzZSA9IG8ub25wYXVzZSA/IFt7Zm46IG8ub25wYXVzZX1dIDogW107XG4gICAgICBzZWxmLl9vbnBsYXkgPSBvLm9ucGxheSA/IFt7Zm46IG8ub25wbGF5fV0gOiBbXTtcbiAgICAgIHNlbGYuX29uc3RvcCA9IG8ub25zdG9wID8gW3tmbjogby5vbnN0b3B9XSA6IFtdO1xuICAgICAgc2VsZi5fb25tdXRlID0gby5vbm11dGUgPyBbe2ZuOiBvLm9ubXV0ZX1dIDogW107XG4gICAgICBzZWxmLl9vbnZvbHVtZSA9IG8ub252b2x1bWUgPyBbe2ZuOiBvLm9udm9sdW1lfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucmF0ZSA9IG8ub25yYXRlID8gW3tmbjogby5vbnJhdGV9XSA6IFtdO1xuICAgICAgc2VsZi5fb25zZWVrID0gby5vbnNlZWsgPyBbe2ZuOiBvLm9uc2Vla31dIDogW107XG4gICAgICBzZWxmLl9vbnVubG9jayA9IG8ub251bmxvY2sgPyBbe2ZuOiBvLm9udW5sb2NrfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucmVzdW1lID0gW107XG5cbiAgICAgIC8vIFdlYiBBdWRpbyBvciBIVE1MNSBBdWRpbz9cbiAgICAgIHNlbGYuX3dlYkF1ZGlvID0gSG93bGVyLnVzaW5nV2ViQXVkaW8gJiYgIXNlbGYuX2h0bWw1O1xuXG4gICAgICAvLyBBdXRvbWF0aWNhbGx5IHRyeSB0byBlbmFibGUgYXVkaW8uXG4gICAgICBpZiAodHlwZW9mIEhvd2xlci5jdHggIT09ICd1bmRlZmluZWQnICYmIEhvd2xlci5jdHggJiYgSG93bGVyLmF1dG9VbmxvY2spIHtcbiAgICAgICAgSG93bGVyLl91bmxvY2tBdWRpbygpO1xuICAgICAgfVxuXG4gICAgICAvLyBLZWVwIHRyYWNrIG9mIHRoaXMgSG93bCBncm91cCBpbiB0aGUgZ2xvYmFsIGNvbnRyb2xsZXIuXG4gICAgICBIb3dsZXIuX2hvd2xzLnB1c2goc2VsZik7XG5cbiAgICAgIC8vIElmIHRoZXkgc2VsZWN0ZWQgYXV0b3BsYXksIGFkZCBhIHBsYXkgZXZlbnQgdG8gdGhlIGxvYWQgcXVldWUuXG4gICAgICBpZiAoc2VsZi5fYXV0b3BsYXkpIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwbGF5JyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5wbGF5KCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9hZCB0aGUgc291cmNlIGZpbGUgdW5sZXNzIG90aGVyd2lzZSBzcGVjaWZpZWQuXG4gICAgICBpZiAoc2VsZi5fcHJlbG9hZCAmJiBzZWxmLl9wcmVsb2FkICE9PSAnbm9uZScpIHtcbiAgICAgICAgc2VsZi5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMb2FkIHRoZSBhdWRpbyBmaWxlLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBsb2FkOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciB1cmwgPSBudWxsO1xuXG4gICAgICAvLyBJZiBubyBhdWRpbyBpcyBhdmFpbGFibGUsIHF1aXQgaW1tZWRpYXRlbHkuXG4gICAgICBpZiAoSG93bGVyLm5vQXVkaW8pIHtcbiAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vIGF1ZGlvIHN1cHBvcnQuJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gTWFrZSBzdXJlIG91ciBzb3VyY2UgaXMgaW4gYW4gYXJyYXkuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuX3NyYyA9PT0gJ3N0cmluZycpIHtcbiAgICAgICAgc2VsZi5fc3JjID0gW3NlbGYuX3NyY107XG4gICAgICB9XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCB0aGUgc291cmNlcyBhbmQgcGljayB0aGUgZmlyc3Qgb25lIHRoYXQgaXMgY29tcGF0aWJsZS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zcmMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgdmFyIGV4dCwgc3RyO1xuXG4gICAgICAgIGlmIChzZWxmLl9mb3JtYXQgJiYgc2VsZi5fZm9ybWF0W2ldKSB7XG4gICAgICAgICAgLy8gSWYgYW4gZXh0ZW5zaW9uIHdhcyBzcGVjaWZpZWQsIHVzZSB0aGF0IGluc3RlYWQuXG4gICAgICAgICAgZXh0ID0gc2VsZi5fZm9ybWF0W2ldO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291cmNlIGlzIGEgc3RyaW5nLlxuICAgICAgICAgIHN0ciA9IHNlbGYuX3NyY1tpXTtcbiAgICAgICAgICBpZiAodHlwZW9mIHN0ciAhPT0gJ3N0cmluZycpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdOb24tc3RyaW5nIGZvdW5kIGluIHNlbGVjdGVkIGF1ZGlvIHNvdXJjZXMgLSBpZ25vcmluZy4nKTtcbiAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIEV4dHJhY3QgdGhlIGZpbGUgZXh0ZW5zaW9uIGZyb20gdGhlIFVSTCBvciBiYXNlNjQgZGF0YSBVUkkuXG4gICAgICAgICAgZXh0ID0gL15kYXRhOmF1ZGlvXFwvKFteOyxdKyk7L2kuZXhlYyhzdHIpO1xuICAgICAgICAgIGlmICghZXh0KSB7XG4gICAgICAgICAgICBleHQgPSAvXFwuKFteLl0rKSQvLmV4ZWMoc3RyLnNwbGl0KCc/JywgMSlbMF0pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChleHQpIHtcbiAgICAgICAgICAgIGV4dCA9IGV4dFsxXS50b0xvd2VyQ2FzZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvZyBhIHdhcm5pbmcgaWYgbm8gZXh0ZW5zaW9uIHdhcyBmb3VuZC5cbiAgICAgICAgaWYgKCFleHQpIHtcbiAgICAgICAgICBjb25zb2xlLndhcm4oJ05vIGZpbGUgZXh0ZW5zaW9uIHdhcyBmb3VuZC4gQ29uc2lkZXIgdXNpbmcgdGhlIFwiZm9ybWF0XCIgcHJvcGVydHkgb3Igc3BlY2lmeSBhbiBleHRlbnNpb24uJyk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDaGVjayBpZiB0aGlzIGV4dGVuc2lvbiBpcyBhdmFpbGFibGUuXG4gICAgICAgIGlmIChleHQgJiYgSG93bGVyLmNvZGVjcyhleHQpKSB7XG4gICAgICAgICAgdXJsID0gc2VsZi5fc3JjW2ldO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICghdXJsKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdObyBjb2RlYyBzdXBwb3J0IGZvciBzZWxlY3RlZCBhdWRpbyBzb3VyY2VzLicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX3NyYyA9IHVybDtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRpbmcnO1xuXG4gICAgICAvLyBJZiB0aGUgaG9zdGluZyBwYWdlIGlzIEhUVFBTIGFuZCB0aGUgc291cmNlIGlzbid0LFxuICAgICAgLy8gZHJvcCBkb3duIHRvIEhUTUw1IEF1ZGlvIHRvIGF2b2lkIE1peGVkIENvbnRlbnQgZXJyb3JzLlxuICAgICAgaWYgKHdpbmRvdy5sb2NhdGlvbi5wcm90b2NvbCA9PT0gJ2h0dHBzOicgJiYgdXJsLnNsaWNlKDAsIDUpID09PSAnaHR0cDonKSB7XG4gICAgICAgIHNlbGYuX2h0bWw1ID0gdHJ1ZTtcbiAgICAgICAgc2VsZi5fd2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgIH1cblxuICAgICAgLy8gQ3JlYXRlIGEgbmV3IHNvdW5kIG9iamVjdCBhbmQgYWRkIGl0IHRvIHRoZSBwb29sLlxuICAgICAgbmV3IFNvdW5kKHNlbGYpO1xuXG4gICAgICAvLyBMb2FkIGFuZCBkZWNvZGUgdGhlIGF1ZGlvIGRhdGEgZm9yIHBsYXliYWNrLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgIGxvYWRCdWZmZXIoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQbGF5IGEgc291bmQgb3IgcmVzdW1lIHByZXZpb3VzIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge1N0cmluZy9OdW1iZXJ9IHNwcml0ZSAgIFNwcml0ZSBuYW1lIGZvciBzcHJpdGUgcGxheWJhY2sgb3Igc291bmQgaWQgdG8gY29udGludWUgcHJldmlvdXMuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gaW50ZXJuYWwgSW50ZXJuYWwgVXNlOiB0cnVlIHByZXZlbnRzIGV2ZW50IGZpcmluZy5cbiAgICAgKiBAcmV0dXJuIHtOdW1iZXJ9ICAgICAgICAgIFNvdW5kIElELlxuICAgICAqL1xuICAgIHBsYXk6IGZ1bmN0aW9uKHNwcml0ZSwgaW50ZXJuYWwpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBpZCA9IG51bGw7XG5cbiAgICAgIC8vIERldGVybWluZSBpZiBhIHNwcml0ZSwgc291bmQgaWQgb3Igbm90aGluZyB3YXMgcGFzc2VkXG4gICAgICBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgaWQgPSBzcHJpdGU7XG4gICAgICAgIHNwcml0ZSA9IG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHR5cGVvZiBzcHJpdGUgPT09ICdzdHJpbmcnICYmIHNlbGYuX3N0YXRlID09PSAnbG9hZGVkJyAmJiAhc2VsZi5fc3ByaXRlW3Nwcml0ZV0pIHtcbiAgICAgICAgLy8gSWYgdGhlIHBhc3NlZCBzcHJpdGUgZG9lc24ndCBleGlzdCwgZG8gbm90aGluZy5cbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHR5cGVvZiBzcHJpdGUgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIC8vIFVzZSB0aGUgZGVmYXVsdCBzb3VuZCBzcHJpdGUgKHBsYXlzIHRoZSBmdWxsIGF1ZGlvIGxlbmd0aCkuXG4gICAgICAgIHNwcml0ZSA9ICdfX2RlZmF1bHQnO1xuXG4gICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgc2luZ2xlIHBhdXNlZCBzb3VuZCB0aGF0IGlzbid0IGVuZGVkLlxuICAgICAgICAvLyBJZiB0aGVyZSBpcywgcGxheSB0aGF0IHNvdW5kLiBJZiBub3QsIGNvbnRpbnVlIGFzIHVzdWFsLlxuICAgICAgICBpZiAoIXNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgdmFyIG51bSA9IDA7XG4gICAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fcGF1c2VkICYmICFzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgICAgIG51bSsrO1xuICAgICAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1tpXS5faWQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKG51bSA9PT0gMSkge1xuICAgICAgICAgICAgc3ByaXRlID0gbnVsbDtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgaWQgPSBudWxsO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBHZXQgdGhlIHNlbGVjdGVkIG5vZGUsIG9yIGdldCBvbmUgZnJvbSB0aGUgcG9vbC5cbiAgICAgIHZhciBzb3VuZCA9IGlkID8gc2VsZi5fc291bmRCeUlkKGlkKSA6IHNlbGYuX2luYWN0aXZlU291bmQoKTtcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGRvZXNuJ3QgZXhpc3QsIGRvIG5vdGhpbmcuXG4gICAgICBpZiAoIXNvdW5kKSB7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfVxuXG4gICAgICAvLyBTZWxlY3QgdGhlIHNwcml0ZSBkZWZpbml0aW9uLlxuICAgICAgaWYgKGlkICYmICFzcHJpdGUpIHtcbiAgICAgICAgc3ByaXRlID0gc291bmQuX3Nwcml0ZSB8fCAnX19kZWZhdWx0JztcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIHdlIG11c3Qgd2FpdCB0byBnZXQgdGhlIGF1ZGlvJ3MgZHVyYXRpb24uXG4gICAgICAvLyBXZSBhbHNvIG5lZWQgdG8gd2FpdCB0byBtYWtlIHN1cmUgd2UgZG9uJ3QgcnVuIGludG8gcmFjZSBjb25kaXRpb25zIHdpdGhcbiAgICAgIC8vIHRoZSBvcmRlciBvZiBmdW5jdGlvbiBjYWxscy5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgICAgLy8gU2V0IHRoZSBzcHJpdGUgdmFsdWUgb24gdGhpcyBzb3VuZC5cbiAgICAgICAgc291bmQuX3Nwcml0ZSA9IHNwcml0ZTtcblxuICAgICAgICAvLyBNYXJrIHRoaXMgc291bmQgYXMgbm90IGVuZGVkIGluIGNhc2UgYW5vdGhlciBzb3VuZCBpcyBwbGF5ZWQgYmVmb3JlIHRoaXMgb25lIGxvYWRzLlxuICAgICAgICBzb3VuZC5fZW5kZWQgPSBmYWxzZTtcblxuICAgICAgICAvLyBBZGQgdGhlIHNvdW5kIHRvIHRoZSBxdWV1ZSB0byBiZSBwbGF5ZWQgb24gbG9hZC5cbiAgICAgICAgdmFyIHNvdW5kSWQgPSBzb3VuZC5faWQ7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGxheScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGxheShzb3VuZElkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzb3VuZElkO1xuICAgICAgfVxuXG4gICAgICAvLyBEb24ndCBwbGF5IHRoZSBzb3VuZCBpZiBhbiBpZCB3YXMgcGFzc2VkIGFuZCBpdCBpcyBhbHJlYWR5IHBsYXlpbmcuXG4gICAgICBpZiAoaWQgJiYgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgLy8gVHJpZ2dlciB0aGUgcGxheSBldmVudCwgaW4gb3JkZXIgdG8ga2VlcCBpdGVyYXRpbmcgdGhyb3VnaCBxdWV1ZS5cbiAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgIHNlbGYuX2xvYWRRdWV1ZSgncGxheScpO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIHNvdW5kLl9pZDtcbiAgICAgIH1cblxuICAgICAgLy8gTWFrZSBzdXJlIHRoZSBBdWRpb0NvbnRleHQgaXNuJ3Qgc3VzcGVuZGVkLCBhbmQgcmVzdW1lIGl0IGlmIGl0IGlzLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgIEhvd2xlci5fYXV0b1Jlc3VtZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyBEZXRlcm1pbmUgaG93IGxvbmcgdG8gcGxheSBmb3IgYW5kIHdoZXJlIHRvIHN0YXJ0IHBsYXlpbmcuXG4gICAgICB2YXIgc2VlayA9IE1hdGgubWF4KDAsIHNvdW5kLl9zZWVrID4gMCA/IHNvdW5kLl9zZWVrIDogc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gLyAxMDAwKTtcbiAgICAgIHZhciBkdXJhdGlvbiA9IE1hdGgubWF4KDAsICgoc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc3ByaXRlXVsxXSkgLyAxMDAwKSAtIHNlZWspO1xuICAgICAgdmFyIHRpbWVvdXQgPSAoZHVyYXRpb24gKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcbiAgICAgIHZhciBzdGFydCA9IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdIC8gMTAwMDtcbiAgICAgIHZhciBzdG9wID0gKHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdICsgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMV0pIC8gMTAwMDtcbiAgICAgIHNvdW5kLl9zcHJpdGUgPSBzcHJpdGU7XG5cbiAgICAgIC8vIE1hcmsgdGhlIHNvdW5kIGFzIGVuZGVkIGluc3RhbnRseSBzbyB0aGF0IHRoaXMgYXN5bmMgcGxheWJhY2tcbiAgICAgIC8vIGRvZXNuJ3QgZ2V0IGdyYWJiZWQgYnkgYW5vdGhlciBjYWxsIHRvIHBsYXkgd2hpbGUgdGhpcyBvbmUgd2FpdHMgdG8gc3RhcnQuXG4gICAgICBzb3VuZC5fZW5kZWQgPSBmYWxzZTtcblxuICAgICAgLy8gVXBkYXRlIHRoZSBwYXJhbWV0ZXJzIG9mIHRoZSBzb3VuZC5cbiAgICAgIHZhciBzZXRQYXJhbXMgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgc291bmQuX3BhdXNlZCA9IGZhbHNlO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNlZWs7XG4gICAgICAgIHNvdW5kLl9zdGFydCA9IHN0YXJ0O1xuICAgICAgICBzb3VuZC5fc3RvcCA9IHN0b3A7XG4gICAgICAgIHNvdW5kLl9sb29wID0gISEoc291bmQuX2xvb3AgfHwgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMl0pO1xuICAgICAgfTtcblxuICAgICAgLy8gRW5kIHRoZSBzb3VuZCBpbnN0YW50bHkgaWYgc2VlayBpcyBhdCB0aGUgZW5kLlxuICAgICAgaWYgKHNlZWsgPj0gc3RvcCkge1xuICAgICAgICBzZWxmLl9lbmRlZChzb3VuZCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQmVnaW4gdGhlIGFjdHVhbCBwbGF5YmFjay5cbiAgICAgIHZhciBub2RlID0gc291bmQuX25vZGU7XG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgLy8gRmlyZSB0aGlzIHdoZW4gdGhlIHNvdW5kIGlzIHJlYWR5IHRvIHBsYXkgdG8gYmVnaW4gV2ViIEF1ZGlvIHBsYXliYWNrLlxuICAgICAgICB2YXIgcGxheVdlYkF1ZGlvID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICBzZXRQYXJhbXMoKTtcbiAgICAgICAgICBzZWxmLl9yZWZyZXNoQnVmZmVyKHNvdW5kKTtcblxuICAgICAgICAgIC8vIFNldHVwIHRoZSBwbGF5YmFjayBwYXJhbXMuXG4gICAgICAgICAgdmFyIHZvbCA9IChzb3VuZC5fbXV0ZWQgfHwgc2VsZi5fbXV0ZWQpID8gMCA6IHNvdW5kLl92b2x1bWU7XG4gICAgICAgICAgbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgc291bmQuX3BsYXlTdGFydCA9IEhvd2xlci5jdHguY3VycmVudFRpbWU7XG5cbiAgICAgICAgICAvLyBQbGF5IHRoZSBzb3VuZCB1c2luZyB0aGUgc3VwcG9ydGVkIG1ldGhvZC5cbiAgICAgICAgICBpZiAodHlwZW9mIG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0ID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgc291bmQuX2xvb3AgPyBub2RlLmJ1ZmZlclNvdXJjZS5ub3RlR3JhaW5PbigwLCBzZWVrLCA4NjQwMCkgOiBub2RlLmJ1ZmZlclNvdXJjZS5ub3RlR3JhaW5PbigwLCBzZWVrLCBkdXJhdGlvbik7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHNvdW5kLl9sb29wID8gbm9kZS5idWZmZXJTb3VyY2Uuc3RhcnQoMCwgc2VlaywgODY0MDApIDogbm9kZS5idWZmZXJTb3VyY2Uuc3RhcnQoMCwgc2VlaywgZHVyYXRpb24pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFN0YXJ0IGEgbmV3IHRpbWVyIGlmIG5vbmUgaXMgcHJlc2VudC5cbiAgICAgICAgICBpZiAodGltZW91dCAhPT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgc2V0VGltZW91dChmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgICAgICAgICAgfSwgMCk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuXG4gICAgICAgIGlmIChIb3dsZXIuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBIb3dsZXIuY3R4LnN0YXRlICE9PSAnaW50ZXJydXB0ZWQnKSB7XG4gICAgICAgICAgcGxheVdlYkF1ZGlvKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gV2FpdCBmb3IgdGhlIGF1ZGlvIGNvbnRleHQgdG8gcmVzdW1lIGJlZm9yZSBwbGF5aW5nLlxuICAgICAgICAgIHNlbGYub25jZSgncmVzdW1lJywgcGxheVdlYkF1ZGlvKTtcblxuICAgICAgICAgIC8vIENhbmNlbCB0aGUgZW5kIHRpbWVyLlxuICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gRmlyZSB0aGlzIHdoZW4gdGhlIHNvdW5kIGlzIHJlYWR5IHRvIHBsYXkgdG8gYmVnaW4gSFRNTDUgQXVkaW8gcGxheWJhY2suXG4gICAgICAgIHZhciBwbGF5SHRtbDUgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBub2RlLmN1cnJlbnRUaW1lID0gc2VlaztcbiAgICAgICAgICBub2RlLm11dGVkID0gc291bmQuX211dGVkIHx8IHNlbGYuX211dGVkIHx8IEhvd2xlci5fbXV0ZWQgfHwgbm9kZS5tdXRlZDtcbiAgICAgICAgICBub2RlLnZvbHVtZSA9IHNvdW5kLl92b2x1bWUgKiBIb3dsZXIudm9sdW1lKCk7XG4gICAgICAgICAgbm9kZS5wbGF5YmFja1JhdGUgPSBzb3VuZC5fcmF0ZTtcblxuICAgICAgICAgIC8vIFNvbWUgYnJvd3NlcnMgd2lsbCB0aHJvdyBhbiBlcnJvciBpZiB0aGlzIGlzIGNhbGxlZCB3aXRob3V0IHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciBwbGF5ID0gbm9kZS5wbGF5KCk7XG5cbiAgICAgICAgICAgIC8vIFN1cHBvcnQgb2xkZXIgYnJvd3NlcnMgdGhhdCBkb24ndCBzdXBwb3J0IHByb21pc2VzLCBhbmQgdGh1cyBkb24ndCBoYXZlIHRoaXMgaXNzdWUuXG4gICAgICAgICAgICBpZiAocGxheSAmJiB0eXBlb2YgUHJvbWlzZSAhPT0gJ3VuZGVmaW5lZCcgJiYgKHBsYXkgaW5zdGFuY2VvZiBQcm9taXNlIHx8IHR5cGVvZiBwbGF5LnRoZW4gPT09ICdmdW5jdGlvbicpKSB7XG4gICAgICAgICAgICAgIC8vIEltcGxlbWVudHMgYSBsb2NrIHRvIHByZXZlbnQgRE9NRXhjZXB0aW9uOiBUaGUgcGxheSgpIHJlcXVlc3Qgd2FzIGludGVycnVwdGVkIGJ5IGEgY2FsbCB0byBwYXVzZSgpLlxuICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG5cbiAgICAgICAgICAgICAgLy8gU2V0IHBhcmFtIHZhbHVlcyBpbW1lZGlhdGVseS5cbiAgICAgICAgICAgICAgc2V0UGFyYW1zKCk7XG5cbiAgICAgICAgICAgICAgLy8gUmVsZWFzZXMgdGhlIGxvY2sgYW5kIGV4ZWN1dGVzIHF1ZXVlZCBhY3Rpb25zLlxuICAgICAgICAgICAgICBwbGF5XG4gICAgICAgICAgICAgICAgLnRoZW4oZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgICAgICAgICAgbm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgLmNhdGNoKGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXllcnJvcicsIHNvdW5kLl9pZCwgJ1BsYXliYWNrIHdhcyB1bmFibGUgdG8gc3RhcnQuIFRoaXMgaXMgbW9zdCBjb21tb25seSBhbiBpc3N1ZSAnICtcbiAgICAgICAgICAgICAgICAgICAgJ29uIG1vYmlsZSBkZXZpY2VzIGFuZCBDaHJvbWUgd2hlcmUgcGxheWJhY2sgd2FzIG5vdCB3aXRoaW4gYSB1c2VyIGludGVyYWN0aW9uLicpO1xuXG4gICAgICAgICAgICAgICAgICAvLyBSZXNldCB0aGUgZW5kZWQgYW5kIHBhdXNlZCB2YWx1ZXMuXG4gICAgICAgICAgICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgICAgICBzZXRQYXJhbXMoKTtcbiAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFNldHRpbmcgcmF0ZSBiZWZvcmUgcGxheWluZyB3b24ndCB3b3JrIGluIElFLCBzbyB3ZSBzZXQgaXQgYWdhaW4gaGVyZS5cbiAgICAgICAgICAgIG5vZGUucGxheWJhY2tSYXRlID0gc291bmQuX3JhdGU7XG5cbiAgICAgICAgICAgIC8vIElmIHRoZSBub2RlIGlzIHN0aWxsIHBhdXNlZCwgdGhlbiB3ZSBjYW4gYXNzdW1lIHRoZXJlIHdhcyBhIHBsYXliYWNrIGlzc3VlLlxuICAgICAgICAgICAgaWYgKG5vZGUucGF1c2VkKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXllcnJvcicsIHNvdW5kLl9pZCwgJ1BsYXliYWNrIHdhcyB1bmFibGUgdG8gc3RhcnQuIFRoaXMgaXMgbW9zdCBjb21tb25seSBhbiBpc3N1ZSAnICtcbiAgICAgICAgICAgICAgICAnb24gbW9iaWxlIGRldmljZXMgYW5kIENocm9tZSB3aGVyZSBwbGF5YmFjayB3YXMgbm90IHdpdGhpbiBhIHVzZXIgaW50ZXJhY3Rpb24uJyk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gU2V0dXAgdGhlIGVuZCB0aW1lciBvbiBzcHJpdGVzIG9yIGxpc3RlbiBmb3IgdGhlIGVuZGVkIGV2ZW50LlxuICAgICAgICAgICAgaWYgKHNwcml0ZSAhPT0gJ19fZGVmYXVsdCcgfHwgc291bmQuX2xvb3ApIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgICAgLy8gRmlyZSBlbmRlZCBvbiB0aGlzIGF1ZGlvIG5vZGUuXG4gICAgICAgICAgICAgICAgc2VsZi5fZW5kZWQoc291bmQpO1xuXG4gICAgICAgICAgICAgICAgLy8gQ2xlYXIgdGhpcyBsaXN0ZW5lci5cbiAgICAgICAgICAgICAgICBub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0sIGZhbHNlKTtcbiAgICAgICAgICAgICAgfTtcbiAgICAgICAgICAgICAgbm9kZS5hZGRFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdLCBmYWxzZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsIGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIElmIHRoaXMgaXMgc3RyZWFtaW5nIGF1ZGlvLCBtYWtlIHN1cmUgdGhlIHNyYyBpcyBzZXQgYW5kIGxvYWQgYWdhaW4uXG4gICAgICAgIGlmIChub2RlLnNyYyA9PT0gJ2RhdGE6YXVkaW8vd2F2O2Jhc2U2NCxVa2xHUmlnQUFBQlhRVlpGWm0xMElCSUFBQUFCQUFFQVJLd0FBSWhZQVFBQ0FCQUFBQUJrWVhSaEFnQUFBQUVBJykge1xuICAgICAgICAgIG5vZGUuc3JjID0gc2VsZi5fc3JjO1xuICAgICAgICAgIG5vZGUubG9hZCgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUGxheSBpbW1lZGlhdGVseSBpZiByZWFkeSwgb3Igd2FpdCBmb3IgdGhlICdjYW5wbGF5dGhyb3VnaCdlIHZlbnQuXG4gICAgICAgIHZhciBsb2FkZWROb1JlYWR5U3RhdGUgPSAod2luZG93ICYmIHdpbmRvdy5lamVjdGEpIHx8ICghbm9kZS5yZWFkeVN0YXRlICYmIEhvd2xlci5fbmF2aWdhdG9yLmlzQ29jb29uSlMpO1xuICAgICAgICBpZiAobm9kZS5yZWFkeVN0YXRlID49IDMgfHwgbG9hZGVkTm9SZWFkeVN0YXRlKSB7XG4gICAgICAgICAgcGxheUh0bWw1KCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSB0cnVlO1xuICAgICAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRpbmcnO1xuXG4gICAgICAgICAgdmFyIGxpc3RlbmVyID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkZWQnO1xuICAgICAgICAgICAgXG4gICAgICAgICAgICAvLyBCZWdpbiBwbGF5YmFjay5cbiAgICAgICAgICAgIHBsYXlIdG1sNSgpO1xuXG4gICAgICAgICAgICAvLyBDbGVhciB0aGlzIGxpc3RlbmVyLlxuICAgICAgICAgICAgbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBsaXN0ZW5lciwgZmFsc2UpO1xuICAgICAgICAgIH07XG4gICAgICAgICAgbm9kZS5hZGRFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBsaXN0ZW5lciwgZmFsc2UpO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIHRoZSBlbmQgdGltZXIuXG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzb3VuZC5faWQ7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFBhdXNlIHBsYXliYWNrIGFuZCBzYXZlIGN1cnJlbnQgcG9zaXRpb24uXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgSUQgKGVtcHR5IHRvIHBhdXNlIGFsbCBpbiBncm91cCkuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBwYXVzZTogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQgb3IgYSBwbGF5KCkgcHJvbWlzZSBpcyBwZW5kaW5nLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gcGF1c2Ugd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BhdXNlJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5wYXVzZShpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgcGF1c2VkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcblxuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBDbGVhciB0aGUgZW5kIHRpbWVyLlxuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkc1tpXSk7XG5cbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kICYmICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgICAgLy8gUmVzZXQgdGhlIHNlZWsgcG9zaXRpb24uXG4gICAgICAgICAgc291bmQuX3NlZWsgPSBzZWxmLnNlZWsoaWRzW2ldKTtcbiAgICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VuZCBoYXMgYmVlbiBjcmVhdGVkLlxuICAgICAgICAgICAgICBpZiAoIXNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uubm90ZU9mZigwKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCgwKTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIC8vIENsZWFuIHVwIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAgICAgICAgICBzZWxmLl9jbGVhbkJ1ZmZlcihzb3VuZC5fbm9kZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKCFpc05hTihzb3VuZC5fbm9kZS5kdXJhdGlvbikgfHwgc291bmQuX25vZGUuZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBhdXNlKCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gRmlyZSB0aGUgcGF1c2UgZXZlbnQsIHVubGVzcyBgdHJ1ZWAgaXMgcGFzc2VkIGFzIHRoZSAybmQgYXJndW1lbnQuXG4gICAgICAgIGlmICghYXJndW1lbnRzWzFdKSB7XG4gICAgICAgICAgc2VsZi5fZW1pdCgncGF1c2UnLCBzb3VuZCA/IHNvdW5kLl9pZCA6IG51bGwpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTdG9wIHBsYXliYWNrIGFuZCByZXNldCB0byBzdGFydC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRCAoZW1wdHkgdG8gc3RvcCBhbGwgaW4gZ3JvdXApLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGludGVybmFsIEludGVybmFsIFVzZTogdHJ1ZSBwcmV2ZW50cyBldmVudCBmaXJpbmcuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBzdG9wOiBmdW5jdGlvbihpZCwgaW50ZXJuYWwpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBzdG9wIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdzdG9wJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5zdG9wKGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBzdG9wcGVkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcblxuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBDbGVhciB0aGUgZW5kIHRpbWVyLlxuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkc1tpXSk7XG5cbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgLy8gUmVzZXQgdGhlIHNlZWsgcG9zaXRpb24uXG4gICAgICAgICAgc291bmQuX3NlZWsgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBTdG9wIGN1cnJlbnRseSBydW5uaW5nIGZhZGVzLlxuICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdW5kJ3MgQXVkaW9CdWZmZXJTb3VyY2VOb2RlIGhhcyBiZWVuIGNyZWF0ZWQuXG4gICAgICAgICAgICAgIGlmIChzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLm5vdGVPZmYoMCk7XG4gICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wKDApO1xuICAgICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICAgIC8vIENsZWFuIHVwIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAgICAgICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSBlbHNlIGlmICghaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pIHx8IHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wYXVzZSgpO1xuXG4gICAgICAgICAgICAgIC8vIElmIHRoaXMgaXMgYSBsaXZlIHN0cmVhbSwgc3RvcCBkb3dubG9hZCBvbmNlIHRoZSBhdWRpbyBpcyBzdG9wcGVkLlxuICAgICAgICAgICAgICBpZiAoc291bmQuX25vZGUuZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICAgICAgc2VsZi5fY2xlYXJTb3VuZChzb3VuZC5fbm9kZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdzdG9wJywgc291bmQuX2lkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIE11dGUvdW5tdXRlIGEgc2luZ2xlIHNvdW5kIG9yIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IG11dGVkIFNldCB0byB0cnVlIHRvIG11dGUgYW5kIGZhbHNlIHRvIHVubXV0ZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgIFRoZSBzb3VuZCBJRCB0byB1cGRhdGUgKG9taXQgdG8gbXV0ZS91bm11dGUgYWxsKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG11dGU6IGZ1bmN0aW9uKG11dGVkLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIG11dGUgd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJ3x8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnbXV0ZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYubXV0ZShtdXRlZCwgaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIGFwcGx5aW5nIG11dGUvdW5tdXRlIHRvIGFsbCBzb3VuZHMsIHVwZGF0ZSB0aGUgZ3JvdXAncyB2YWx1ZS5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIGlmICh0eXBlb2YgbXV0ZWQgPT09ICdib29sZWFuJykge1xuICAgICAgICAgIHNlbGYuX211dGVkID0gbXV0ZWQ7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGYuX211dGVkO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIG11dGVkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcblxuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICBzb3VuZC5fbXV0ZWQgPSBtdXRlZDtcblxuICAgICAgICAgIC8vIENhbmNlbCBhY3RpdmUgZmFkZSBhbmQgc2V0IHRoZSB2b2x1bWUgdG8gdGhlIGVuZCB2YWx1ZS5cbiAgICAgICAgICBpZiAoc291bmQuX2ludGVydmFsKSB7XG4gICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShzb3VuZC5faWQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZShtdXRlZCA/IDAgOiBzb3VuZC5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5tdXRlZCA9IEhvd2xlci5fbXV0ZWQgPyB0cnVlIDogbXV0ZWQ7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnbXV0ZScsIHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIHZvbHVtZSBvZiB0aGlzIHNvdW5kIG9yIG9mIHRoZSBIb3dsIGdyb3VwLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICB2b2x1bWUoKSAtPiBSZXR1cm5zIHRoZSBncm91cCdzIHZvbHVtZSB2YWx1ZS5cbiAgICAgKiAgIHZvbHVtZShpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHZvbHVtZS5cbiAgICAgKiAgIHZvbHVtZSh2b2wpIC0+IFNldHMgdGhlIHZvbHVtZSBvZiBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiAgIHZvbHVtZSh2b2wsIGlkKSAtPiBTZXRzIHRoZSB2b2x1bWUgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCB2b2x1bWUuXG4gICAgICovXG4gICAgdm9sdW1lOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIHZvbCwgaWQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBSZXR1cm4gdGhlIHZhbHVlIG9mIHRoZSBncm91cHMnIHZvbHVtZS5cbiAgICAgICAgcmV0dXJuIHNlbGYuX3ZvbHVtZTtcbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEgfHwgYXJncy5sZW5ndGggPT09IDIgJiYgdHlwZW9mIGFyZ3NbMV0gPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIC8vIEZpcnN0IGNoZWNrIGlmIHRoaXMgaXMgYW4gSUQsIGFuZCBpZiBub3QsIGFzc3VtZSBpdCBpcyBhIG5ldyB2b2x1bWUuXG4gICAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcygpO1xuICAgICAgICB2YXIgaW5kZXggPSBpZHMuaW5kZXhPZihhcmdzWzBdKTtcbiAgICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMF0sIDEwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2b2wgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID49IDIpIHtcbiAgICAgICAgdm9sID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgdm9sdW1lIG9yIHJldHVybiB0aGUgY3VycmVudCB2b2x1bWUuXG4gICAgICB2YXIgc291bmQ7XG4gICAgICBpZiAodHlwZW9mIHZvbCAhPT0gJ3VuZGVmaW5lZCcgJiYgdm9sID49IDAgJiYgdm9sIDw9IDEpIHtcbiAgICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2Ugdm9sdW1lIHdoZW4gY2FwYWJsZS5cbiAgICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJ3x8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgICBldmVudDogJ3ZvbHVtZScsXG4gICAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLnZvbHVtZS5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcblxuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91cCB2b2x1bWUuXG4gICAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgc2VsZi5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIG9uZSBvciBhbGwgdm9sdW1lcy5cbiAgICAgICAgaWQgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxpZC5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gdm9sO1xuXG4gICAgICAgICAgICAvLyBTdG9wIGN1cnJlbnRseSBydW5uaW5nIGZhZGVzLlxuICAgICAgICAgICAgaWYgKCFhcmdzWzJdKSB7XG4gICAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkW2ldKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2wsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnZvbHVtZSA9IHZvbCAqIEhvd2xlci52b2x1bWUoKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgndm9sdW1lJywgc291bmQuX2lkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kID0gaWQgPyBzZWxmLl9zb3VuZEJ5SWQoaWQpIDogc2VsZi5fc291bmRzWzBdO1xuICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fdm9sdW1lIDogMDtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEZhZGUgYSBjdXJyZW50bHkgcGxheWluZyBzb3VuZCBiZXR3ZWVuIHR3byB2b2x1bWVzIChpZiBubyBpZCBpcyBwYXNzZWQsIGFsbCBzb3VuZHMgd2lsbCBmYWRlKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGZyb20gVGhlIHZhbHVlIHRvIGZhZGUgZnJvbSAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSB0byAgIFRoZSB2b2x1bWUgdG8gZmFkZSB0byAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBsZW4gIFRpbWUgaW4gbWlsbGlzZWNvbmRzIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgIFRoZSBzb3VuZCBpZCAob21pdCB0byBmYWRlIGFsbCBzb3VuZHMpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgZmFkZTogZnVuY3Rpb24oZnJvbSwgdG8sIGxlbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBmYWRlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdmYWRlJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5mYWRlKGZyb20sIHRvLCBsZW4sIGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgdGhlIHRvL2Zyb20vbGVuIHZhbHVlcyBhcmUgbnVtYmVycy5cbiAgICAgIGZyb20gPSBNYXRoLm1pbihNYXRoLm1heCgwLCBwYXJzZUZsb2F0KGZyb20pKSwgMSk7XG4gICAgICB0byA9IE1hdGgubWluKE1hdGgubWF4KDAsIHBhcnNlRmxvYXQodG8pKSwgMSk7XG4gICAgICBsZW4gPSBwYXJzZUZsb2F0KGxlbik7XG5cbiAgICAgIC8vIFNldCB0aGUgdm9sdW1lIHRvIHRoZSBzdGFydCBwb3NpdGlvbi5cbiAgICAgIHNlbGYudm9sdW1lKGZyb20sIGlkKTtcblxuICAgICAgLy8gRmFkZSB0aGUgdm9sdW1lIG9mIG9uZSBvciBhbGwgc291bmRzLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgLy8gQ3JlYXRlIGEgbGluZWFyIGZhZGUgb3IgZmFsbCBiYWNrIHRvIHRpbWVvdXRzIHdpdGggSFRNTDUgQXVkaW8uXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIC8vIFN0b3AgdGhlIHByZXZpb3VzIGZhZGUgaWYgbm8gc3ByaXRlIGlzIGJlaW5nIHVzZWQgKG90aGVyd2lzZSwgdm9sdW1lIGhhbmRsZXMgdGhpcykuXG4gICAgICAgICAgaWYgKCFpZCkge1xuICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBJZiB3ZSBhcmUgdXNpbmcgV2ViIEF1ZGlvLCBsZXQgdGhlIG5hdGl2ZSBtZXRob2RzIGRvIHRoZSBhY3R1YWwgZmFkZS5cbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgdmFyIGN1cnJlbnRUaW1lID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgICAgIHZhciBlbmQgPSBjdXJyZW50VGltZSArIChsZW4gLyAxMDAwKTtcbiAgICAgICAgICAgIHNvdW5kLl92b2x1bWUgPSBmcm9tO1xuICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZShmcm9tLCBjdXJyZW50VGltZSk7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRvLCBlbmQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX3N0YXJ0RmFkZUludGVydmFsKHNvdW5kLCBmcm9tLCB0bywgbGVuLCBpZHNbaV0sIHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTdGFydHMgdGhlIGludGVybmFsIGludGVydmFsIHRvIGZhZGUgYSBzb3VuZC5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IHNvdW5kIFJlZmVyZW5jZSB0byBzb3VuZCB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gZnJvbSBUaGUgdmFsdWUgdG8gZmFkZSBmcm9tICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHRvICAgVGhlIHZvbHVtZSB0byBmYWRlIHRvICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGxlbiAgVGltZSBpbiBtaWxsaXNlY29uZHMgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgVGhlIHNvdW5kIGlkIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gaXNHcm91cCAgIElmIHRydWUsIHNldCB0aGUgdm9sdW1lIG9uIHRoZSBncm91cC5cbiAgICAgKi9cbiAgICBfc3RhcnRGYWRlSW50ZXJ2YWw6IGZ1bmN0aW9uKHNvdW5kLCBmcm9tLCB0bywgbGVuLCBpZCwgaXNHcm91cCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHZvbCA9IGZyb207XG4gICAgICB2YXIgZGlmZiA9IHRvIC0gZnJvbTtcbiAgICAgIHZhciBzdGVwcyA9IE1hdGguYWJzKGRpZmYgLyAwLjAxKTtcbiAgICAgIHZhciBzdGVwTGVuID0gTWF0aC5tYXgoNCwgKHN0ZXBzID4gMCkgPyBsZW4gLyBzdGVwcyA6IGxlbik7XG4gICAgICB2YXIgbGFzdFRpY2sgPSBEYXRlLm5vdygpO1xuXG4gICAgICAvLyBTdG9yZSB0aGUgdmFsdWUgYmVpbmcgZmFkZWQgdG8uXG4gICAgICBzb3VuZC5fZmFkZVRvID0gdG87XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgdm9sdW1lIHZhbHVlIG9uIGVhY2ggaW50ZXJ2YWwgdGljay5cbiAgICAgIHNvdW5kLl9pbnRlcnZhbCA9IHNldEludGVydmFsKGZ1bmN0aW9uKCkge1xuICAgICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSBiYXNlZCBvbiB0aGUgdGltZSBzaW5jZSB0aGUgbGFzdCB0aWNrLlxuICAgICAgICB2YXIgdGljayA9IChEYXRlLm5vdygpIC0gbGFzdFRpY2spIC8gbGVuO1xuICAgICAgICBsYXN0VGljayA9IERhdGUubm93KCk7XG4gICAgICAgIHZvbCArPSBkaWZmICogdGljaztcblxuICAgICAgICAvLyBSb3VuZCB0byB3aXRoaW4gMiBkZWNpbWFsIHBvaW50cy5cbiAgICAgICAgdm9sID0gTWF0aC5yb3VuZCh2b2wgKiAxMDApIC8gMTAwO1xuXG4gICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgdm9sdW1lIGlzIGluIHRoZSByaWdodCBib3VuZHMuXG4gICAgICAgIGlmIChkaWZmIDwgMCkge1xuICAgICAgICAgIHZvbCA9IE1hdGgubWF4KHRvLCB2b2wpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZvbCA9IE1hdGgubWluKHRvLCB2b2wpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2hhbmdlIHRoZSB2b2x1bWUuXG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNvdW5kLl92b2x1bWUgPSB2b2w7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi52b2x1bWUodm9sLCBzb3VuZC5faWQsIHRydWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91cCdzIHZvbHVtZS5cbiAgICAgICAgaWYgKGlzR3JvdXApIHtcbiAgICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBXaGVuIHRoZSBmYWRlIGlzIGNvbXBsZXRlLCBzdG9wIGl0IGFuZCBmaXJlIGV2ZW50LlxuICAgICAgICBpZiAoKHRvIDwgZnJvbSAmJiB2b2wgPD0gdG8pIHx8ICh0byA+IGZyb20gJiYgdm9sID49IHRvKSkge1xuICAgICAgICAgIGNsZWFySW50ZXJ2YWwoc291bmQuX2ludGVydmFsKTtcbiAgICAgICAgICBzb3VuZC5faW50ZXJ2YWwgPSBudWxsO1xuICAgICAgICAgIHNvdW5kLl9mYWRlVG8gPSBudWxsO1xuICAgICAgICAgIHNlbGYudm9sdW1lKHRvLCBzb3VuZC5faWQpO1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ2ZhZGUnLCBzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9LCBzdGVwTGVuKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSW50ZXJuYWwgbWV0aG9kIHRoYXQgc3RvcHMgdGhlIGN1cnJlbnRseSBwbGF5aW5nIGZhZGUgd2hlblxuICAgICAqIGEgbmV3IGZhZGUgc3RhcnRzLCB2b2x1bWUgaXMgY2hhbmdlZCBvciB0aGUgc291bmQgaXMgc3RvcHBlZC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9zdG9wRmFkZTogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG5cbiAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5faW50ZXJ2YWwpIHtcbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXMoSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIH1cblxuICAgICAgICBjbGVhckludGVydmFsKHNvdW5kLl9pbnRlcnZhbCk7XG4gICAgICAgIHNvdW5kLl9pbnRlcnZhbCA9IG51bGw7XG4gICAgICAgIHNlbGYudm9sdW1lKHNvdW5kLl9mYWRlVG8sIGlkKTtcbiAgICAgICAgc291bmQuX2ZhZGVUbyA9IG51bGw7XG4gICAgICAgIHNlbGYuX2VtaXQoJ2ZhZGUnLCBpZCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBsb29wIHBhcmFtZXRlciBvbiBhIHNvdW5kLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICBsb29wKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyBsb29wIHZhbHVlLlxuICAgICAqICAgbG9vcChpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBsb29wIHZhbHVlLlxuICAgICAqICAgbG9vcChsb29wKSAtPiBTZXRzIHRoZSBsb29wIHZhbHVlIGZvciBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiAgIGxvb3AobG9vcCwgaWQpIC0+IFNldHMgdGhlIGxvb3AgdmFsdWUgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvQm9vbGVhbn0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgbG9vcCB2YWx1ZS5cbiAgICAgKi9cbiAgICBsb29wOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIGxvb3AsIGlkLCBzb3VuZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgZm9yIGxvb3AgYW5kIGlkLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFJldHVybiB0aGUgZ3JvdSdzIGxvb3AgdmFsdWUuXG4gICAgICAgIHJldHVybiBzZWxmLl9sb29wO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICBpZiAodHlwZW9mIGFyZ3NbMF0gPT09ICdib29sZWFuJykge1xuICAgICAgICAgIGxvb3AgPSBhcmdzWzBdO1xuICAgICAgICAgIHNlbGYuX2xvb3AgPSBsb29wO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIFJldHVybiB0aGlzIHNvdW5kJ3MgbG9vcCB2YWx1ZS5cbiAgICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChwYXJzZUludChhcmdzWzBdLCAxMCkpO1xuICAgICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9sb29wIDogZmFsc2U7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgbG9vcCA9IGFyZ3NbMF07XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBsb29wZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIHNvdW5kLl9sb29wID0gbG9vcDtcbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcCA9IGxvb3A7XG4gICAgICAgICAgICBpZiAobG9vcCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcFN0YXJ0ID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wRW5kID0gc291bmQuX3N0b3A7XG5cbiAgICAgICAgICAgICAgLy8gSWYgcGxheWluZywgcmVzdGFydCBwbGF5YmFjayB0byBlbnN1cmUgbG9vcGluZyB1cGRhdGVzLlxuICAgICAgICAgICAgICBpZiAoc2VsZi5wbGF5aW5nKGlkc1tpXSkpIHtcbiAgICAgICAgICAgICAgICBzZWxmLnBhdXNlKGlkc1tpXSwgdHJ1ZSk7XG4gICAgICAgICAgICAgICAgc2VsZi5wbGF5KGlkc1tpXSwgdHJ1ZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIHBsYXliYWNrIHJhdGUgb2YgYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgcmF0ZSgpIC0+IFJldHVybnMgdGhlIGZpcnN0IHNvdW5kIG5vZGUncyBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICogICByYXRlKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgcGxheWJhY2sgcmF0ZS5cbiAgICAgKiAgIHJhdGUocmF0ZSkgLT4gU2V0cyB0aGUgcGxheWJhY2sgcmF0ZSBvZiBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiAgIHJhdGUocmF0ZSwgaWQpIC0+IFNldHMgdGhlIHBsYXliYWNrIHJhdGUgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgcGxheWJhY2sgcmF0ZS5cbiAgICAgKi9cbiAgICByYXRlOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIHJhdGUsIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gV2Ugd2lsbCBzaW1wbHkgcmV0dXJuIHRoZSBjdXJyZW50IHJhdGUgb2YgdGhlIGZpcnN0IG5vZGUuXG4gICAgICAgIGlkID0gc2VsZi5fc291bmRzWzBdLl9pZDtcbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHJhdGUgdmFsdWUuXG4gICAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcygpO1xuICAgICAgICB2YXIgaW5kZXggPSBpZHMuaW5kZXhPZihhcmdzWzBdKTtcbiAgICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMF0sIDEwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByYXRlID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgICByYXRlID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgcGxheWJhY2sgcmF0ZSBvciByZXR1cm4gdGhlIGN1cnJlbnQgdmFsdWUuXG4gICAgICB2YXIgc291bmQ7XG4gICAgICBpZiAodHlwZW9mIHJhdGUgPT09ICdudW1iZXInKSB7XG4gICAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHBsYXliYWNrIHJhdGUgd2hlbiBjYXBhYmxlLlxuICAgICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgICBldmVudDogJ3JhdGUnLFxuICAgICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgc2VsZi5yYXRlLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuXG4gICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwIHJhdGUuXG4gICAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgc2VsZi5fcmF0ZSA9IHJhdGU7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgb25lIG9yIGFsbCB2b2x1bWVzLlxuICAgICAgICBpZCA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPGlkLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZFtpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAgIC8vIEtlZXAgdHJhY2sgb2Ygb3VyIHBvc2l0aW9uIHdoZW4gdGhlIHJhdGUgY2hhbmdlZCBhbmQgdXBkYXRlIHRoZSBwbGF5YmFja1xuICAgICAgICAgICAgLy8gc3RhcnQgcG9zaXRpb24gc28gd2UgY2FuIHByb3Blcmx5IGFkanVzdCB0aGUgc2VlayBwb3NpdGlvbiBmb3IgdGltZSBlbGFwc2VkLlxuICAgICAgICAgICAgaWYgKHNlbGYucGxheWluZyhpZFtpXSkpIHtcbiAgICAgICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gc2VsZi5zZWVrKGlkW2ldKTtcbiAgICAgICAgICAgICAgc291bmQuX3BsYXlTdGFydCA9IHNlbGYuX3dlYkF1ZGlvID8gSG93bGVyLmN0eC5jdXJyZW50VGltZSA6IHNvdW5kLl9wbGF5U3RhcnQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBzb3VuZC5fcmF0ZSA9IHJhdGU7XG5cbiAgICAgICAgICAgIC8vIENoYW5nZSB0aGUgcGxheWJhY2sgcmF0ZS5cbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnBsYXliYWNrUmF0ZS5zZXRWYWx1ZUF0VGltZShyYXRlLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGxheWJhY2tSYXRlID0gcmF0ZTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gUmVzZXQgdGhlIHRpbWVycy5cbiAgICAgICAgICAgIHZhciBzZWVrID0gc2VsZi5zZWVrKGlkW2ldKTtcbiAgICAgICAgICAgIHZhciBkdXJhdGlvbiA9ICgoc2VsZi5fc3ByaXRlW3NvdW5kLl9zcHJpdGVdWzBdICsgc2VsZi5fc3ByaXRlW3NvdW5kLl9zcHJpdGVdWzFdKSAvIDEwMDApIC0gc2VlaztcbiAgICAgICAgICAgIHZhciB0aW1lb3V0ID0gKGR1cmF0aW9uICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG5cbiAgICAgICAgICAgIC8vIFN0YXJ0IGEgbmV3IGVuZCB0aW1lciBpZiBzb3VuZCBpcyBhbHJlYWR5IHBsYXlpbmcuXG4gICAgICAgICAgICBpZiAoc2VsZi5fZW5kVGltZXJzW2lkW2ldXSB8fCAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkW2ldKTtcbiAgICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW2lkW2ldXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdyYXRlJywgc291bmQuX2lkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3JhdGUgOiBzZWxmLl9yYXRlO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgc2VlayBwb3NpdGlvbiBvZiBhIHNvdW5kLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICBzZWVrKCkgLT4gUmV0dXJucyB0aGUgZmlyc3Qgc291bmQgbm9kZSdzIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKiAgIHNlZWsoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCBzZWVrIHBvc2l0aW9uLlxuICAgICAqICAgc2VlayhzZWVrKSAtPiBTZXRzIHRoZSBzZWVrIHBvc2l0aW9uIG9mIHRoZSBmaXJzdCBzb3VuZCBub2RlLlxuICAgICAqICAgc2VlayhzZWVrLCBpZCkgLT4gU2V0cyB0aGUgc2VlayBwb3NpdGlvbiBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBzZWVrIHBvc2l0aW9uLlxuICAgICAqL1xuICAgIHNlZWs6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgc2VlaywgaWQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBXZSB3aWxsIHNpbXBseSByZXR1cm4gdGhlIGN1cnJlbnQgcG9zaXRpb24gb2YgdGhlIGZpcnN0IG5vZGUuXG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoKSB7XG4gICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIC8vIEZpcnN0IGNoZWNrIGlmIHRoaXMgaXMgYW4gSUQsIGFuZCBpZiBub3QsIGFzc3VtZSBpdCBpcyBhIG5ldyBzZWVrIHBvc2l0aW9uLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSBpZiAoc2VsZi5fc291bmRzLmxlbmd0aCkge1xuICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzWzBdLl9pZDtcbiAgICAgICAgICBzZWVrID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgICBzZWVrID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZXJlIGlzIG5vIElELCBiYWlsIG91dC5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHJldHVybiAwO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHNlZWsgd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHR5cGVvZiBzZWVrID09PSAnbnVtYmVyJyAmJiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSkge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3NlZWsnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnNlZWsuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHNlZWsgPT09ICdudW1iZXInICYmIHNlZWsgPj0gMCkge1xuICAgICAgICAgIC8vIFBhdXNlIHRoZSBzb3VuZCBhbmQgdXBkYXRlIHBvc2l0aW9uIGZvciByZXN0YXJ0aW5nIHBsYXliYWNrLlxuICAgICAgICAgIHZhciBwbGF5aW5nID0gc2VsZi5wbGF5aW5nKGlkKTtcbiAgICAgICAgICBpZiAocGxheWluZykge1xuICAgICAgICAgICAgc2VsZi5wYXVzZShpZCwgdHJ1ZSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gTW92ZSB0aGUgcG9zaXRpb24gb2YgdGhlIHRyYWNrIGFuZCBjYW5jZWwgdGltZXIuXG4gICAgICAgICAgc291bmQuX3NlZWsgPSBzZWVrO1xuICAgICAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWQpO1xuXG4gICAgICAgICAgLy8gVXBkYXRlIHRoZSBzZWVrIHBvc2l0aW9uIGZvciBIVE1MNSBBdWRpby5cbiAgICAgICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmICFpc05hTihzb3VuZC5fbm9kZS5kdXJhdGlvbikpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lID0gc2VlaztcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBTZWVrIGFuZCBlbWl0IHdoZW4gcmVhZHkuXG4gICAgICAgICAgdmFyIHNlZWtBbmRFbWl0ID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAvLyBSZXN0YXJ0IHRoZSBwbGF5YmFjayBpZiB0aGUgc291bmQgd2FzIHBsYXlpbmcuXG4gICAgICAgICAgICBpZiAocGxheWluZykge1xuICAgICAgICAgICAgICBzZWxmLnBsYXkoaWQsIHRydWUpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdzZWVrJywgaWQpO1xuICAgICAgICAgIH07XG5cbiAgICAgICAgICAvLyBXYWl0IGZvciB0aGUgcGxheSBsb2NrIHRvIGJlIHVuc2V0IGJlZm9yZSBlbWl0dGluZyAoSFRNTDUgQXVkaW8pLlxuICAgICAgICAgIGlmIChwbGF5aW5nICYmICFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgdmFyIGVtaXRTZWVrID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIGlmICghc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICAgICAgICBzZWVrQW5kRW1pdCgpO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNldFRpbWVvdXQoZW1pdFNlZWssIDApO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9O1xuICAgICAgICAgICAgc2V0VGltZW91dChlbWl0U2VlaywgMCk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHNlZWtBbmRFbWl0KCk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgdmFyIHJlYWxUaW1lID0gc2VsZi5wbGF5aW5nKGlkKSA/IEhvd2xlci5jdHguY3VycmVudFRpbWUgLSBzb3VuZC5fcGxheVN0YXJ0IDogMDtcbiAgICAgICAgICAgIHZhciByYXRlU2VlayA9IHNvdW5kLl9yYXRlU2VlayA/IHNvdW5kLl9yYXRlU2VlayAtIHNvdW5kLl9zZWVrIDogMDtcbiAgICAgICAgICAgIHJldHVybiBzb3VuZC5fc2VlayArIChyYXRlU2VlayArIHJlYWxUaW1lICogTWF0aC5hYnMoc291bmQuX3JhdGUpKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgcmV0dXJuIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2hlY2sgaWYgYSBzcGVjaWZpYyBzb3VuZCBpcyBjdXJyZW50bHkgcGxheWluZyBvciBub3QgKGlmIGlkIGlzIHByb3ZpZGVkKSwgb3IgY2hlY2sgaWYgYXQgbGVhc3Qgb25lIG9mIHRoZSBzb3VuZHMgaW4gdGhlIGdyb3VwIGlzIHBsYXlpbmcgb3Igbm90LlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gIGlkIFRoZSBzb3VuZCBpZCB0byBjaGVjay4gSWYgbm9uZSBpcyBwYXNzZWQsIHRoZSB3aG9sZSBzb3VuZCBncm91cCBpcyBjaGVja2VkLlxuICAgICAqIEByZXR1cm4ge0Jvb2xlYW59IFRydWUgaWYgcGxheWluZyBhbmQgZmFsc2UgaWYgbm90LlxuICAgICAqL1xuICAgIHBsYXlpbmc6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIENoZWNrIHRoZSBwYXNzZWQgc291bmQgSUQgKGlmIGFueSkuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAnbnVtYmVyJykge1xuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICByZXR1cm4gc291bmQgPyAhc291bmQuX3BhdXNlZCA6IGZhbHNlO1xuICAgICAgfVxuXG4gICAgICAvLyBPdGhlcndpc2UsIGxvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBjaGVjayBpZiBhbnkgYXJlIHBsYXlpbmcuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmICghc2VsZi5fc291bmRzW2ldLl9wYXVzZWQpIHtcbiAgICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldCB0aGUgZHVyYXRpb24gb2YgdGhpcyBzb3VuZC4gUGFzc2luZyBhIHNvdW5kIGlkIHdpbGwgcmV0dXJuIHRoZSBzcHJpdGUgZHVyYXRpb24uXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgaWQgdG8gY2hlY2suIElmIG5vbmUgaXMgcGFzc2VkLCByZXR1cm4gZnVsbCBzb3VyY2UgZHVyYXRpb24uXG4gICAgICogQHJldHVybiB7TnVtYmVyfSBBdWRpbyBkdXJhdGlvbiBpbiBzZWNvbmRzLlxuICAgICAqL1xuICAgIGR1cmF0aW9uOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGR1cmF0aW9uID0gc2VsZi5fZHVyYXRpb247XG5cbiAgICAgIC8vIElmIHdlIHBhc3MgYW4gSUQsIGdldCB0aGUgc291bmQgYW5kIHJldHVybiB0aGUgc3ByaXRlIGxlbmd0aC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgZHVyYXRpb24gPSBzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMV0gLyAxMDAwO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gZHVyYXRpb247XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybnMgdGhlIGN1cnJlbnQgbG9hZGVkIHN0YXRlIG9mIHRoaXMgSG93bC5cbiAgICAgKiBAcmV0dXJuIHtTdHJpbmd9ICd1bmxvYWRlZCcsICdsb2FkaW5nJywgJ2xvYWRlZCdcbiAgICAgKi9cbiAgICBzdGF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICByZXR1cm4gdGhpcy5fc3RhdGU7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFVubG9hZCBhbmQgZGVzdHJveSB0aGUgY3VycmVudCBIb3dsIG9iamVjdC5cbiAgICAgKiBUaGlzIHdpbGwgaW1tZWRpYXRlbHkgc3RvcCBhbGwgc291bmQgaW5zdGFuY2VzIGF0dGFjaGVkIHRvIHRoaXMgZ3JvdXAuXG4gICAgICovXG4gICAgdW5sb2FkOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU3RvcCBwbGF5aW5nIGFueSBhY3RpdmUgc291bmRzLlxuICAgICAgdmFyIHNvdW5kcyA9IHNlbGYuX3NvdW5kcztcbiAgICAgIGZvciAodmFyIGk9MDsgaTxzb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gU3RvcCB0aGUgc291bmQgaWYgaXQgaXMgY3VycmVudGx5IHBsYXlpbmcuXG4gICAgICAgIGlmICghc291bmRzW2ldLl9wYXVzZWQpIHtcbiAgICAgICAgICBzZWxmLnN0b3Aoc291bmRzW2ldLl9pZCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBSZW1vdmUgdGhlIHNvdXJjZSBvciBkaXNjb25uZWN0LlxuICAgICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgLy8gU2V0IHRoZSBzb3VyY2UgdG8gMC1zZWNvbmQgc2lsZW5jZSB0byBzdG9wIGFueSBkb3dubG9hZGluZyAoZXhjZXB0IGluIElFKS5cbiAgICAgICAgICBzZWxmLl9jbGVhclNvdW5kKHNvdW5kc1tpXS5fbm9kZSk7XG5cbiAgICAgICAgICAvLyBSZW1vdmUgYW55IGV2ZW50IGxpc3RlbmVycy5cbiAgICAgICAgICBzb3VuZHNbaV0uX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzb3VuZHNbaV0uX2Vycm9yRm4sIGZhbHNlKTtcbiAgICAgICAgICBzb3VuZHNbaV0uX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc291bmRzW2ldLl9sb2FkRm4sIGZhbHNlKTtcbiAgICAgICAgICBzb3VuZHNbaV0uX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzb3VuZHNbaV0uX2VuZEZuLCBmYWxzZSk7XG5cbiAgICAgICAgICAvLyBSZWxlYXNlIHRoZSBBdWRpbyBvYmplY3QgYmFjayB0byB0aGUgcG9vbC5cbiAgICAgICAgICBIb3dsZXIuX3JlbGVhc2VIdG1sNUF1ZGlvKHNvdW5kc1tpXS5fbm9kZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBFbXB0eSBvdXQgYWxsIG9mIHRoZSBub2Rlcy5cbiAgICAgICAgZGVsZXRlIHNvdW5kc1tpXS5fbm9kZTtcblxuICAgICAgICAvLyBNYWtlIHN1cmUgYWxsIHRpbWVycyBhcmUgY2xlYXJlZCBvdXQuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmRzW2ldLl9pZCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFJlbW92ZSB0aGUgcmVmZXJlbmNlcyBpbiB0aGUgZ2xvYmFsIEhvd2xlciBvYmplY3QuXG4gICAgICB2YXIgaW5kZXggPSBIb3dsZXIuX2hvd2xzLmluZGV4T2Yoc2VsZik7XG4gICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICBIb3dsZXIuX2hvd2xzLnNwbGljZShpbmRleCwgMSk7XG4gICAgICB9XG5cbiAgICAgIC8vIERlbGV0ZSB0aGlzIHNvdW5kIGZyb20gdGhlIGNhY2hlIChpZiBubyBvdGhlciBIb3dsIGlzIHVzaW5nIGl0KS5cbiAgICAgIHZhciByZW1DYWNoZSA9IHRydWU7XG4gICAgICBmb3IgKGk9MDsgaTxIb3dsZXIuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChIb3dsZXIuX2hvd2xzW2ldLl9zcmMgPT09IHNlbGYuX3NyYyB8fCBzZWxmLl9zcmMuaW5kZXhPZihIb3dsZXIuX2hvd2xzW2ldLl9zcmMpID49IDApIHtcbiAgICAgICAgICByZW1DYWNoZSA9IGZhbHNlO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChjYWNoZSAmJiByZW1DYWNoZSkge1xuICAgICAgICBkZWxldGUgY2FjaGVbc2VsZi5fc3JjXTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgZ2xvYmFsIGVycm9ycy5cbiAgICAgIEhvd2xlci5ub0F1ZGlvID0gZmFsc2U7XG5cbiAgICAgIC8vIENsZWFyIG91dCBgc2VsZmAuXG4gICAgICBzZWxmLl9zdGF0ZSA9ICd1bmxvYWRlZCc7XG4gICAgICBzZWxmLl9zb3VuZHMgPSBbXTtcbiAgICAgIHNlbGYgPSBudWxsO1xuXG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTGlzdGVuIHRvIGEgY3VzdG9tIGV2ZW50LlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byBjYWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBpZCAgICAob3B0aW9uYWwpIE9ubHkgbGlzdGVuIHRvIGV2ZW50cyBmb3IgdGhpcyBzb3VuZC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgb25jZSAgKElOVEVSTkFMKSBNYXJrcyBldmVudCB0byBmaXJlIG9ubHkgb25jZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG9uOiBmdW5jdGlvbihldmVudCwgZm4sIGlkLCBvbmNlKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcblxuICAgICAgaWYgKHR5cGVvZiBmbiA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICBldmVudHMucHVzaChvbmNlID8ge2lkOiBpZCwgZm46IGZuLCBvbmNlOiBvbmNlfSA6IHtpZDogaWQsIGZuOiBmbn0pO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmVtb3ZlIGEgY3VzdG9tIGV2ZW50LiBDYWxsIHdpdGhvdXQgcGFyYW1ldGVycyB0byByZW1vdmUgYWxsIGV2ZW50cy5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9ICAgZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gZm4gICAgTGlzdGVuZXIgdG8gcmVtb3ZlLiBMZWF2ZSBlbXB0eSB0byByZW1vdmUgYWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBpZCAgICAob3B0aW9uYWwpIE9ubHkgcmVtb3ZlIGV2ZW50cyBmb3IgdGhpcyBzb3VuZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG9mZjogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGV2ZW50cyA9IHNlbGZbJ19vbicgKyBldmVudF07XG4gICAgICB2YXIgaSA9IDA7XG5cbiAgICAgIC8vIEFsbG93IHBhc3NpbmcganVzdCBhbiBldmVudCBhbmQgSUQuXG4gICAgICBpZiAodHlwZW9mIGZuID09PSAnbnVtYmVyJykge1xuICAgICAgICBpZCA9IGZuO1xuICAgICAgICBmbiA9IG51bGw7XG4gICAgICB9XG5cbiAgICAgIGlmIChmbiB8fCBpZCkge1xuICAgICAgICAvLyBMb29wIHRocm91Z2ggZXZlbnQgc3RvcmUgYW5kIHJlbW92ZSB0aGUgcGFzc2VkIGZ1bmN0aW9uLlxuICAgICAgICBmb3IgKGk9MDsgaTxldmVudHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICB2YXIgaXNJZCA9IChpZCA9PT0gZXZlbnRzW2ldLmlkKTtcbiAgICAgICAgICBpZiAoZm4gPT09IGV2ZW50c1tpXS5mbiAmJiBpc0lkIHx8ICFmbiAmJiBpc0lkKSB7XG4gICAgICAgICAgICBldmVudHMuc3BsaWNlKGksIDEpO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGV2ZW50KSB7XG4gICAgICAgIC8vIENsZWFyIG91dCBhbGwgZXZlbnRzIG9mIHRoaXMgdHlwZS5cbiAgICAgICAgc2VsZlsnX29uJyArIGV2ZW50XSA9IFtdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gQ2xlYXIgb3V0IGFsbCBldmVudHMgb2YgZXZlcnkgdHlwZS5cbiAgICAgICAgdmFyIGtleXMgPSBPYmplY3Qua2V5cyhzZWxmKTtcbiAgICAgICAgZm9yIChpPTA7IGk8a2V5cy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlmICgoa2V5c1tpXS5pbmRleE9mKCdfb24nKSA9PT0gMCkgJiYgQXJyYXkuaXNBcnJheShzZWxmW2tleXNbaV1dKSkge1xuICAgICAgICAgICAgc2VsZltrZXlzW2ldXSA9IFtdO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTGlzdGVuIHRvIGEgY3VzdG9tIGV2ZW50IGFuZCByZW1vdmUgaXQgb25jZSBmaXJlZC5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9ICAgZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gZm4gICAgTGlzdGVuZXIgdG8gY2FsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IGxpc3RlbiB0byBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvbmNlOiBmdW5jdGlvbihldmVudCwgZm4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYub24oZXZlbnQsIGZuLCBpZCwgMSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBFbWl0IGFsbCBldmVudHMgb2YgYSBzcGVjaWZpYyB0eXBlIGFuZCBwYXNzIHRoZSBzb3VuZCBpZC5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9IGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgICBTb3VuZCBJRC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IG1zZyAgIE1lc3NhZ2UgdG8gZ28gd2l0aCBldmVudC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9lbWl0OiBmdW5jdGlvbihldmVudCwgaWQsIG1zZykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGV2ZW50cyA9IHNlbGZbJ19vbicgKyBldmVudF07XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBldmVudCBzdG9yZSBhbmQgZmlyZSBhbGwgZnVuY3Rpb25zLlxuICAgICAgZm9yICh2YXIgaT1ldmVudHMubGVuZ3RoLTE7IGk+PTA7IGktLSkge1xuICAgICAgICAvLyBPbmx5IGZpcmUgdGhlIGxpc3RlbmVyIGlmIHRoZSBjb3JyZWN0IElEIGlzIHVzZWQuXG4gICAgICAgIGlmICghZXZlbnRzW2ldLmlkIHx8IGV2ZW50c1tpXS5pZCA9PT0gaWQgfHwgZXZlbnQgPT09ICdsb2FkJykge1xuICAgICAgICAgIHNldFRpbWVvdXQoZnVuY3Rpb24oZm4pIHtcbiAgICAgICAgICAgIGZuLmNhbGwodGhpcywgaWQsIG1zZyk7XG4gICAgICAgICAgfS5iaW5kKHNlbGYsIGV2ZW50c1tpXS5mbiksIDApO1xuXG4gICAgICAgICAgLy8gSWYgdGhpcyBldmVudCB3YXMgc2V0dXAgd2l0aCBgb25jZWAsIHJlbW92ZSBpdC5cbiAgICAgICAgICBpZiAoZXZlbnRzW2ldLm9uY2UpIHtcbiAgICAgICAgICAgIHNlbGYub2ZmKGV2ZW50LCBldmVudHNbaV0uZm4sIGV2ZW50c1tpXS5pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFBhc3MgdGhlIGV2ZW50IHR5cGUgaW50byBsb2FkIHF1ZXVlIHNvIHRoYXQgaXQgY2FuIGNvbnRpbnVlIHN0ZXBwaW5nLlxuICAgICAgc2VsZi5fbG9hZFF1ZXVlKGV2ZW50KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFF1ZXVlIG9mIGFjdGlvbnMgaW5pdGlhdGVkIGJlZm9yZSB0aGUgc291bmQgaGFzIGxvYWRlZC5cbiAgICAgKiBUaGVzZSB3aWxsIGJlIGNhbGxlZCBpbiBzZXF1ZW5jZSwgd2l0aCB0aGUgbmV4dCBvbmx5IGZpcmluZ1xuICAgICAqIGFmdGVyIHRoZSBwcmV2aW91cyBoYXMgZmluaXNoZWQgZXhlY3V0aW5nIChldmVuIGlmIGFzeW5jIGxpa2UgcGxheSkuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfbG9hZFF1ZXVlOiBmdW5jdGlvbihldmVudCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoc2VsZi5fcXVldWUubGVuZ3RoID4gMCkge1xuICAgICAgICB2YXIgdGFzayA9IHNlbGYuX3F1ZXVlWzBdO1xuXG4gICAgICAgIC8vIFJlbW92ZSB0aGlzIHRhc2sgaWYgYSBtYXRjaGluZyBldmVudCB3YXMgcGFzc2VkLlxuICAgICAgICBpZiAodGFzay5ldmVudCA9PT0gZXZlbnQpIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5zaGlmdCgpO1xuICAgICAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUnVuIHRoZSB0YXNrIGlmIG5vIGV2ZW50IHR5cGUgaXMgcGFzc2VkLlxuICAgICAgICBpZiAoIWV2ZW50KSB7XG4gICAgICAgICAgdGFzay5hY3Rpb24oKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRmlyZWQgd2hlbiBwbGF5YmFjayBlbmRzIGF0IHRoZSBlbmQgb2YgdGhlIGR1cmF0aW9uLlxuICAgICAqIEBwYXJhbSAge1NvdW5kfSBzb3VuZCBUaGUgc291bmQgb2JqZWN0IHRvIHdvcmsgd2l0aC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9lbmRlZDogZnVuY3Rpb24oc291bmQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBzcHJpdGUgPSBzb3VuZC5fc3ByaXRlO1xuXG4gICAgICAvLyBJZiB3ZSBhcmUgdXNpbmcgSUUgYW5kIHRoZXJlIHdhcyBuZXR3b3JrIGxhdGVuY3kgd2UgbWF5IGJlIGNsaXBwaW5nXG4gICAgICAvLyBhdWRpbyBiZWZvcmUgaXQgY29tcGxldGVzIHBsYXlpbmcuIExldHMgY2hlY2sgdGhlIG5vZGUgdG8gbWFrZSBzdXJlIGl0XG4gICAgICAvLyBiZWxpZXZlcyBpdCBoYXMgY29tcGxldGVkLCBiZWZvcmUgZW5kaW5nIHRoZSBwbGF5YmFjay5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9ub2RlLnBhdXNlZCAmJiAhc291bmQuX25vZGUuZW5kZWQgJiYgc291bmQuX25vZGUuY3VycmVudFRpbWUgPCBzb3VuZC5fc3RvcCkge1xuICAgICAgICBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCAxMDApO1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gU2hvdWxkIHRoaXMgc291bmQgbG9vcD9cbiAgICAgIHZhciBsb29wID0gISEoc291bmQuX2xvb3AgfHwgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMl0pO1xuXG4gICAgICAvLyBGaXJlIHRoZSBlbmRlZCBldmVudC5cbiAgICAgIHNlbGYuX2VtaXQoJ2VuZCcsIHNvdW5kLl9pZCk7XG5cbiAgICAgIC8vIFJlc3RhcnQgdGhlIHBsYXliYWNrIGZvciBIVE1MNSBBdWRpbyBsb29wLlxuICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBsb29wKSB7XG4gICAgICAgIHNlbGYuc3RvcChzb3VuZC5faWQsIHRydWUpLnBsYXkoc291bmQuX2lkKTtcbiAgICAgIH1cblxuICAgICAgLy8gUmVzdGFydCB0aGlzIHRpbWVyIGlmIG9uIGEgV2ViIEF1ZGlvIGxvb3AuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgbG9vcCkge1xuICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgc291bmQuX3NlZWsgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgc291bmQuX3BsYXlTdGFydCA9IEhvd2xlci5jdHguY3VycmVudFRpbWU7XG5cbiAgICAgICAgdmFyIHRpbWVvdXQgPSAoKHNvdW5kLl9zdG9wIC0gc291bmQuX3N0YXJ0KSAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgfVxuXG4gICAgICAvLyBNYXJrIHRoZSBub2RlIGFzIHBhdXNlZC5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiAhbG9vcCkge1xuICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcbiAgICAgICAgc291bmQuX3NlZWsgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZC5faWQpO1xuXG4gICAgICAgIC8vIENsZWFuIHVwIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAgICBzZWxmLl9jbGVhbkJ1ZmZlcihzb3VuZC5fbm9kZSk7XG5cbiAgICAgICAgLy8gQXR0ZW1wdCB0byBhdXRvLXN1c3BlbmQgQXVkaW9Db250ZXh0IGlmIG5vIHNvdW5kcyBhcmUgc3RpbGwgcGxheWluZy5cbiAgICAgICAgSG93bGVyLl9hdXRvU3VzcGVuZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBXaGVuIHVzaW5nIGEgc3ByaXRlLCBlbmQgdGhlIHRyYWNrLlxuICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiAhbG9vcCkge1xuICAgICAgICBzZWxmLnN0b3Aoc291bmQuX2lkLCB0cnVlKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENsZWFyIHRoZSBlbmQgdGltZXIgZm9yIGEgc291bmQgcGxheWJhY2suXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgSUQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfY2xlYXJUaW1lcjogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHNlbGYuX2VuZFRpbWVyc1tpZF0pIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIHRpbWVvdXQgb3IgcmVtb3ZlIHRoZSBlbmRlZCBsaXN0ZW5lci5cbiAgICAgICAgaWYgKHR5cGVvZiBzZWxmLl9lbmRUaW1lcnNbaWRdICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX2VuZFRpbWVyc1tpZF0pO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZFRpbWVyc1tpZF0sIGZhbHNlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICBkZWxldGUgc2VsZi5fZW5kVGltZXJzW2lkXTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybiB0aGUgc291bmQgaWRlbnRpZmllZCBieSB0aGlzIElELCBvciByZXR1cm4gbnVsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFNvdW5kIElEXG4gICAgICogQHJldHVybiB7T2JqZWN0fSAgICBTb3VuZCBvYmplY3Qgb3IgbnVsbC5cbiAgICAgKi9cbiAgICBfc291bmRCeUlkOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBMb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgZmluZCB0aGUgb25lIHdpdGggdGhpcyBJRC5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKGlkID09PSBzZWxmLl9zb3VuZHNbaV0uX2lkKSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGYuX3NvdW5kc1tpXTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIGFuIGluYWN0aXZlIHNvdW5kIGZyb20gdGhlIHBvb2wgb3IgY3JlYXRlIGEgbmV3IG9uZS5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH0gU291bmQgcGxheWJhY2sgb2JqZWN0LlxuICAgICAqL1xuICAgIF9pbmFjdGl2ZVNvdW5kOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgc2VsZi5fZHJhaW4oKTtcblxuICAgICAgLy8gRmluZCB0aGUgZmlyc3QgaW5hY3RpdmUgbm9kZSB0byByZWN5Y2xlLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9zb3VuZHNbaV0ucmVzZXQoKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpbmFjdGl2ZSBub2RlIHdhcyBmb3VuZCwgY3JlYXRlIGEgbmV3IG9uZS5cbiAgICAgIHJldHVybiBuZXcgU291bmQoc2VsZik7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIERyYWluIGV4Y2VzcyBpbmFjdGl2ZSBzb3VuZHMgZnJvbSB0aGUgcG9vbC5cbiAgICAgKi9cbiAgICBfZHJhaW46IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGxpbWl0ID0gc2VsZi5fcG9vbDtcbiAgICAgIHZhciBjbnQgPSAwO1xuICAgICAgdmFyIGkgPSAwO1xuXG4gICAgICAvLyBJZiB0aGVyZSBhcmUgbGVzcyBzb3VuZHMgdGhhbiB0aGUgbWF4IHBvb2wgc2l6ZSwgd2UgYXJlIGRvbmUuXG4gICAgICBpZiAoc2VsZi5fc291bmRzLmxlbmd0aCA8IGxpbWl0KSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQ291bnQgdGhlIG51bWJlciBvZiBpbmFjdGl2ZSBzb3VuZHMuXG4gICAgICBmb3IgKGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICBjbnQrKztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBSZW1vdmUgZXhjZXNzIGluYWN0aXZlIHNvdW5kcywgZ29pbmcgaW4gcmV2ZXJzZSBvcmRlci5cbiAgICAgIGZvciAoaT1zZWxmLl9zb3VuZHMubGVuZ3RoIC0gMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIGlmIChjbnQgPD0gbGltaXQpIHtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgIC8vIERpc2Nvbm5lY3QgdGhlIGF1ZGlvIHNvdXJjZSB3aGVuIHVzaW5nIFdlYiBBdWRpby5cbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc2VsZi5fc291bmRzW2ldLl9ub2RlKSB7XG4gICAgICAgICAgICBzZWxmLl9zb3VuZHNbaV0uX25vZGUuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBSZW1vdmUgc291bmRzIHVudGlsIHdlIGhhdmUgdGhlIHBvb2wgc2l6ZS5cbiAgICAgICAgICBzZWxmLl9zb3VuZHMuc3BsaWNlKGksIDEpO1xuICAgICAgICAgIGNudC0tO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldCBhbGwgSUQncyBmcm9tIHRoZSBzb3VuZHMgcG9vbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIE9ubHkgcmV0dXJuIG9uZSBJRCBpZiBvbmUgaXMgcGFzc2VkLlxuICAgICAqIEByZXR1cm4ge0FycmF5fSAgICBBcnJheSBvZiBJRHMuXG4gICAgICovXG4gICAgX2dldFNvdW5kSWRzOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICB2YXIgaWRzID0gW107XG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZHMucHVzaChzZWxmLl9zb3VuZHNbaV0uX2lkKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBpZHM7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gW2lkXTtcbiAgICAgIH1cbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTG9hZCB0aGUgc291bmQgYmFjayBpbnRvIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAqIEBwYXJhbSAge1NvdW5kfSBzb3VuZCBUaGUgc291bmQgb2JqZWN0IHRvIHdvcmsgd2l0aC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9yZWZyZXNoQnVmZmVyOiBmdW5jdGlvbihzb3VuZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTZXR1cCB0aGUgYnVmZmVyIHNvdXJjZSBmb3IgcGxheWJhY2suXG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UgPSBIb3dsZXIuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmJ1ZmZlciA9IGNhY2hlW3NlbGYuX3NyY107XG5cbiAgICAgIC8vIENvbm5lY3QgdG8gdGhlIGNvcnJlY3Qgbm9kZS5cbiAgICAgIGlmIChzb3VuZC5fcGFubmVyKSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5jb25uZWN0KHNvdW5kLl9wYW5uZXIpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmNvbm5lY3Qoc291bmQuX25vZGUpO1xuICAgICAgfVxuXG4gICAgICAvLyBTZXR1cCBsb29waW5nIGFuZCBwbGF5YmFjayByYXRlLlxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3AgPSBzb3VuZC5fbG9vcDtcbiAgICAgIGlmIChzb3VuZC5fbG9vcCkge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcFN0YXJ0ID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wRW5kID0gc291bmQuX3N0b3AgfHwgMDtcbiAgICAgIH1cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5wbGF5YmFja1JhdGUuc2V0VmFsdWVBdFRpbWUoc291bmQuX3JhdGUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUHJldmVudCBtZW1vcnkgbGVha3MgYnkgY2xlYW5pbmcgdXAgdGhlIGJ1ZmZlciBzb3VyY2UgYWZ0ZXIgcGxheWJhY2suXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBub2RlIFNvdW5kJ3MgYXVkaW8gbm9kZSBjb250YWluaW5nIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2NsZWFuQnVmZmVyOiBmdW5jdGlvbihub2RlKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgaXNJT1MgPSBIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci52ZW5kb3IuaW5kZXhPZignQXBwbGUnKSA+PSAwO1xuXG4gICAgICBpZiAoIW5vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICBpZiAoSG93bGVyLl9zY3JhdGNoQnVmZmVyICYmIG5vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgIG5vZGUuYnVmZmVyU291cmNlLm9uZW5kZWQgPSBudWxsO1xuICAgICAgICBub2RlLmJ1ZmZlclNvdXJjZS5kaXNjb25uZWN0KDApO1xuICAgICAgICBpZiAoaXNJT1MpIHtcbiAgICAgICAgICB0cnkgeyBub2RlLmJ1ZmZlclNvdXJjZS5idWZmZXIgPSBIb3dsZXIuX3NjcmF0Y2hCdWZmZXI7IH0gY2F0Y2goZSkge31cbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgbm9kZS5idWZmZXJTb3VyY2UgPSBudWxsO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU2V0IHRoZSBzb3VyY2UgdG8gYSAwLXNlY29uZCBzaWxlbmNlIHRvIHN0b3AgYW55IGRvd25sb2FkaW5nIChleGNlcHQgaW4gSUUpLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gbm9kZSBBdWRpbyBub2RlIHRvIGNsZWFyLlxuICAgICAqL1xuICAgIF9jbGVhclNvdW5kOiBmdW5jdGlvbihub2RlKSB7XG4gICAgICB2YXIgY2hlY2tJRSA9IC9NU0lFIHxUcmlkZW50XFwvLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnVzZXJBZ2VudCk7XG4gICAgICBpZiAoIWNoZWNrSUUpIHtcbiAgICAgICAgbm9kZS5zcmMgPSAnZGF0YTphdWRpby93YXY7YmFzZTY0LFVrbEdSaWdBQUFCWFFWWkZabTEwSUJJQUFBQUJBQUVBUkt3QUFJaFlBUUFDQUJBQUFBQmtZWFJoQWdBQUFBRUEnO1xuICAgICAgfVxuICAgIH1cbiAgfTtcblxuICAvKiogU2luZ2xlIFNvdW5kIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIFNldHVwIHRoZSBzb3VuZCBvYmplY3QsIHdoaWNoIGVhY2ggbm9kZSBhdHRhY2hlZCB0byBhIEhvd2wgZ3JvdXAgaXMgY29udGFpbmVkIGluLlxuICAgKiBAcGFyYW0ge09iamVjdH0gaG93bCBUaGUgSG93bCBwYXJlbnQgZ3JvdXAuXG4gICAqL1xuICB2YXIgU291bmQgPSBmdW5jdGlvbihob3dsKSB7XG4gICAgdGhpcy5fcGFyZW50ID0gaG93bDtcbiAgICB0aGlzLmluaXQoKTtcbiAgfTtcbiAgU291bmQucHJvdG90eXBlID0ge1xuICAgIC8qKlxuICAgICAqIEluaXRpYWxpemUgYSBuZXcgU291bmQgb2JqZWN0LlxuICAgICAqIEByZXR1cm4ge1NvdW5kfVxuICAgICAqL1xuICAgIGluaXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gU2V0dXAgdGhlIGRlZmF1bHQgcGFyYW1ldGVycy5cbiAgICAgIHNlbGYuX211dGVkID0gcGFyZW50Ll9tdXRlZDtcbiAgICAgIHNlbGYuX2xvb3AgPSBwYXJlbnQuX2xvb3A7XG4gICAgICBzZWxmLl92b2x1bWUgPSBwYXJlbnQuX3ZvbHVtZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBwYXJlbnQuX3JhdGU7XG4gICAgICBzZWxmLl9zZWVrID0gMDtcbiAgICAgIHNlbGYuX3BhdXNlZCA9IHRydWU7XG4gICAgICBzZWxmLl9lbmRlZCA9IHRydWU7XG4gICAgICBzZWxmLl9zcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgLy8gR2VuZXJhdGUgYSB1bmlxdWUgSUQgZm9yIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9pZCA9ICsrSG93bGVyLl9jb3VudGVyO1xuXG4gICAgICAvLyBBZGQgaXRzZWxmIHRvIHRoZSBwYXJlbnQncyBwb29sLlxuICAgICAgcGFyZW50Ll9zb3VuZHMucHVzaChzZWxmKTtcblxuICAgICAgLy8gQ3JlYXRlIHRoZSBuZXcgbm9kZS5cbiAgICAgIHNlbGYuY3JlYXRlKCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDcmVhdGUgYW5kIHNldHVwIGEgbmV3IHNvdW5kIG9iamVjdCwgd2hldGhlciBIVE1MNSBBdWRpbyBvciBXZWIgQXVkaW8uXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgY3JlYXRlOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG4gICAgICB2YXIgdm9sdW1lID0gKEhvd2xlci5fbXV0ZWQgfHwgc2VsZi5fbXV0ZWQgfHwgc2VsZi5fcGFyZW50Ll9tdXRlZCkgPyAwIDogc2VsZi5fdm9sdW1lO1xuXG4gICAgICBpZiAocGFyZW50Ll93ZWJBdWRpbykge1xuICAgICAgICAvLyBDcmVhdGUgdGhlIGdhaW4gbm9kZSBmb3IgY29udHJvbGxpbmcgdm9sdW1lICh0aGUgc291cmNlIHdpbGwgY29ubmVjdCB0byB0aGlzKS5cbiAgICAgICAgc2VsZi5fbm9kZSA9ICh0eXBlb2YgSG93bGVyLmN0eC5jcmVhdGVHYWluID09PSAndW5kZWZpbmVkJykgPyBIb3dsZXIuY3R4LmNyZWF0ZUdhaW5Ob2RlKCkgOiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc2VsZi5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKHZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNlbGYuX25vZGUucGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgc2VsZi5fbm9kZS5jb25uZWN0KEhvd2xlci5tYXN0ZXJHYWluKTtcbiAgICAgIH0gZWxzZSBpZiAoIUhvd2xlci5ub0F1ZGlvKSB7XG4gICAgICAgIC8vIEdldCBhbiB1bmxvY2tlZCBBdWRpbyBvYmplY3QgZnJvbSB0aGUgcG9vbC5cbiAgICAgICAgc2VsZi5fbm9kZSA9IEhvd2xlci5fb2J0YWluSHRtbDVBdWRpbygpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgZXJyb3JzIChodHRwOi8vZGV2LnczLm9yZy9odG1sNS9zcGVjLWF1dGhvci12aWV3L3NwZWMuaHRtbCNtZWRpYWVycm9yKS5cbiAgICAgICAgc2VsZi5fZXJyb3JGbiA9IHNlbGYuX2Vycm9yTGlzdGVuZXIuYmluZChzZWxmKTtcbiAgICAgICAgc2VsZi5fbm9kZS5hZGRFdmVudExpc3RlbmVyKCdlcnJvcicsIHNlbGYuX2Vycm9yRm4sIGZhbHNlKTtcblxuICAgICAgICAvLyBMaXN0ZW4gZm9yICdjYW5wbGF5dGhyb3VnaCcgZXZlbnQgdG8gbGV0IHVzIGtub3cgdGhlIHNvdW5kIGlzIHJlYWR5LlxuICAgICAgICBzZWxmLl9sb2FkRm4gPSBzZWxmLl9sb2FkTGlzdGVuZXIuYmluZChzZWxmKTtcbiAgICAgICAgc2VsZi5fbm9kZS5hZGRFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzZWxmLl9sb2FkRm4sIGZhbHNlKTtcblxuICAgICAgICAvLyBMaXN0ZW4gZm9yIHRoZSAnZW5kZWQnIGV2ZW50IG9uIHRoZSBzb3VuZCB0byBhY2NvdW50IGZvciBlZGdlLWNhc2Ugd2hlcmVcbiAgICAgICAgLy8gYSBmaW5pdGUgc291bmQgaGFzIGEgZHVyYXRpb24gb2YgSW5maW5pdHkuXG4gICAgICAgIHNlbGYuX2VuZEZuID0gc2VsZi5fZW5kTGlzdGVuZXIuYmluZChzZWxmKTtcbiAgICAgICAgc2VsZi5fbm9kZS5hZGRFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZEZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gU2V0dXAgdGhlIG5ldyBhdWRpbyBub2RlLlxuICAgICAgICBzZWxmLl9ub2RlLnNyYyA9IHBhcmVudC5fc3JjO1xuICAgICAgICBzZWxmLl9ub2RlLnByZWxvYWQgPSBwYXJlbnQuX3ByZWxvYWQgPT09IHRydWUgPyAnYXV0bycgOiBwYXJlbnQuX3ByZWxvYWQ7XG4gICAgICAgIHNlbGYuX25vZGUudm9sdW1lID0gdm9sdW1lICogSG93bGVyLnZvbHVtZSgpO1xuXG4gICAgICAgIC8vIEJlZ2luIGxvYWRpbmcgdGhlIHNvdXJjZS5cbiAgICAgICAgc2VsZi5fbm9kZS5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXNldCB0aGUgcGFyYW1ldGVycyBvZiB0aGlzIHNvdW5kIHRvIHRoZSBvcmlnaW5hbCBzdGF0ZSAoZm9yIHJlY3ljbGUpLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfVxuICAgICAqL1xuICAgIHJlc2V0OiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFJlc2V0IGFsbCBvZiB0aGUgcGFyYW1ldGVycyBvZiB0aGlzIHNvdW5kLlxuICAgICAgc2VsZi5fbXV0ZWQgPSBwYXJlbnQuX211dGVkO1xuICAgICAgc2VsZi5fbG9vcCA9IHBhcmVudC5fbG9vcDtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IHBhcmVudC5fdm9sdW1lO1xuICAgICAgc2VsZi5fcmF0ZSA9IHBhcmVudC5fcmF0ZTtcbiAgICAgIHNlbGYuX3NlZWsgPSAwO1xuICAgICAgc2VsZi5fcmF0ZVNlZWsgPSAwO1xuICAgICAgc2VsZi5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX2VuZGVkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9ICdfX2RlZmF1bHQnO1xuXG4gICAgICAvLyBHZW5lcmF0ZSBhIG5ldyBJRCBzbyB0aGF0IGl0IGlzbid0IGNvbmZ1c2VkIHdpdGggdGhlIHByZXZpb3VzIHNvdW5kLlxuICAgICAgc2VsZi5faWQgPSArK0hvd2xlci5fY291bnRlcjtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGVycm9yIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9lcnJvckxpc3RlbmVyOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gRmlyZSBhbiBlcnJvciBldmVudCBhbmQgcGFzcyBiYWNrIHRoZSBjb2RlLlxuICAgICAgc2VsZi5fcGFyZW50Ll9lbWl0KCdsb2FkZXJyb3InLCBzZWxmLl9pZCwgc2VsZi5fbm9kZS5lcnJvciA/IHNlbGYuX25vZGUuZXJyb3IuY29kZSA6IDApO1xuXG4gICAgICAvLyBDbGVhciB0aGUgZXZlbnQgbGlzdGVuZXIuXG4gICAgICBzZWxmLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc2VsZi5fZXJyb3JGbiwgZmFsc2UpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIVE1MNSBBdWRpbyBjYW5wbGF5dGhyb3VnaCBsaXN0ZW5lciBjYWxsYmFjay5cbiAgICAgKi9cbiAgICBfbG9hZExpc3RlbmVyOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFJvdW5kIHVwIHRoZSBkdXJhdGlvbiB0byBhY2NvdW50IGZvciB0aGUgbG93ZXIgcHJlY2lzaW9uIGluIEhUTUw1IEF1ZGlvLlxuICAgICAgcGFyZW50Ll9kdXJhdGlvbiA9IE1hdGguY2VpbChzZWxmLl9ub2RlLmR1cmF0aW9uICogMTApIC8gMTA7XG5cbiAgICAgIC8vIFNldHVwIGEgc3ByaXRlIGlmIG5vbmUgaXMgZGVmaW5lZC5cbiAgICAgIGlmIChPYmplY3Qua2V5cyhwYXJlbnQuX3Nwcml0ZSkubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIHBhcmVudC5fc3ByaXRlID0ge19fZGVmYXVsdDogWzAsIHBhcmVudC5fZHVyYXRpb24gKiAxMDAwXX07XG4gICAgICB9XG5cbiAgICAgIGlmIChwYXJlbnQuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgICBwYXJlbnQuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICAgIHBhcmVudC5fZW1pdCgnbG9hZCcpO1xuICAgICAgICBwYXJlbnQuX2xvYWRRdWV1ZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGVhciB0aGUgZXZlbnQgbGlzdGVuZXIuXG4gICAgICBzZWxmLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNlbGYuX2xvYWRGbiwgZmFsc2UpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIVE1MNSBBdWRpbyBlbmRlZCBsaXN0ZW5lciBjYWxsYmFjay5cbiAgICAgKi9cbiAgICBfZW5kTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gT25seSBoYW5kbGUgdGhlIGBlbmRlZGBgIGV2ZW50IGlmIHRoZSBkdXJhdGlvbiBpcyBJbmZpbml0eS5cbiAgICAgIGlmIChwYXJlbnQuX2R1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAvLyBVcGRhdGUgdGhlIHBhcmVudCBkdXJhdGlvbiB0byBtYXRjaCB0aGUgcmVhbCBhdWRpbyBkdXJhdGlvbi5cbiAgICAgICAgLy8gUm91bmQgdXAgdGhlIGR1cmF0aW9uIHRvIGFjY291bnQgZm9yIHRoZSBsb3dlciBwcmVjaXNpb24gaW4gSFRNTDUgQXVkaW8uXG4gICAgICAgIHBhcmVudC5fZHVyYXRpb24gPSBNYXRoLmNlaWwoc2VsZi5fbm9kZS5kdXJhdGlvbiAqIDEwKSAvIDEwO1xuXG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgc3ByaXRlIHRoYXQgY29ycmVzcG9uZHMgdG8gdGhlIHJlYWwgZHVyYXRpb24uXG4gICAgICAgIGlmIChwYXJlbnQuX3Nwcml0ZS5fX2RlZmF1bHRbMV0gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgcGFyZW50Ll9zcHJpdGUuX19kZWZhdWx0WzFdID0gcGFyZW50Ll9kdXJhdGlvbiAqIDEwMDA7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBSdW4gdGhlIHJlZ3VsYXIgZW5kZWQgbWV0aG9kLlxuICAgICAgICBwYXJlbnQuX2VuZGVkKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGVhciB0aGUgZXZlbnQgbGlzdGVuZXIgc2luY2UgdGhlIGR1cmF0aW9uIGlzIG5vdyBjb3JyZWN0LlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZEZuLCBmYWxzZSk7XG4gICAgfVxuICB9O1xuXG4gIC8qKiBIZWxwZXIgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICB2YXIgY2FjaGUgPSB7fTtcblxuICAvKipcbiAgICogQnVmZmVyIGEgc291bmQgZnJvbSBVUkwsIERhdGEgVVJJIG9yIGNhY2hlIGFuZCBkZWNvZGUgdG8gYXVkaW8gc291cmNlIChXZWIgQXVkaW8gQVBJKS5cbiAgICogQHBhcmFtICB7SG93bH0gc2VsZlxuICAgKi9cbiAgdmFyIGxvYWRCdWZmZXIgPSBmdW5jdGlvbihzZWxmKSB7XG4gICAgdmFyIHVybCA9IHNlbGYuX3NyYztcblxuICAgIC8vIENoZWNrIGlmIHRoZSBidWZmZXIgaGFzIGFscmVhZHkgYmVlbiBjYWNoZWQgYW5kIHVzZSBpdCBpbnN0ZWFkLlxuICAgIGlmIChjYWNoZVt1cmxdKSB7XG4gICAgICAvLyBTZXQgdGhlIGR1cmF0aW9uIGZyb20gdGhlIGNhY2hlLlxuICAgICAgc2VsZi5fZHVyYXRpb24gPSBjYWNoZVt1cmxdLmR1cmF0aW9uO1xuXG4gICAgICAvLyBMb2FkIHRoZSBzb3VuZCBpbnRvIHRoaXMgSG93bC5cbiAgICAgIGxvYWRTb3VuZChzZWxmKTtcblxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICgvXmRhdGE6W147XSs7YmFzZTY0LC8udGVzdCh1cmwpKSB7XG4gICAgICAvLyBEZWNvZGUgdGhlIGJhc2U2NCBkYXRhIFVSSSB3aXRob3V0IFhIUiwgc2luY2Ugc29tZSBicm93c2VycyBkb24ndCBzdXBwb3J0IGl0LlxuICAgICAgdmFyIGRhdGEgPSBhdG9iKHVybC5zcGxpdCgnLCcpWzFdKTtcbiAgICAgIHZhciBkYXRhVmlldyA9IG5ldyBVaW50OEFycmF5KGRhdGEubGVuZ3RoKTtcbiAgICAgIGZvciAodmFyIGk9MDsgaTxkYXRhLmxlbmd0aDsgKytpKSB7XG4gICAgICAgIGRhdGFWaWV3W2ldID0gZGF0YS5jaGFyQ29kZUF0KGkpO1xuICAgICAgfVxuXG4gICAgICBkZWNvZGVBdWRpb0RhdGEoZGF0YVZpZXcuYnVmZmVyLCBzZWxmKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gTG9hZCB0aGUgYnVmZmVyIGZyb20gdGhlIFVSTC5cbiAgICAgIHZhciB4aHIgPSBuZXcgWE1MSHR0cFJlcXVlc3QoKTtcbiAgICAgIHhoci5vcGVuKHNlbGYuX3hoci5tZXRob2QsIHVybCwgdHJ1ZSk7XG4gICAgICB4aHIud2l0aENyZWRlbnRpYWxzID0gc2VsZi5feGhyLndpdGhDcmVkZW50aWFscztcbiAgICAgIHhoci5yZXNwb25zZVR5cGUgPSAnYXJyYXlidWZmZXInO1xuXG4gICAgICAvLyBBcHBseSBhbnkgY3VzdG9tIGhlYWRlcnMgdG8gdGhlIHJlcXVlc3QuXG4gICAgICBpZiAoc2VsZi5feGhyLmhlYWRlcnMpIHtcbiAgICAgICAgT2JqZWN0LmtleXMoc2VsZi5feGhyLmhlYWRlcnMpLmZvckVhY2goZnVuY3Rpb24oa2V5KSB7XG4gICAgICAgICAgeGhyLnNldFJlcXVlc3RIZWFkZXIoa2V5LCBzZWxmLl94aHIuaGVhZGVyc1trZXldKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHhoci5vbmxvYWQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gTWFrZSBzdXJlIHdlIGdldCBhIHN1Y2Nlc3NmdWwgcmVzcG9uc2UgYmFjay5cbiAgICAgICAgdmFyIGNvZGUgPSAoeGhyLnN0YXR1cyArICcnKVswXTtcbiAgICAgICAgaWYgKGNvZGUgIT09ICcwJyAmJiBjb2RlICE9PSAnMicgJiYgY29kZSAhPT0gJzMnKSB7XG4gICAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ0ZhaWxlZCBsb2FkaW5nIGF1ZGlvIGZpbGUgd2l0aCBzdGF0dXM6ICcgKyB4aHIuc3RhdHVzICsgJy4nKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBkZWNvZGVBdWRpb0RhdGEoeGhyLnJlc3BvbnNlLCBzZWxmKTtcbiAgICAgIH07XG4gICAgICB4aHIub25lcnJvciA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAvLyBJZiB0aGVyZSBpcyBhbiBlcnJvciwgc3dpdGNoIHRvIEhUTUw1IEF1ZGlvLlxuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzZWxmLl9odG1sNSA9IHRydWU7XG4gICAgICAgICAgc2VsZi5fd2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgICAgICBzZWxmLl9zb3VuZHMgPSBbXTtcbiAgICAgICAgICBkZWxldGUgY2FjaGVbdXJsXTtcbiAgICAgICAgICBzZWxmLmxvYWQoKTtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNhZmVYaHJTZW5kKHhocik7XG4gICAgfVxuICB9O1xuXG4gIC8qKlxuICAgKiBTZW5kIHRoZSBYSFIgcmVxdWVzdCB3cmFwcGVkIGluIGEgdHJ5L2NhdGNoLlxuICAgKiBAcGFyYW0gIHtPYmplY3R9IHhociBYSFIgdG8gc2VuZC5cbiAgICovXG4gIHZhciBzYWZlWGhyU2VuZCA9IGZ1bmN0aW9uKHhocikge1xuICAgIHRyeSB7XG4gICAgICB4aHIuc2VuZCgpO1xuICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgIHhoci5vbmVycm9yKCk7XG4gICAgfVxuICB9O1xuXG4gIC8qKlxuICAgKiBEZWNvZGUgYXVkaW8gZGF0YSBmcm9tIGFuIGFycmF5IGJ1ZmZlci5cbiAgICogQHBhcmFtICB7QXJyYXlCdWZmZXJ9IGFycmF5YnVmZmVyIFRoZSBhdWRpbyBkYXRhLlxuICAgKiBAcGFyYW0gIHtIb3dsfSAgICAgICAgc2VsZlxuICAgKi9cbiAgdmFyIGRlY29kZUF1ZGlvRGF0YSA9IGZ1bmN0aW9uKGFycmF5YnVmZmVyLCBzZWxmKSB7XG4gICAgLy8gRmlyZSBhIGxvYWQgZXJyb3IgaWYgc29tZXRoaW5nIGJyb2tlLlxuICAgIHZhciBlcnJvciA9IGZ1bmN0aW9uKCkge1xuICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ0RlY29kaW5nIGF1ZGlvIGRhdGEgZmFpbGVkLicpO1xuICAgIH07XG5cbiAgICAvLyBMb2FkIHRoZSBzb3VuZCBvbiBzdWNjZXNzLlxuICAgIHZhciBzdWNjZXNzID0gZnVuY3Rpb24oYnVmZmVyKSB7XG4gICAgICBpZiAoYnVmZmVyICYmIHNlbGYuX3NvdW5kcy5sZW5ndGggPiAwKSB7XG4gICAgICAgIGNhY2hlW3NlbGYuX3NyY10gPSBidWZmZXI7XG4gICAgICAgIGxvYWRTb3VuZChzZWxmLCBidWZmZXIpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZXJyb3IoKTtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgLy8gRGVjb2RlIHRoZSBidWZmZXIgaW50byBhbiBhdWRpbyBzb3VyY2UuXG4gICAgaWYgKHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YS5sZW5ndGggPT09IDEpIHtcbiAgICAgIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhKGFycmF5YnVmZmVyKS50aGVuKHN1Y2Nlc3MpLmNhdGNoKGVycm9yKTtcbiAgICB9IGVsc2Uge1xuICAgICAgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEoYXJyYXlidWZmZXIsIHN1Y2Nlc3MsIGVycm9yKTtcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogU291bmQgaXMgbm93IGxvYWRlZCwgc28gZmluaXNoIHNldHRpbmcgZXZlcnl0aGluZyB1cCBhbmQgZmlyZSB0aGUgbG9hZGVkIGV2ZW50LlxuICAgKiBAcGFyYW0gIHtIb3dsfSBzZWxmXG4gICAqIEBwYXJhbSAge09iamVjdH0gYnVmZmVyIFRoZSBkZWNvZGVkIGJ1ZmZlciBzb3VuZCBzb3VyY2UuXG4gICAqL1xuICB2YXIgbG9hZFNvdW5kID0gZnVuY3Rpb24oc2VsZiwgYnVmZmVyKSB7XG4gICAgLy8gU2V0IHRoZSBkdXJhdGlvbi5cbiAgICBpZiAoYnVmZmVyICYmICFzZWxmLl9kdXJhdGlvbikge1xuICAgICAgc2VsZi5fZHVyYXRpb24gPSBidWZmZXIuZHVyYXRpb247XG4gICAgfVxuXG4gICAgLy8gU2V0dXAgYSBzcHJpdGUgaWYgbm9uZSBpcyBkZWZpbmVkLlxuICAgIGlmIChPYmplY3Qua2V5cyhzZWxmLl9zcHJpdGUpLmxlbmd0aCA9PT0gMCkge1xuICAgICAgc2VsZi5fc3ByaXRlID0ge19fZGVmYXVsdDogWzAsIHNlbGYuX2R1cmF0aW9uICogMTAwMF19O1xuICAgIH1cblxuICAgIC8vIEZpcmUgdGhlIGxvYWRlZCBldmVudC5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkZWQnO1xuICAgICAgc2VsZi5fZW1pdCgnbG9hZCcpO1xuICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgfVxuICB9O1xuXG4gIC8qKlxuICAgKiBTZXR1cCB0aGUgYXVkaW8gY29udGV4dCB3aGVuIGF2YWlsYWJsZSwgb3Igc3dpdGNoIHRvIEhUTUw1IEF1ZGlvIG1vZGUuXG4gICAqL1xuICB2YXIgc2V0dXBBdWRpb0NvbnRleHQgPSBmdW5jdGlvbigpIHtcbiAgICAvLyBJZiB3ZSBoYXZlIGFscmVhZHkgZGV0ZWN0ZWQgdGhhdCBXZWIgQXVkaW8gaXNuJ3Qgc3VwcG9ydGVkLCBkb24ndCBydW4gdGhpcyBzdGVwIGFnYWluLlxuICAgIGlmICghSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBpZiB3ZSBhcmUgdXNpbmcgV2ViIEF1ZGlvIGFuZCBzZXR1cCB0aGUgQXVkaW9Db250ZXh0IGlmIHdlIGFyZS5cbiAgICB0cnkge1xuICAgICAgaWYgKHR5cGVvZiBBdWRpb0NvbnRleHQgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIEhvd2xlci5jdHggPSBuZXcgQXVkaW9Db250ZXh0KCk7XG4gICAgICB9IGVsc2UgaWYgKHR5cGVvZiB3ZWJraXRBdWRpb0NvbnRleHQgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIEhvd2xlci5jdHggPSBuZXcgd2Via2l0QXVkaW9Db250ZXh0KCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0gY2F0Y2goZSkge1xuICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgYXVkaW8gY29udGV4dCBjcmVhdGlvbiBzdGlsbCBmYWlsZWQsIHNldCB1c2luZyB3ZWIgYXVkaW8gdG8gZmFsc2UuXG4gICAgaWYgKCFIb3dsZXIuY3R4KSB7XG4gICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGlmIGEgd2VidmlldyBpcyBiZWluZyB1c2VkIG9uIGlPUzggb3IgZWFybGllciAocmF0aGVyIHRoYW4gdGhlIGJyb3dzZXIpLlxuICAgIC8vIElmIGl0IGlzLCBkaXNhYmxlIFdlYiBBdWRpbyBhcyBpdCBjYXVzZXMgY3Jhc2hpbmcuXG4gICAgdmFyIGlPUyA9ICgvaVAoaG9uZXxvZHxhZCkvLnRlc3QoSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IucGxhdGZvcm0pKTtcbiAgICB2YXIgYXBwVmVyc2lvbiA9IEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLmFwcFZlcnNpb24ubWF0Y2goL09TIChcXGQrKV8oXFxkKylfPyhcXGQrKT8vKTtcbiAgICB2YXIgdmVyc2lvbiA9IGFwcFZlcnNpb24gPyBwYXJzZUludChhcHBWZXJzaW9uWzFdLCAxMCkgOiBudWxsO1xuICAgIGlmIChpT1MgJiYgdmVyc2lvbiAmJiB2ZXJzaW9uIDwgOSkge1xuICAgICAgdmFyIHNhZmFyaSA9IC9zYWZhcmkvLnRlc3QoSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudXNlckFnZW50LnRvTG93ZXJDYXNlKCkpO1xuICAgICAgaWYgKEhvd2xlci5fbmF2aWdhdG9yICYmICFzYWZhcmkpIHtcbiAgICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDcmVhdGUgYW5kIGV4cG9zZSB0aGUgbWFzdGVyIEdhaW5Ob2RlIHdoZW4gdXNpbmcgV2ViIEF1ZGlvICh1c2VmdWwgZm9yIHBsdWdpbnMgb3IgYWR2YW5jZWQgdXNhZ2UpLlxuICAgIGlmIChIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgSG93bGVyLm1hc3RlckdhaW4gPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlR2FpbiA9PT0gJ3VuZGVmaW5lZCcpID8gSG93bGVyLmN0eC5jcmVhdGVHYWluTm9kZSgpIDogSG93bGVyLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBIb3dsZXIubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKEhvd2xlci5fbXV0ZWQgPyAwIDogSG93bGVyLl92b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgSG93bGVyLm1hc3RlckdhaW4uY29ubmVjdChIb3dsZXIuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICB9XG5cbiAgICAvLyBSZS1ydW4gdGhlIHNldHVwIG9uIEhvd2xlci5cbiAgICBIb3dsZXIuX3NldHVwKCk7XG4gIH07XG5cbiAgLy8gQWRkIHN1cHBvcnQgZm9yIEFNRCAoQXN5bmNocm9ub3VzIE1vZHVsZSBEZWZpbml0aW9uKSBsaWJyYXJpZXMgc3VjaCBhcyByZXF1aXJlLmpzLlxuICBpZiAodHlwZW9mIGRlZmluZSA9PT0gJ2Z1bmN0aW9uJyAmJiBkZWZpbmUuYW1kKSB7XG4gICAgZGVmaW5lKFtdLCBmdW5jdGlvbigpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIEhvd2xlcjogSG93bGVyLFxuICAgICAgICBIb3dsOiBIb3dsXG4gICAgICB9O1xuICAgIH0pO1xuICB9XG5cbiAgLy8gQWRkIHN1cHBvcnQgZm9yIENvbW1vbkpTIGxpYnJhcmllcyBzdWNoIGFzIGJyb3dzZXJpZnkuXG4gIGlmICh0eXBlb2YgZXhwb3J0cyAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICBleHBvcnRzLkhvd2xlciA9IEhvd2xlcjtcbiAgICBleHBvcnRzLkhvd2wgPSBIb3dsO1xuICB9XG5cbiAgLy8gQWRkIHRvIGdsb2JhbCBpbiBOb2RlLmpzIChmb3IgdGVzdGluZywgZXRjKS5cbiAgaWYgKHR5cGVvZiBnbG9iYWwgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgZ2xvYmFsLkhvd2xlckdsb2JhbCA9IEhvd2xlckdsb2JhbDtcbiAgICBnbG9iYWwuSG93bGVyID0gSG93bGVyO1xuICAgIGdsb2JhbC5Ib3dsID0gSG93bDtcbiAgICBnbG9iYWwuU291bmQgPSBTb3VuZDtcbiAgfSBlbHNlIGlmICh0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJykgeyAgLy8gRGVmaW5lIGdsb2JhbGx5IGluIGNhc2UgQU1EIGlzIG5vdCBhdmFpbGFibGUgb3IgdW51c2VkLlxuICAgIHdpbmRvdy5Ib3dsZXJHbG9iYWwgPSBIb3dsZXJHbG9iYWw7XG4gICAgd2luZG93Lkhvd2xlciA9IEhvd2xlcjtcbiAgICB3aW5kb3cuSG93bCA9IEhvd2w7XG4gICAgd2luZG93LlNvdW5kID0gU291bmQ7XG4gIH1cbn0pKCk7XG5cblxuLyohXG4gKiAgU3BhdGlhbCBQbHVnaW4gLSBBZGRzIHN1cHBvcnQgZm9yIHN0ZXJlbyBhbmQgM0QgYXVkaW8gd2hlcmUgV2ViIEF1ZGlvIGlzIHN1cHBvcnRlZC5cbiAqICBcbiAqICBob3dsZXIuanMgdjIuMi40XG4gKiAgaG93bGVyanMuY29tXG4gKlxuICogIChjKSAyMDEzLTIwMjAsIEphbWVzIFNpbXBzb24gb2YgR29sZEZpcmUgU3R1ZGlvc1xuICogIGdvbGRmaXJlc3R1ZGlvcy5jb21cbiAqXG4gKiAgTUlUIExpY2Vuc2VcbiAqL1xuXG4oZnVuY3Rpb24oKSB7XG5cbiAgJ3VzZSBzdHJpY3QnO1xuXG4gIC8vIFNldHVwIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5fcG9zID0gWzAsIDAsIDBdO1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLl9vcmllbnRhdGlvbiA9IFswLCAwLCAtMSwgMCwgMSwgMF07XG5cbiAgLyoqIEdsb2JhbCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBIZWxwZXIgbWV0aG9kIHRvIHVwZGF0ZSB0aGUgc3RlcmVvIHBhbm5pbmcgcG9zaXRpb24gb2YgYWxsIGN1cnJlbnQgSG93bHMuXG4gICAqIEZ1dHVyZSBIb3dscyB3aWxsIG5vdCB1c2UgdGhpcyB2YWx1ZSB1bmxlc3MgZXhwbGljaXRseSBzZXQuXG4gICAqIEBwYXJhbSAge051bWJlcn0gcGFuIEEgdmFsdWUgb2YgLTEuMCBpcyBhbGwgdGhlIHdheSBsZWZ0IGFuZCAxLjAgaXMgYWxsIHRoZSB3YXkgcmlnaHQuXG4gICAqIEByZXR1cm4ge0hvd2xlci9OdW1iZXJ9ICAgICBTZWxmIG9yIGN1cnJlbnQgc3RlcmVvIHBhbm5pbmcgdmFsdWUuXG4gICAqL1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLnN0ZXJlbyA9IGZ1bmN0aW9uKHBhbikge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBMb29wIHRocm91Z2ggYWxsIEhvd2xzIGFuZCB1cGRhdGUgdGhlaXIgc3RlcmVvIHBhbm5pbmcuXG4gICAgZm9yICh2YXIgaT1zZWxmLl9ob3dscy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICBzZWxmLl9ob3dsc1tpXS5zdGVyZW8ocGFuKTtcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyIGluIDNEIGNhcnRlc2lhbiBzcGFjZS4gU291bmRzIHVzaW5nXG4gICAqIDNEIHBvc2l0aW9uIHdpbGwgYmUgcmVsYXRpdmUgdG8gdGhlIGxpc3RlbmVyJ3MgcG9zaXRpb24uXG4gICAqIEBwYXJhbSAge051bWJlcn0geCBUaGUgeC1wb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSBUaGUgeS1wb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiBUaGUgei1wb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEByZXR1cm4ge0hvd2xlci9BcnJheX0gICBTZWxmIG9yIGN1cnJlbnQgbGlzdGVuZXIgcG9zaXRpb24uXG4gICAqL1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLnBvcyA9IGZ1bmN0aW9uKHgsIHksIHopIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IHNlbGYuX3Bvc1sxXSA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gc2VsZi5fcG9zWzJdIDogejtcblxuICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgIHNlbGYuX3BvcyA9IFt4LCB5LCB6XTtcblxuICAgICAgaWYgKHR5cGVvZiBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWC5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzBdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblkuc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1sxXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25aLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMl0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5zZXRQb3NpdGlvbihzZWxmLl9wb3NbMF0sIHNlbGYuX3Bvc1sxXSwgc2VsZi5fcG9zWzJdKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgcmV0dXJuIHNlbGYuX3BvcztcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgZGlyZWN0aW9uIHRoZSBsaXN0ZW5lciBpcyBwb2ludGluZyBpbiB0aGUgM0QgY2FydGVzaWFuIHNwYWNlLlxuICAgKiBBIGZyb250IGFuZCB1cCB2ZWN0b3IgbXVzdCBiZSBwcm92aWRlZC4gVGhlIGZyb250IGlzIHRoZSBkaXJlY3Rpb24gdGhlXG4gICAqIGZhY2Ugb2YgdGhlIGxpc3RlbmVyIGlzIHBvaW50aW5nLCBhbmQgdXAgaXMgdGhlIGRpcmVjdGlvbiB0aGUgdG9wIG9mIHRoZVxuICAgKiBsaXN0ZW5lciBpcyBwb2ludGluZy4gVGh1cywgdGhlc2UgdmFsdWVzIGFyZSBleHBlY3RlZCB0byBiZSBhdCByaWdodCBhbmdsZXNcbiAgICogZnJvbSBlYWNoIG90aGVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggICBUaGUgeC1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHhVcCBUaGUgeC1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5VXAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0gelVwIFRoZSB6LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvQXJyYXl9ICAgICBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgb3JpZW50YXRpb24gdmVjdG9ycy5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUub3JpZW50YXRpb24gPSBmdW5jdGlvbih4LCB5LCB6LCB4VXAsIHlVcCwgelVwKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB2YXIgb3IgPSBzZWxmLl9vcmllbnRhdGlvbjtcbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBvclsxXSA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gb3JbMl0gOiB6O1xuICAgIHhVcCA9ICh0eXBlb2YgeFVwICE9PSAnbnVtYmVyJykgPyBvclszXSA6IHhVcDtcbiAgICB5VXAgPSAodHlwZW9mIHlVcCAhPT0gJ251bWJlcicpID8gb3JbNF0gOiB5VXA7XG4gICAgelVwID0gKHR5cGVvZiB6VXAgIT09ICdudW1iZXInKSA/IG9yWzVdIDogelVwO1xuXG4gICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBbeCwgeSwgeiwgeFVwLCB5VXAsIHpVcF07XG5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRYLnNldFRhcmdldEF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWS5zZXRUYXJnZXRBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFouc2V0VGFyZ2V0QXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWC5zZXRUYXJnZXRBdFRpbWUoeFVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFkuc2V0VGFyZ2V0QXRUaW1lKHlVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBaLnNldFRhcmdldEF0VGltZSh6VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5zZXRPcmllbnRhdGlvbih4LCB5LCB6LCB4VXAsIHlVcCwgelVwKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgcmV0dXJuIG9yO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKiBHcm91cCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBBZGQgbmV3IHByb3BlcnRpZXMgdG8gdGhlIGNvcmUgaW5pdC5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBDb3JlIGluaXQgbWV0aG9kLlxuICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUuaW5pdCA9IChmdW5jdGlvbihfc3VwZXIpIHtcbiAgICByZXR1cm4gZnVuY3Rpb24obykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBvLm9yaWVudGF0aW9uIHx8IFsxLCAwLCAwXTtcbiAgICAgIHNlbGYuX3N0ZXJlbyA9IG8uc3RlcmVvIHx8IG51bGw7XG4gICAgICBzZWxmLl9wb3MgPSBvLnBvcyB8fCBudWxsO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHtcbiAgICAgICAgY29uZUlubmVyQW5nbGU6IHR5cGVvZiBvLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZUlubmVyQW5nbGUgOiAzNjAsXG4gICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5jb25lT3V0ZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckFuZ2xlIDogMzYwLFxuICAgICAgICBjb25lT3V0ZXJHYWluOiB0eXBlb2Ygby5jb25lT3V0ZXJHYWluICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyR2FpbiA6IDAsXG4gICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLmRpc3RhbmNlTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5kaXN0YW5jZU1vZGVsIDogJ2ludmVyc2UnLFxuICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ubWF4RGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5tYXhEaXN0YW5jZSA6IDEwMDAwLFxuICAgICAgICBwYW5uaW5nTW9kZWw6IHR5cGVvZiBvLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5pbmdNb2RlbCA6ICdIUlRGJyxcbiAgICAgICAgcmVmRGlzdGFuY2U6IHR5cGVvZiBvLnJlZkRpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucmVmRGlzdGFuY2UgOiAxLFxuICAgICAgICByb2xsb2ZmRmFjdG9yOiB0eXBlb2Ygby5yb2xsb2ZmRmFjdG9yICE9PSAndW5kZWZpbmVkJyA/IG8ucm9sbG9mZkZhY3RvciA6IDFcbiAgICAgIH07XG5cbiAgICAgIC8vIFNldHVwIGV2ZW50IGxpc3RlbmVycy5cbiAgICAgIHNlbGYuX29uc3RlcmVvID0gby5vbnN0ZXJlbyA/IFt7Zm46IG8ub25zdGVyZW99XSA6IFtdO1xuICAgICAgc2VsZi5fb25wb3MgPSBvLm9ucG9zID8gW3tmbjogby5vbnBvc31dIDogW107XG4gICAgICBzZWxmLl9vbm9yaWVudGF0aW9uID0gby5vbm9yaWVudGF0aW9uID8gW3tmbjogby5vbm9yaWVudGF0aW9ufV0gOiBbXTtcblxuICAgICAgLy8gQ29tcGxldGUgaW5pdGlsaXphdGlvbiB3aXRoIGhvd2xlci5qcyBjb3JlJ3MgaW5pdCBmdW5jdGlvbi5cbiAgICAgIHJldHVybiBfc3VwZXIuY2FsbCh0aGlzLCBvKTtcbiAgICB9O1xuICB9KShIb3dsLnByb3RvdHlwZS5pbml0KTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgc3RlcmVvIHBhbm5pbmcgb2YgdGhlIGF1ZGlvIHNvdXJjZSBmb3IgdGhpcyBzb3VuZCBvciBhbGwgaW4gdGhlIGdyb3VwLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHBhbiAgQSB2YWx1ZSBvZiAtMS4wIGlzIGFsbCB0aGUgd2F5IGxlZnQgYW5kIDEuMCBpcyBhbGwgdGhlIHdheSByaWdodC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSAgICBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgc3RlcmVvIHBhbm5pbmcgdmFsdWUuXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5zdGVyZW8gPSBmdW5jdGlvbihwYW4sIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2Ugc3RlcmVvIHBhbiB3aGVuIGNhcGFibGUuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgIGV2ZW50OiAnc3RlcmVvJyxcbiAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnN0ZXJlbyhwYW4sIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGZvciBQYW5uZXJTdGVyZW9Ob2RlIHN1cHBvcnQgYW5kIGZhbGxiYWNrIHRvIFBhbm5lck5vZGUgaWYgaXQgZG9lc24ndCBleGlzdC5cbiAgICB2YXIgcGFubmVyVHlwZSA9ICh0eXBlb2YgSG93bGVyLmN0eC5jcmVhdGVTdGVyZW9QYW5uZXIgPT09ICd1bmRlZmluZWQnKSA/ICdzcGF0aWFsJyA6ICdzdGVyZW8nO1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3RlcmVvIHBhbm5pbmcgaWYgbm8gSUQgaXMgcGFzc2VkLlxuICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3Mgc3RlcmVvIHBhbm5pbmcgaWYgbm8gcGFyYW1ldGVycyBhcmUgcGFzc2VkLlxuICAgICAgaWYgKHR5cGVvZiBwYW4gPT09ICdudW1iZXInKSB7XG4gICAgICAgIHNlbGYuX3N0ZXJlbyA9IHBhbjtcbiAgICAgICAgc2VsZi5fcG9zID0gW3BhbiwgMCwgMF07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gc2VsZi5fc3RlcmVvO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoYW5nZSB0aGUgc3RyZW8gcGFubmluZyBvZiBvbmUgb3IgYWxsIHNvdW5kcyBpbiBncm91cC5cbiAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2YgcGFuID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9zdGVyZW8gPSBwYW47XG4gICAgICAgICAgc291bmQuX3BvcyA9IFtwYW4sIDAsIDBdO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAvLyBJZiB3ZSBhcmUgZmFsbGluZyBiYWNrLCBtYWtlIHN1cmUgdGhlIHBhbm5pbmdNb2RlbCBpcyBlcXVhbHBvd2VyLlxuICAgICAgICAgICAgc291bmQuX3Bhbm5lckF0dHIucGFubmluZ01vZGVsID0gJ2VxdWFscG93ZXInO1xuXG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHBhbm5lciBzZXR1cCBhbmQgY3JlYXRlIGEgbmV3IG9uZSBpZiBub3QuXG4gICAgICAgICAgICBpZiAoIXNvdW5kLl9wYW5uZXIgfHwgIXNvdW5kLl9wYW5uZXIucGFuKSB7XG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCBwYW5uZXJUeXBlKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHBhbm5lclR5cGUgPT09ICdzcGF0aWFsJykge1xuICAgICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YLnNldFZhbHVlQXRUaW1lKHBhbiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblkuc2V0VmFsdWVBdFRpbWUoMCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblouc2V0VmFsdWVBdFRpbWUoMCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRQb3NpdGlvbihwYW4sIDAsIDApO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBhbi5zZXRWYWx1ZUF0VGltZShwYW4sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ3N0ZXJlbycsIHNvdW5kLl9pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kLl9zdGVyZW87XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgM0Qgc3BhdGlhbCBwb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlIGZvciB0aGlzIHNvdW5kIG9yIGdyb3VwIHJlbGF0aXZlIHRvIHRoZSBnbG9iYWwgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geCAgVGhlIHgtcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5ICBUaGUgeS1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogIFRoZSB6LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0gaWQgKG9wdGlvbmFsKSBUaGUgc291bmQgSUQuIElmIG5vbmUgaXMgcGFzc2VkLCBhbGwgaW4gZ3JvdXAgd2lsbCBiZSB1cGRhdGVkLlxuICAgKiBAcmV0dXJuIHtIb3dsL0FycmF5fSAgICBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgM0Qgc3BhdGlhbCBwb3NpdGlvbjogW3gsIHksIHpdLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUucG9zID0gZnVuY3Rpb24oeCwgeSwgeiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBwb3NpdGlvbiB3aGVuIGNhcGFibGUuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgIGV2ZW50OiAncG9zJyxcbiAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnBvcyh4LCB5LCB6LCBpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gMCA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gLTAuNSA6IHo7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzcGF0aWFsIHBvc2l0aW9uIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHNwYXRpYWwgcG9zaXRpb24gaWYgbm8gcGFyYW1ldGVycyBhcmUgcGFzc2VkLlxuICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9wb3MgPSBbeCwgeSwgel07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gc2VsZi5fcG9zO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoYW5nZSB0aGUgc3BhdGlhbCBwb3NpdGlvbiBvZiBvbmUgb3IgYWxsIHNvdW5kcyBpbiBncm91cC5cbiAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgICBzb3VuZC5fcG9zID0gW3gsIHksIHpdO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHBhbm5lciBzZXR1cCBhbmQgY3JlYXRlIGEgbmV3IG9uZSBpZiBub3QuXG4gICAgICAgICAgICBpZiAoIXNvdW5kLl9wYW5uZXIgfHwgc291bmQuX3Bhbm5lci5wYW4pIHtcbiAgICAgICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsICdzcGF0aWFsJyk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YLnNldFZhbHVlQXRUaW1lKHgsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZSh5LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblouc2V0VmFsdWVBdFRpbWUoeiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHgsIHksIHopO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ3BvcycsIHNvdW5kLl9pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kLl9wb3M7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgZGlyZWN0aW9uIHRoZSBhdWRpbyBzb3VyY2UgaXMgcG9pbnRpbmcgaW4gdGhlIDNEIGNhcnRlc2lhbiBjb29yZGluYXRlXG4gICAqIHNwYWNlLiBEZXBlbmRpbmcgb24gaG93IGRpcmVjdGlvbiB0aGUgc291bmQgaXMsIGJhc2VkIG9uIHRoZSBgY29uZWAgYXR0cmlidXRlcyxcbiAgICogYSBzb3VuZCBwb2ludGluZyBhd2F5IGZyb20gdGhlIGxpc3RlbmVyIGNhbiBiZSBxdWlldCBvciBzaWxlbnQuXG4gICAqIEBwYXJhbSAge051bWJlcn0geCAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5ICBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogIFRoZSB6LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0gaWQgKG9wdGlvbmFsKSBUaGUgc291bmQgSUQuIElmIG5vbmUgaXMgcGFzc2VkLCBhbGwgaW4gZ3JvdXAgd2lsbCBiZSB1cGRhdGVkLlxuICAgKiBAcmV0dXJuIHtIb3dsL0FycmF5fSAgICBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgM0Qgc3BhdGlhbCBvcmllbnRhdGlvbjogW3gsIHksIHpdLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUub3JpZW50YXRpb24gPSBmdW5jdGlvbih4LCB5LCB6LCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIG9yaWVudGF0aW9uIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdvcmllbnRhdGlvbicsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5vcmllbnRhdGlvbih4LCB5LCB6LCBpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gc2VsZi5fb3JpZW50YXRpb25bMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IHNlbGYuX29yaWVudGF0aW9uWzJdIDogejtcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHNwYXRpYWwgb3JpZW50YXRpb24gaWYgbm8gSUQgaXMgcGFzc2VkLlxuICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3Mgc3BhdGlhbCBvcmllbnRhdGlvbiBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gW3gsIHksIHpdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX29yaWVudGF0aW9uO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoYW5nZSB0aGUgc3BhdGlhbCBvcmllbnRhdGlvbiBvZiBvbmUgb3IgYWxsIHNvdW5kcyBpbiBncm91cC5cbiAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgICBzb3VuZC5fb3JpZW50YXRpb24gPSBbeCwgeSwgel07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lcikge1xuICAgICAgICAgICAgICAvLyBNYWtlIHN1cmUgd2UgaGF2ZSBhIHBvc2l0aW9uIHRvIHNldHVwIHRoZSBub2RlIHdpdGguXG4gICAgICAgICAgICAgIGlmICghc291bmQuX3Bvcykge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wb3MgPSBzZWxmLl9wb3MgfHwgWzAsIDAsIC0wLjVdO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsICdzcGF0aWFsJyk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YLnNldFZhbHVlQXRUaW1lKHgsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWS5zZXRWYWx1ZUF0VGltZSh5LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblouc2V0VmFsdWVBdFRpbWUoeiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnNldE9yaWVudGF0aW9uKHgsIHksIHopO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ29yaWVudGF0aW9uJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX29yaWVudGF0aW9uO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHBhbm5lciBub2RlJ3MgYXR0cmlidXRlcyBmb3IgYSBzb3VuZCBvciBncm91cCBvZiBzb3VuZHMuXG4gICAqIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGwgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgKiAgIHBhbm5lckF0dHIoKSAtPiBSZXR1cm5zIHRoZSBncm91cCdzIHZhbHVlcy5cbiAgICogICBwYW5uZXJBdHRyKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIHZhbHVlcy5cbiAgICogICBwYW5uZXJBdHRyKG8pIC0+IFNldCdzIHRoZSB2YWx1ZXMgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAqICAgcGFubmVyQXR0cihvLCBpZCkgLT4gU2V0J3MgdGhlIHZhbHVlcyBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAqXG4gICAqICAgQXR0cmlidXRlczpcbiAgICogICAgIGNvbmVJbm5lckFuZ2xlIC0gKDM2MCBieSBkZWZhdWx0KSBBIHBhcmFtZXRlciBmb3IgZGlyZWN0aW9uYWwgYXVkaW8gc291cmNlcywgdGhpcyBpcyBhbiBhbmdsZSwgaW4gZGVncmVlcyxcbiAgICogICAgICAgICAgICAgICAgICAgICAgaW5zaWRlIG9mIHdoaWNoIHRoZXJlIHdpbGwgYmUgbm8gdm9sdW1lIHJlZHVjdGlvbi5cbiAgICogICAgIGNvbmVPdXRlckFuZ2xlIC0gKDM2MCBieSBkZWZhdWx0KSBBIHBhcmFtZXRlciBmb3IgZGlyZWN0aW9uYWwgYXVkaW8gc291cmNlcywgdGhpcyBpcyBhbiBhbmdsZSwgaW4gZGVncmVlcyxcbiAgICogICAgICAgICAgICAgICAgICAgICAgb3V0c2lkZSBvZiB3aGljaCB0aGUgdm9sdW1lIHdpbGwgYmUgcmVkdWNlZCB0byBhIGNvbnN0YW50IHZhbHVlIG9mIGBjb25lT3V0ZXJHYWluYC5cbiAgICogICAgIGNvbmVPdXRlckdhaW4gLSAoMCBieSBkZWZhdWx0KSBBIHBhcmFtZXRlciBmb3IgZGlyZWN0aW9uYWwgYXVkaW8gc291cmNlcywgdGhpcyBpcyB0aGUgZ2FpbiBvdXRzaWRlIG9mIHRoZVxuICAgKiAgICAgICAgICAgICAgICAgICAgIGBjb25lT3V0ZXJBbmdsZWAuIEl0IGlzIGEgbGluZWFyIHZhbHVlIGluIHRoZSByYW5nZSBgWzAsIDFdYC5cbiAgICogICAgIGRpc3RhbmNlTW9kZWwgLSAoJ2ludmVyc2UnIGJ5IGRlZmF1bHQpIERldGVybWluZXMgYWxnb3JpdGhtIHVzZWQgdG8gcmVkdWNlIHZvbHVtZSBhcyBhdWRpbyBtb3ZlcyBhd2F5IGZyb21cbiAgICogICAgICAgICAgICAgICAgICAgICBsaXN0ZW5lci4gQ2FuIGJlIGBsaW5lYXJgLCBgaW52ZXJzZWAgb3IgYGV4cG9uZW50aWFsLlxuICAgKiAgICAgbWF4RGlzdGFuY2UgLSAoMTAwMDAgYnkgZGVmYXVsdCkgVGhlIG1heGltdW0gZGlzdGFuY2UgYmV0d2VlbiBzb3VyY2UgYW5kIGxpc3RlbmVyLCBhZnRlciB3aGljaCB0aGUgdm9sdW1lXG4gICAqICAgICAgICAgICAgICAgICAgIHdpbGwgbm90IGJlIHJlZHVjZWQgYW55IGZ1cnRoZXIuXG4gICAqICAgICByZWZEaXN0YW5jZSAtICgxIGJ5IGRlZmF1bHQpIEEgcmVmZXJlbmNlIGRpc3RhbmNlIGZvciByZWR1Y2luZyB2b2x1bWUgYXMgc291cmNlIG1vdmVzIGZ1cnRoZXIgZnJvbSB0aGUgbGlzdGVuZXIuXG4gICAqICAgICAgICAgICAgICAgICAgIFRoaXMgaXMgc2ltcGx5IGEgdmFyaWFibGUgb2YgdGhlIGRpc3RhbmNlIG1vZGVsIGFuZCBoYXMgYSBkaWZmZXJlbnQgZWZmZWN0IGRlcGVuZGluZyBvbiB3aGljaCBtb2RlbFxuICAgKiAgICAgICAgICAgICAgICAgICBpcyB1c2VkIGFuZCB0aGUgc2NhbGUgb2YgeW91ciBjb29yZGluYXRlcy4gR2VuZXJhbGx5LCB2b2x1bWUgd2lsbCBiZSBlcXVhbCB0byAxIGF0IHRoaXMgZGlzdGFuY2UuXG4gICAqICAgICByb2xsb2ZmRmFjdG9yIC0gKDEgYnkgZGVmYXVsdCkgSG93IHF1aWNrbHkgdGhlIHZvbHVtZSByZWR1Y2VzIGFzIHNvdXJjZSBtb3ZlcyBmcm9tIGxpc3RlbmVyLiBUaGlzIGlzIHNpbXBseSBhXG4gICAqICAgICAgICAgICAgICAgICAgICAgdmFyaWFibGUgb2YgdGhlIGRpc3RhbmNlIG1vZGVsIGFuZCBjYW4gYmUgaW4gdGhlIHJhbmdlIG9mIGBbMCwgMV1gIHdpdGggYGxpbmVhcmAgYW5kIGBbMCwgXHUyMjFFXWBcbiAgICogICAgICAgICAgICAgICAgICAgICB3aXRoIGBpbnZlcnNlYCBhbmQgYGV4cG9uZW50aWFsYC5cbiAgICogICAgIHBhbm5pbmdNb2RlbCAtICgnSFJURicgYnkgZGVmYXVsdCkgRGV0ZXJtaW5lcyB3aGljaCBzcGF0aWFsaXphdGlvbiBhbGdvcml0aG0gaXMgdXNlZCB0byBwb3NpdGlvbiBhdWRpby5cbiAgICogICAgICAgICAgICAgICAgICAgICBDYW4gYmUgYEhSVEZgIG9yIGBlcXVhbHBvd2VyYC5cbiAgICpcbiAgICogQHJldHVybiB7SG93bC9PYmplY3R9IFJldHVybnMgc2VsZiBvciBjdXJyZW50IHBhbm5lciBhdHRyaWJ1dGVzLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUucGFubmVyQXR0ciA9IGZ1bmN0aW9uKCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcbiAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICB2YXIgbywgaWQsIHNvdW5kO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHBhbm5lciBhdHRyaWJ1dGUgdmFsdWVzLlxuICAgICAgcmV0dXJuIHNlbGYuX3Bhbm5lckF0dHI7XG4gICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgaWYgKHR5cGVvZiBhcmdzWzBdID09PSAnb2JqZWN0Jykge1xuICAgICAgICBvID0gYXJnc1swXTtcblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3UncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBpZiAoIW8ucGFubmVyQXR0cikge1xuICAgICAgICAgICAgby5wYW5uZXJBdHRyID0ge1xuICAgICAgICAgICAgICBjb25lSW5uZXJBbmdsZTogby5jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICAgICAgY29uZU91dGVyQW5nbGU6IG8uY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgICAgIGNvbmVPdXRlckdhaW46IG8uY29uZU91dGVyR2FpbixcbiAgICAgICAgICAgICAgZGlzdGFuY2VNb2RlbDogby5kaXN0YW5jZU1vZGVsLFxuICAgICAgICAgICAgICBtYXhEaXN0YW5jZTogby5tYXhEaXN0YW5jZSxcbiAgICAgICAgICAgICAgcmVmRGlzdGFuY2U6IG8ucmVmRGlzdGFuY2UsXG4gICAgICAgICAgICAgIHJvbGxvZmZGYWN0b3I6IG8ucm9sbG9mZkZhY3RvcixcbiAgICAgICAgICAgICAgcGFubmluZ01vZGVsOiBvLnBhbm5pbmdNb2RlbFxuICAgICAgICAgICAgfTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9wYW5uZXJBdHRyID0ge1xuICAgICAgICAgICAgY29uZUlubmVyQW5nbGU6IHR5cGVvZiBvLnBhbm5lckF0dHIuY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlIDogc2VsZi5fY29uZUlubmVyQW5nbGUsXG4gICAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lT3V0ZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuY29uZU91dGVyQW5nbGUgOiBzZWxmLl9jb25lT3V0ZXJBbmdsZSxcbiAgICAgICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLnBhbm5lckF0dHIuY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuY29uZU91dGVyR2FpbiA6IHNlbGYuX2NvbmVPdXRlckdhaW4sXG4gICAgICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmRpc3RhbmNlTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmRpc3RhbmNlTW9kZWwgOiBzZWxmLl9kaXN0YW5jZU1vZGVsLFxuICAgICAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLnBhbm5lckF0dHIubWF4RGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLm1heERpc3RhbmNlIDogc2VsZi5fbWF4RGlzdGFuY2UsXG4gICAgICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucGFubmVyQXR0ci5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIucmVmRGlzdGFuY2UgOiBzZWxmLl9yZWZEaXN0YW5jZSxcbiAgICAgICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnBhbm5lckF0dHIucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIucm9sbG9mZkZhY3RvciA6IHNlbGYuX3JvbGxvZmZGYWN0b3IsXG4gICAgICAgICAgICBwYW5uaW5nTW9kZWw6IHR5cGVvZiBvLnBhbm5lckF0dHIucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgOiBzZWxmLl9wYW5uaW5nTW9kZWxcbiAgICAgICAgICB9O1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBSZXR1cm4gdGhpcyBzb3VuZCdzIHBhbm5lciBhdHRyaWJ1dGUgdmFsdWVzLlxuICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChwYXJzZUludChhcmdzWzBdLCAxMCkpO1xuICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fcGFubmVyQXR0ciA6IHNlbGYuX3Bhbm5lckF0dHI7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgbyA9IGFyZ3NbMF07XG4gICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgdGhlIHZhbHVlcyBvZiB0aGUgc3BlY2lmaWVkIHNvdW5kcy5cbiAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAvLyBNZXJnZSB0aGUgbmV3IHZhbHVlcyBpbnRvIHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHBhID0gc291bmQuX3Bhbm5lckF0dHI7XG4gICAgICAgIHBhID0ge1xuICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVJbm5lckFuZ2xlIDogcGEuY29uZUlubmVyQW5nbGUsXG4gICAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyQW5nbGUgOiBwYS5jb25lT3V0ZXJBbmdsZSxcbiAgICAgICAgICBjb25lT3V0ZXJHYWluOiB0eXBlb2Ygby5jb25lT3V0ZXJHYWluICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyR2FpbiA6IHBhLmNvbmVPdXRlckdhaW4sXG4gICAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8uZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLmRpc3RhbmNlTW9kZWwgOiBwYS5kaXN0YW5jZU1vZGVsLFxuICAgICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLm1heERpc3RhbmNlIDogcGEubWF4RGlzdGFuY2UsXG4gICAgICAgICAgcmVmRGlzdGFuY2U6IHR5cGVvZiBvLnJlZkRpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucmVmRGlzdGFuY2UgOiBwYS5yZWZEaXN0YW5jZSxcbiAgICAgICAgICByb2xsb2ZmRmFjdG9yOiB0eXBlb2Ygby5yb2xsb2ZmRmFjdG9yICE9PSAndW5kZWZpbmVkJyA/IG8ucm9sbG9mZkZhY3RvciA6IHBhLnJvbGxvZmZGYWN0b3IsXG4gICAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uaW5nTW9kZWwgOiBwYS5wYW5uaW5nTW9kZWxcbiAgICAgICAgfTtcblxuICAgICAgICAvLyBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUgaWYgb25lIGRvZXNuJ3QgYWxyZWFkeSBleGlzdC5cbiAgICAgICAgdmFyIHBhbm5lciA9IHNvdW5kLl9wYW5uZXI7XG4gICAgICAgIGlmICghcGFubmVyKSB7XG4gICAgICAgICAgLy8gTWFrZSBzdXJlIHdlIGhhdmUgYSBwb3NpdGlvbiB0byBzZXR1cCB0aGUgbm9kZSB3aXRoLlxuICAgICAgICAgIGlmICghc291bmQuX3Bvcykge1xuICAgICAgICAgICAgc291bmQuX3BvcyA9IHNlbGYuX3BvcyB8fCBbMCwgMCwgLTAuNV07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gQ3JlYXRlIGEgbmV3IHBhbm5lciBub2RlLlxuICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgIHBhbm5lciA9IHNvdW5kLl9wYW5uZXJcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgcGFubmVyIHZhbHVlcyBvciBjcmVhdGUgYSBuZXcgcGFubmVyIGlmIG5vbmUgZXhpc3RzLlxuICAgICAgICBwYW5uZXIuY29uZUlubmVyQW5nbGUgPSBwYS5jb25lSW5uZXJBbmdsZTtcbiAgICAgICAgcGFubmVyLmNvbmVPdXRlckFuZ2xlID0gcGEuY29uZU91dGVyQW5nbGU7XG4gICAgICAgIHBhbm5lci5jb25lT3V0ZXJHYWluID0gcGEuY29uZU91dGVyR2FpbjtcbiAgICAgICAgcGFubmVyLmRpc3RhbmNlTW9kZWwgPSBwYS5kaXN0YW5jZU1vZGVsO1xuICAgICAgICBwYW5uZXIubWF4RGlzdGFuY2UgPSBwYS5tYXhEaXN0YW5jZTtcbiAgICAgICAgcGFubmVyLnJlZkRpc3RhbmNlID0gcGEucmVmRGlzdGFuY2U7XG4gICAgICAgIHBhbm5lci5yb2xsb2ZmRmFjdG9yID0gcGEucm9sbG9mZkZhY3RvcjtcbiAgICAgICAgcGFubmVyLnBhbm5pbmdNb2RlbCA9IHBhLnBhbm5pbmdNb2RlbDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKiogU2luZ2xlIFNvdW5kIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEFkZCBuZXcgcHJvcGVydGllcyB0byB0aGUgY29yZSBTb3VuZCBpbml0LlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIENvcmUgU291bmQgaW5pdCBtZXRob2QuXG4gICAqIEByZXR1cm4ge1NvdW5kfVxuICAgKi9cbiAgU291bmQucHJvdG90eXBlLmluaXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gU2V0dXAgdXNlci1kZWZpbmVkIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gcGFyZW50Ll9vcmllbnRhdGlvbjtcbiAgICAgIHNlbGYuX3N0ZXJlbyA9IHBhcmVudC5fc3RlcmVvO1xuICAgICAgc2VsZi5fcG9zID0gcGFyZW50Ll9wb3M7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0gcGFyZW50Ll9wYW5uZXJBdHRyO1xuXG4gICAgICAvLyBDb21wbGV0ZSBpbml0aWxpemF0aW9uIHdpdGggaG93bGVyLmpzIGNvcmUgU291bmQncyBpbml0IGZ1bmN0aW9uLlxuICAgICAgX3N1cGVyLmNhbGwodGhpcyk7XG5cbiAgICAgIC8vIElmIGEgc3RlcmVvIG9yIHBvc2l0aW9uIHdhcyBzcGVjaWZpZWQsIHNldCBpdCB1cC5cbiAgICAgIGlmIChzZWxmLl9zdGVyZW8pIHtcbiAgICAgICAgcGFyZW50LnN0ZXJlbyhzZWxmLl9zdGVyZW8pO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLl9wb3MpIHtcbiAgICAgICAgcGFyZW50LnBvcyhzZWxmLl9wb3NbMF0sIHNlbGYuX3Bvc1sxXSwgc2VsZi5fcG9zWzJdLCBzZWxmLl9pZCk7XG4gICAgICB9XG4gICAgfTtcbiAgfSkoU291bmQucHJvdG90eXBlLmluaXQpO1xuXG4gIC8qKlxuICAgKiBPdmVycmlkZSB0aGUgU291bmQucmVzZXQgbWV0aG9kIHRvIGNsZWFuIHVwIHByb3BlcnRpZXMgZnJvbSB0aGUgc3BhdGlhbCBwbHVnaW4uXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgU291bmQgcmVzZXQgbWV0aG9kLlxuICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICovXG4gIFNvdW5kLnByb3RvdHlwZS5yZXNldCA9IChmdW5jdGlvbihfc3VwZXIpIHtcbiAgICByZXR1cm4gZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSZXNldCBhbGwgc3BhdGlhbCBwbHVnaW4gcHJvcGVydGllcyBvbiB0aGlzIHNvdW5kLlxuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBwYXJlbnQuX29yaWVudGF0aW9uO1xuICAgICAgc2VsZi5fc3RlcmVvID0gcGFyZW50Ll9zdGVyZW87XG4gICAgICBzZWxmLl9wb3MgPSBwYXJlbnQuX3BvcztcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSBwYXJlbnQuX3Bhbm5lckF0dHI7XG5cbiAgICAgIC8vIElmIGEgc3RlcmVvIG9yIHBvc2l0aW9uIHdhcyBzcGVjaWZpZWQsIHNldCBpdCB1cC5cbiAgICAgIGlmIChzZWxmLl9zdGVyZW8pIHtcbiAgICAgICAgcGFyZW50LnN0ZXJlbyhzZWxmLl9zdGVyZW8pO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLl9wb3MpIHtcbiAgICAgICAgcGFyZW50LnBvcyhzZWxmLl9wb3NbMF0sIHNlbGYuX3Bvc1sxXSwgc2VsZi5fcG9zWzJdLCBzZWxmLl9pZCk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bhbm5lcikge1xuICAgICAgICAvLyBEaXNjb25uZWN0IHRoZSBwYW5uZXIuXG4gICAgICAgIHNlbGYuX3Bhbm5lci5kaXNjb25uZWN0KDApO1xuICAgICAgICBzZWxmLl9wYW5uZXIgPSB1bmRlZmluZWQ7XG4gICAgICAgIHBhcmVudC5fcmVmcmVzaEJ1ZmZlcihzZWxmKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ29tcGxldGUgcmVzZXR0aW5nIG9mIHRoZSBzb3VuZC5cbiAgICAgIHJldHVybiBfc3VwZXIuY2FsbCh0aGlzKTtcbiAgICB9O1xuICB9KShTb3VuZC5wcm90b3R5cGUucmVzZXQpO1xuXG4gIC8qKiBIZWxwZXIgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQ3JlYXRlIGEgbmV3IHBhbm5lciBub2RlIGFuZCBzYXZlIGl0IG9uIHRoZSBzb3VuZC5cbiAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFNwZWNpZmljIHNvdW5kIHRvIHNldHVwIHBhbm5pbmcgb24uXG4gICAqIEBwYXJhbSB7U3RyaW5nfSB0eXBlIFR5cGUgb2YgcGFubmVyIHRvIGNyZWF0ZTogJ3N0ZXJlbycgb3IgJ3NwYXRpYWwnLlxuICAgKi9cbiAgdmFyIHNldHVwUGFubmVyID0gZnVuY3Rpb24oc291bmQsIHR5cGUpIHtcbiAgICB0eXBlID0gdHlwZSB8fCAnc3BhdGlhbCc7XG5cbiAgICAvLyBDcmVhdGUgdGhlIG5ldyBwYW5uZXIgbm9kZS5cbiAgICBpZiAodHlwZSA9PT0gJ3NwYXRpYWwnKSB7XG4gICAgICBzb3VuZC5fcGFubmVyID0gSG93bGVyLmN0eC5jcmVhdGVQYW5uZXIoKTtcbiAgICAgIHNvdW5kLl9wYW5uZXIuY29uZUlubmVyQW5nbGUgPSBzb3VuZC5fcGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIuY29uZU91dGVyQW5nbGUgPSBzb3VuZC5fcGFubmVyQXR0ci5jb25lT3V0ZXJBbmdsZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIuY29uZU91dGVyR2FpbiA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW47XG4gICAgICBzb3VuZC5fcGFubmVyLmRpc3RhbmNlTW9kZWwgPSBzb3VuZC5fcGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsO1xuICAgICAgc291bmQuX3Bhbm5lci5tYXhEaXN0YW5jZSA9IHNvdW5kLl9wYW5uZXJBdHRyLm1heERpc3RhbmNlO1xuICAgICAgc291bmQuX3Bhbm5lci5yZWZEaXN0YW5jZSA9IHNvdW5kLl9wYW5uZXJBdHRyLnJlZkRpc3RhbmNlO1xuICAgICAgc291bmQuX3Bhbm5lci5yb2xsb2ZmRmFjdG9yID0gc291bmQuX3Bhbm5lckF0dHIucm9sbG9mZkZhY3RvcjtcbiAgICAgIHNvdW5kLl9wYW5uZXIucGFubmluZ01vZGVsID0gc291bmQuX3Bhbm5lckF0dHIucGFubmluZ01vZGVsO1xuXG4gICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzBdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblkuc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1sxXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMl0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5zZXRQb3NpdGlvbihzb3VuZC5fcG9zWzBdLCBzb3VuZC5fcG9zWzFdLCBzb3VuZC5fcG9zWzJdKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblguc2V0VmFsdWVBdFRpbWUoc291bmQuX29yaWVudGF0aW9uWzBdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblkuc2V0VmFsdWVBdFRpbWUoc291bmQuX29yaWVudGF0aW9uWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblouc2V0VmFsdWVBdFRpbWUoc291bmQuX29yaWVudGF0aW9uWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0T3JpZW50YXRpb24oc291bmQuX29yaWVudGF0aW9uWzBdLCBzb3VuZC5fb3JpZW50YXRpb25bMV0sIHNvdW5kLl9vcmllbnRhdGlvblsyXSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHNvdW5kLl9wYW5uZXIgPSBIb3dsZXIuY3R4LmNyZWF0ZVN0ZXJlb1Bhbm5lcigpO1xuICAgICAgc291bmQuX3Bhbm5lci5wYW4uc2V0VmFsdWVBdFRpbWUoc291bmQuX3N0ZXJlbywgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgfVxuXG4gICAgc291bmQuX3Bhbm5lci5jb25uZWN0KHNvdW5kLl9ub2RlKTtcblxuICAgIC8vIFVwZGF0ZSB0aGUgY29ubmVjdGlvbnMuXG4gICAgaWYgKCFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICBzb3VuZC5fcGFyZW50LnBhdXNlKHNvdW5kLl9pZCwgdHJ1ZSkucGxheShzb3VuZC5faWQsIHRydWUpO1xuICAgIH1cbiAgfTtcbn0pKCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgbG9hZFNhdmUsIHBlcnNpc3RTYXZlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBHYW1lU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9HYW1lU2NlbmUnO1xuaW1wb3J0IHsgVUlDb250cm9sbGVyIH0gZnJvbSAnLi91aSc7XG5pbXBvcnQgdHlwZSB7IEJpb21lSWQsIFRyYWl0SWQgfSBmcm9tICcuL3R5cGVzJztcblxuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgdW5rbm93biBhcyB7XG4gICAgcmVuZGVyTm9kZXM/OiB7IGdldE5vZGU/OiAobmFtZTogc3RyaW5nKSA9PiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVuZGVmaW5lZCB9O1xuICB9KT8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKSBhc1xuICAgIHwgeyBfcmVuZGVyT3B0aW9uczogeyB3cmFwRnJhbWU6IGJvb2xlYW4gfSB9XG4gICAgfCB1bmRlZmluZWQ7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJykgYXNcbiAgICB8IHtcbiAgICAgICAgX2h3UmVwZWF0UGF0Y2hlZD86IGJvb2xlYW47XG4gICAgICAgIHJ1bjogKGN0eDogdW5rbm93biwgZ286IHsgaXNDcm9wcGVkPzogYm9vbGVhbiB9LCBlbDogdW5rbm93bikgPT4gdm9pZDtcbiAgICAgICAgZnJhbWU/OiB7XG4gICAgICAgICAgc291cmNlPzogeyBnbFRleHR1cmU/OiB7IHdyYXBTOiBudW1iZXI7IHdyYXBUOiBudW1iZXIgfSB9O1xuICAgICAgICAgIHUwOiBudW1iZXI7XG4gICAgICAgICAgdjA6IG51bWJlcjtcbiAgICAgICAgICB1MTogbnVtYmVyO1xuICAgICAgICAgIHYxOiBudW1iZXI7XG4gICAgICAgIH07XG4gICAgICAgIHV2TWF0cml4OiB7IHF1YWQ6IG51bWJlcltdIH07XG4gICAgICB9XG4gICAgfCB1bmRlZmluZWQ7XG5cbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQpIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uIChjdHg6IHVua25vd24sIGdvOiB7IGlzQ3JvcHBlZD86IGJvb2xlYW4gfSwgZWw6IHVua25vd24pIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGY/LnUwID09PSAwICYmXG4gICAgICBmPy52MCA9PT0gMSAmJlxuICAgICAgZj8udTEgPT09IDEgJiZcbiAgICAgIGY/LnYxID09PSAwO1xuICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgaWYgKGh3UmVwZWF0KSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBicmllZmx5IGZvciBvZmZsaW5lIEBmb250LWZhY2UgZm9udHMgc28gUGhhc2VyIGNhbnZhcyB0ZXh0IHJlbmRlcnMgY3Jpc3BcbiAgdHJ5IHtcbiAgICBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCA2MDApKSxcbiAgICBdKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gaWdub3JlXG4gIH1cblxuICBjb25zdCBidXMgPSBuZXcgRXZlbnRFbWl0dGVyKCk7XG4gIGNvbnN0IGF1ZGlvID0gbmV3IEF1ZGlvTWFuYWdlcihmYWxzZSk7XG4gIGNvbnN0IHNjZW5lID0gbmV3IEdhbWVTY2VuZShidXMsIGF1ZGlvKTtcblxuICBjb25zdCB1aVJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktcm9vdCcpO1xuICBpZiAodWlSb290KSB7XG4gICAgbmV3IFVJQ29udHJvbGxlcihcbiAgICAgIHVpUm9vdCxcbiAgICAgIGJ1cyxcbiAgICAgIHtcbiAgICAgICAgb25TdGFydExhYjogKCkgPT4gc2NlbmUuc3RhcnRMYWIoKSxcbiAgICAgICAgb25TZWxlY3RCaW9tZTogKGlkOiBCaW9tZUlkKSA9PiBzY2VuZS5zZWxlY3RCaW9tZShpZCksXG4gICAgICAgIG9uVG9nZ2xlVHJhaXQ6IChpZDogVHJhaXRJZCkgPT4ge1xuICAgICAgICAgIHNjZW5lLnRvZ2dsZVRyYWl0KGlkKTtcbiAgICAgICAgfSxcbiAgICAgICAgb25MYXVuY2hFeHBlZGl0aW9uOiAoKSA9PiBzY2VuZS5sYXVuY2hFeHBlZGl0aW9uKCksXG4gICAgICAgIG9uU2hlZFRyYWl0OiAoaWQ6IFRyYWl0SWQpID0+IHtcbiAgICAgICAgICBzY2VuZS5zaGVkVHJhaXQoaWQpO1xuICAgICAgICB9LFxuICAgICAgICBvbkFkdmFuY2VCaW9tZTogKCkgPT4gc2NlbmUuYWR2YW5jZU5leHRCaW9tZSgpLFxuICAgICAgICBvblJldHJ5QmlvbWU6ICgpID0+IHNjZW5lLnN0YXJ0TGFiKCksXG4gICAgICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4ge1xuICAgICAgICAgIGNvbnN0IG11dGVkID0gYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICAgIHNhdmVOb3coKTtcbiAgICAgICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAgYXVkaW9cbiAgICApO1xuICB9XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMTAyYTMzJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiAoZ2FtZTogUGhhc2VyLkdhbWUpID0+IHtcbiAgICAgICAgZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWUpO1xuICAgICAgICBnYW1lLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIH0pO1xuICAgICAgfSxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9O1xuXG4gIG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4gIGNvbnN0IHNhdmVOb3cgPSAoKSA9PiB7XG4gICAgY29uc3Qgc25hcCA9IHNjZW5lLmdldFNuYXBzaG90KCk7XG4gICAgcGVyc2lzdFNhdmUoe1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIGhpZ2hTY29yZTogTWF0aC5tYXgoc25hcC5oaWdoU2NvcmUsIHNuYXAuc2NvcmUpLFxuICAgICAgYmlvbWVzQ2xlYXJlZDogc25hcC5iaW9tZXNDbGVhcmVkLFxuICAgICAgbXV0ZWQ6IGF1ZGlvLmlzTXV0ZWQoKSxcbiAgICB9KTtcbiAgfTtcblxuICBidXMub24oJ3NhdmU6bmVlZGVkJywgc2F2ZU5vdyk7XG5cbiAgcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiB7XG4gICAgY29uc3Qgc25hcCA9IHNjZW5lLmdldFNuYXBzaG90KCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICBoaWdoU2NvcmU6IE1hdGgubWF4KHNuYXAuaGlnaFNjb3JlLCBzbmFwLnNjb3JlKSxcbiAgICAgIGJpb21lc0NsZWFyZWQ6IHNuYXAuYmlvbWVzQ2xlYXJlZCxcbiAgICAgIG11dGVkOiBhdWRpby5pc011dGVkKCksXG4gICAgfTtcbiAgfSk7XG5cbiAgLy8gSHlkcmF0ZSBwZXJzaXN0ZW50IHNhdmUgYXN5bmNocm9ub3VzbHkgd2l0aG91dCBibG9ja2luZyBib290XG4gIGxvYWRTYXZlKClcbiAgICAudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGF1ZGlvLnNldE11dGVkKHNhdmVkLm11dGVkKTtcbiAgICAgIHNjZW5lLnNldFBlcnNpc3RlZFN0YXRlKHNhdmVkLmhpZ2hTY29yZSwgc2F2ZWQuYmlvbWVzQ2xlYXJlZCk7XG4gICAgfSlcbiAgICAuY2F0Y2goKCkgPT4ge30pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgdGVzdGluZyAmIGluc3BlY3Rpb25cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIHNjZW5lLmdldFNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBzY2VuZS5zaW0oc2Vjb25kcyk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNjZW5lLnBhdXNlKCk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzY2VuZS5yZXN1bWUoKTtcbiAgICB9LFxuICAgIHN0YXJ0TGFiKCkge1xuICAgICAgc2NlbmUuc3RhcnRMYWIoKTtcbiAgICB9LFxuICAgIGxhdW5jaEV4cGVkaXRpb24oKSB7XG4gICAgICBzY2VuZS5sYXVuY2hFeHBlZGl0aW9uKCk7XG4gICAgfSxcbiAgICB0b2dnbGVUcmFpdChpZDogVHJhaXRJZCkge1xuICAgICAgc2NlbmUudG9nZ2xlVHJhaXQoaWQpO1xuICAgIH0sXG4gICAgc2hlZFRyYWl0KGlkOiBUcmFpdElkKSB7XG4gICAgICBzY2VuZS5zaGVkVHJhaXQoaWQpO1xuICAgIH0sXG4gICAgc2VsZWN0QmlvbWUoaWQ6IEJpb21lSWQpIHtcbiAgICAgIHNjZW5lLnNlbGVjdEJpb21lKGlkKTtcbiAgICB9LFxuICB9O1xufVxuXG5ib290KCk7XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IHsgSG93bCwgSG93bGVyIH0gZnJvbSAnaG93bGVyJztcblxuZXhwb3J0IHR5cGUgU2Z4TmFtZSA9XG4gIHwgJ2VxdWlwJ1xuICB8ICdzaGVkJ1xuICB8ICdhZGFwdCdcbiAgfCAnYWxlcnQnXG4gIHwgJ3JpcHBsZSdcbiAgfCAncGlja3VwJ1xuICB8ICdjcmFzaCdcbiAgfCAndmljdG9yeSdcbiAgfCAnY2xpY2snO1xuXG5leHBvcnQgY2xhc3MgQXVkaW9NYW5hZ2VyIHtcbiAgcHJpdmF0ZSBiZ206IEhvd2wgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZng6IFBhcnRpYWw8UmVjb3JkPFNmeE5hbWUsIEhvd2w+PiA9IHt9O1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3Rvcihpbml0aWFsTXV0ZWQgPSBmYWxzZSkge1xuICAgIHRoaXMubXV0ZWQgPSBpbml0aWFsTXV0ZWQ7XG4gICAgSG93bGVyLm11dGUoaW5pdGlhbE11dGVkKTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmJnbSkgcmV0dXJuO1xuXG4gICAgdGhpcy5iZ20gPSBuZXcgSG93bCh7XG4gICAgICBzcmM6IFsnYXNzZXRzL2F1ZGlvL2JnbV9sYWIubXAzJ10sXG4gICAgICBsb29wOiB0cnVlLFxuICAgICAgdm9sdW1lOiAwLjM0LFxuICAgICAgcHJlbG9hZDogdHJ1ZSxcbiAgICB9KTtcblxuICAgIGNvbnN0IGZpbGVzOiBSZWNvcmQ8U2Z4TmFtZSwgW3N0cmluZywgbnVtYmVyXT4gPSB7XG4gICAgICBlcXVpcDogWydhc3NldHMvYXVkaW8vc2Z4X2VxdWlwLndhdicsIDAuNTVdLFxuICAgICAgc2hlZDogWydhc3NldHMvYXVkaW8vc2Z4X3NoZWQud2F2JywgMC42XSxcbiAgICAgIGFkYXB0OiBbJ2Fzc2V0cy9hdWRpby9zZnhfYWRhcHQud2F2JywgMC41OF0sXG4gICAgICBhbGVydDogWydhc3NldHMvYXVkaW8vc2Z4X2FsZXJ0LndhdicsIDAuNThdLFxuICAgICAgcmlwcGxlOiBbJ2Fzc2V0cy9hdWRpby9zZnhfcmlwcGxlLndhdicsIDAuNV0sXG4gICAgICBwaWNrdXA6IFsnYXNzZXRzL2F1ZGlvL3NmeF9waWNrdXAud2F2JywgMC41XSxcbiAgICAgIGNyYXNoOiBbJ2Fzc2V0cy9hdWRpby9zZnhfY3Jhc2gud2F2JywgMC42XSxcbiAgICAgIHZpY3Rvcnk6IFsnYXNzZXRzL2F1ZGlvL3NmeF92aWN0b3J5LndhdicsIDAuNjJdLFxuICAgICAgY2xpY2s6IFsnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLCAwLjRdLFxuICAgIH07XG5cbiAgICBmb3IgKGNvbnN0IFtrZXksIFtzcmMsIHZvbHVtZV1dIG9mIE9iamVjdC5lbnRyaWVzKGZpbGVzKSBhcyBbXG4gICAgICBTZnhOYW1lLFxuICAgICAgW3N0cmluZywgbnVtYmVyXVxuICAgIF1bXSkge1xuICAgICAgdGhpcy5zZnhba2V5XSA9IG5ldyBIb3dsKHtcbiAgICAgICAgc3JjOiBbc3JjXSxcbiAgICAgICAgdm9sdW1lLFxuICAgICAgICBwcmVsb2FkOiB0cnVlLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuaW5pdCgpO1xuICAgIGlmICh0aGlzLnVubG9ja2VkKSB7XG4gICAgICBpZiAodGhpcy5iZ20gJiYgIXRoaXMuYmdtLnBsYXlpbmcoKSAmJiAhdGhpcy5tdXRlZCkge1xuICAgICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBjdHggPSBIb3dsZXIuY3R4O1xuICAgICAgaWYgKGN0eCAmJiBjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIGN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5iZ20gJiYgIXRoaXMuYmdtLnBsYXlpbmcoKSkge1xuICAgICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgYXV0b3BsYXkgZXJyb3JzIHVudGlsIG5leHQgZ2VzdHVyZVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5KG5hbWU6IFNmeE5hbWUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCkgcmV0dXJuO1xuICAgIHRoaXMuaW5pdCgpO1xuICAgIGNvbnN0IHNvdW5kID0gdGhpcy5zZnhbbmFtZV07XG4gICAgaWYgKHNvdW5kKSB7XG4gICAgICB0cnkge1xuICAgICAgICBzb3VuZC5wbGF5KCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gaWdub3JlXG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICAgIEhvd2xlci5tdXRlKG11dGVkKTtcbiAgICBpZiAoIW11dGVkICYmIHRoaXMudW5sb2NrZWQgJiYgdGhpcy5iZ20gJiYgIXRoaXMuYmdtLnBsYXlpbmcoKSkge1xuICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5tdXRlZCk7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IEJpb21lSWQsIFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ2Jpb21lX2V2b2x1dGlvbl9sYWJfc2F2ZV92MSc7XG5jb25zdCBtZW1vcnlGYWxsYmFjayA9IG5ldyBNYXA8c3RyaW5nLCB1bmtub3duPigpO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBoaWdoU2NvcmU6IDAsXG4gIGJpb21lc0NsZWFyZWQ6IFtdLFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5mdW5jdGlvbiB2YWxpZEJpb21lcyhyYXc6IHVua25vd24pOiBCaW9tZUlkW10ge1xuICBpZiAoIUFycmF5LmlzQXJyYXkocmF3KSkgcmV0dXJuIFtdO1xuICByZXR1cm4gcmF3LmZpbHRlcihcbiAgICAoYik6IGIgaXMgQmlvbWVJZCA9PiBiID09PSAnZGVzZXJ0JyB8fCBiID09PSAndHVuZHJhJyB8fCBiID09PSAnb2NlYW4nXG4gICk7XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2F2ZSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIHRyeSB7XG4gICAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICAgIGlmIChzdG9yYWdlKSB7XG4gICAgICBjb25zdCByYXcgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBzdG9yYWdlLmdldDxQYXJ0aWFsPFNhdmVEYXRhPiB8IG51bGw+KFNUT1JBR0VfS0VZLCBudWxsKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNjAwKSksXG4gICAgICBdKTtcbiAgICAgIGlmIChyYXcgJiYgdHlwZW9mIHJhdyA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICAuLi5ERUZBVUxUX1NBVkUsXG4gICAgICAgICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3LmhpZ2hTY29yZSlcbiAgICAgICAgICAgID8gTWF0aC5tYXgoMCwgTnVtYmVyKHJhdy5oaWdoU2NvcmUpKVxuICAgICAgICAgICAgOiAwLFxuICAgICAgICAgIGJpb21lc0NsZWFyZWQ6IHZhbGlkQmlvbWVzKHJhdy5iaW9tZXNDbGVhcmVkKSxcbiAgICAgICAgICBtdXRlZDogQm9vbGVhbihyYXcubXV0ZWQpLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFLCBiaW9tZXNDbGVhcmVkOiBbXSB9O1xuICAgIH1cblxuICAgIHRyeSB7XG4gICAgICBjb25zdCBpdGVtID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKFNUT1JBR0VfS0VZKTtcbiAgICAgIGlmIChpdGVtKSB7XG4gICAgICAgIGNvbnN0IHBhcnNlZCA9IEpTT04ucGFyc2UoaXRlbSkgYXMgUGFydGlhbDxTYXZlRGF0YT47XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgLi4uREVGQVVMVF9TQVZFLFxuICAgICAgICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKHBhcnNlZC5oaWdoU2NvcmUpXG4gICAgICAgICAgICA/IE1hdGgubWF4KDAsIE51bWJlcihwYXJzZWQuaGlnaFNjb3JlKSlcbiAgICAgICAgICAgIDogMCxcbiAgICAgICAgICBiaW9tZXNDbGVhcmVkOiB2YWxpZEJpb21lcyhwYXJzZWQuYmlvbWVzQ2xlYXJlZCksXG4gICAgICAgICAgbXV0ZWQ6IEJvb2xlYW4ocGFyc2VkLm11dGVkKSxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIGNvbnN0IG1lbSA9IG1lbW9yeUZhbGxiYWNrLmdldChTVE9SQUdFX0tFWSkgYXMgUGFydGlhbDxTYXZlRGF0YT4gfCB1bmRlZmluZWQ7XG4gICAgICBpZiAobWVtKSB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgLi4uREVGQVVMVF9TQVZFLFxuICAgICAgICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKG1lbS5oaWdoU2NvcmUpID8gTnVtYmVyKG1lbS5oaWdoU2NvcmUpIDogMCxcbiAgICAgICAgICBiaW9tZXNDbGVhcmVkOiB2YWxpZEJpb21lcyhtZW0uYmlvbWVzQ2xlYXJlZCksXG4gICAgICAgICAgbXV0ZWQ6IEJvb2xlYW4obWVtLm11dGVkKSxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIGlnbm9yZVxuICB9XG4gIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSwgYmlvbWVzQ2xlYXJlZDogW10gfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHBlcnNpc3RTYXZlKGRhdGE6IFNhdmVEYXRhKTogdm9pZCB7XG4gIGNvbnN0IHBheWxvYWQ6IFNhdmVEYXRhID0ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgaGlnaFNjb3JlOiBNYXRoLm1heCgwLCBNYXRoLnJvdW5kKGRhdGEuaGlnaFNjb3JlKSksXG4gICAgYmlvbWVzQ2xlYXJlZDogWy4uLm5ldyBTZXQoZGF0YS5iaW9tZXNDbGVhcmVkKV0sXG4gICAgbXV0ZWQ6IEJvb2xlYW4oZGF0YS5tdXRlZCksXG4gIH07XG5cbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHN0b3JhZ2Uuc2V0KFNUT1JBR0VfS0VZLCBwYXlsb2FkKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgcmV0dXJuO1xuICB9XG5cbiAgbWVtb3J5RmFsbGJhY2suc2V0KFNUT1JBR0VfS0VZLCBwYXlsb2FkKTtcbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oU1RPUkFHRV9LRVksIEpTT04uc3RyaW5naWZ5KHBheWxvYWQpKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gc2FuZGJveGVkIGlmcmFtZSBmYWxsYmFja1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKGdldFNuYXBzaG90OiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShcbiAgICAgICgpID0+ICh7IFtTVE9SQUdFX0tFWV06IGdldFNuYXBzaG90KCkgfSksXG4gICAgICB7IGludGVydmFsTXM6IDEyMDAwIH1cbiAgICApO1xuICB9XG4gIHJldHVybiAoKSA9PiB7fTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHtcbiAgQklPTUVTLFxuICBCSU9NRV9PUkRFUixcbiAgTUVUQUJPTElDX0JVREdFVF9NQVgsXG4gIFNIRURfRU5FUkdZX1JFQ09WRVJZLFxuICBUUkFJVFMsXG4gIFRSQUlUX01BUCxcbn0gZnJvbSAnLi4vZGF0YSc7XG5pbXBvcnQgdHlwZSB7XG4gIEJpb21lSWQsXG4gIEV4cGVkaXRpb25WaXRhbHMsXG4gIEdhbWVQaGFzZSxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIFJlc3VsdFBheWxvYWQsXG4gIFRyYWl0SWQsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB0eXBlIHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuXG5pbnRlcmZhY2UgUGlja3VwSXRlbSB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBraW5kOiAnZW5lcmd5JyB8ICd3YXRlcic7XG4gIGJhc2VZOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG4gIGNvbGxlY3RlZDogYm9vbGVhbjtcbn1cblxuaW50ZXJmYWNlIENvbmZldHRpUGllY2Uge1xuICBnZng6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHJvdFNwZWVkOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgV2VhdGhlclBhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFJpcHBsZVdhdmUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIG1heFJhZGl1czogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHVibGljIHJlYWRvbmx5IGJ1czogRXZlbnRFbWl0dGVyO1xuICBwcml2YXRlIHJlYWRvbmx5IGF1ZGlvOiBBdWRpb01hbmFnZXI7XG5cbiAgLy8gR2FtZSBzdGF0ZVxuICBwcml2YXRlIHBoYXNlOiBHYW1lUGhhc2UgPSAndGl0bGUnO1xuICBwcml2YXRlIGJpb21lSWQ6IEJpb21lSWQgPSAnZGVzZXJ0JztcbiAgcHJpdmF0ZSBlcXVpcHBlZFRyYWl0czogU2V0PFRyYWl0SWQ+ID0gbmV3IFNldChbJ2VhcnMnLCAnYnVycm93J10pO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBoaWdoU2NvcmUgPSAwO1xuICBwcml2YXRlIGJpb21lc0NsZWFyZWQ6IFNldDxCaW9tZUlkPiA9IG5ldyBTZXQoKTtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcblxuICAvLyBFeHBlZGl0aW9uIHN0YXRlXG4gIHByaXZhdGUgZGlzdGFuY2UgPSAwO1xuICBwcml2YXRlIGRpc3J1cHRpb25UcmlnZ2VyZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBhZGFwdFB1bHNlQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIHNwYXduVGltZXIgPSAwO1xuICBwcml2YXRlIHJ1blRpbWUgPSAwO1xuICBwcml2YXRlIHNoZWRDb3VudFRoaXNSdW4gPSAwO1xuICBwcml2YXRlIGFkYXB0U3VjY2Vzc0NvdW50ID0gMDtcbiAgcHJpdmF0ZSBsYXN0SHVkRW1pdCA9IDA7XG4gIHByaXZhdGUgdml0YWxzOiBFeHBlZGl0aW9uVml0YWxzID0ge1xuICAgIHRlbXBlcmF0dXJlOiAwLFxuICAgIGh5ZHJhdGlvbjogMTAwLFxuICAgIGVuZXJneTogMTAwLFxuICAgIHByb2dyZXNzOiAwLFxuICAgIGlzU2xvd2VkOiBmYWxzZSxcbiAgICBkaXNydXB0aW9uQWN0aXZlOiBmYWxzZSxcbiAgICBkaXNydXB0aW9uUmVtYWluaW5nOiAwLFxuICAgIGJ1cnJvd2luZzogZmFsc2UsXG4gIH07XG5cbiAgLy8gRGlzcGxheSBvYmplY3RzXG4gIHByaXZhdGUgYmlvZG9tZUJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJpb21lVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIG5leHRCaW9tZVRpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBkYXJrbmVzc092ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgd2VhdGhlckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSByaXBwbGVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZ2xvd1JpbmchOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBwcml2YXRlIGx1cmVIYWxvITogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgcHJpdmF0ZSBidXJyb3dNb3VuZCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIGNyZWF0dXJlQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBjcmVhdHVyZUJhc2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdHJhaXRTcHJpdGVzOiBQYXJ0aWFsPFJlY29yZDxUcmFpdElkLCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U+PiA9IHt9O1xuICBwcml2YXRlIHBpY2t1cHM6IFBpY2t1cEl0ZW1bXSA9IFtdO1xuICBwcml2YXRlIGNvbmZldHRpOiBDb25mZXR0aVBpZWNlW10gPSBbXTtcbiAgcHJpdmF0ZSB3ZWF0aGVyUGFydGljbGVzOiBXZWF0aGVyUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHJpcHBsZXM6IFJpcHBsZVdhdmVbXSA9IFtdO1xuXG4gIC8vIE1vdmVtZW50IC8gc3RlZXJpbmdcbiAgcHJpdmF0ZSBsYW5lWSA9IDA7XG4gIHByaXZhdGUgdGFyZ2V0TGFuZVkgPSAwO1xuICBwcml2YXRlIG1pbkxhbmVZID0gMjAwO1xuICBwcml2YXRlIG1heExhbmVZID0gNTAwO1xuICBwcml2YXRlIGNyZWF0dXJlWCA9IDI0MDtcbiAgcHJpdmF0ZSBiYXNlQ3JlYXR1cmVTY2FsZSA9IDAuNDI7XG4gIHByaXZhdGUgZ2FpdFBoYXNlID0gMDtcbiAgcHJpdmF0ZSBtYW51YWxCdXJyb3dUaW1lciA9IDA7XG4gIHByaXZhdGUgaXNQb2ludGVyRG93biA9IGZhbHNlO1xuICBwcml2YXRlIGN1cnNvcnM/OiBQaGFzZXIuVHlwZXMuSW5wdXQuS2V5Ym9hcmQuQ3Vyc29yS2V5cztcbiAgcHJpdmF0ZSBrZXlXPzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlTPzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlTcGFjZT86IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG5cbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKGJ1czogRXZlbnRFbWl0dGVyLCBhdWRpbzogQXVkaW9NYW5hZ2VyKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdHYW1lU2NlbmUnIH0pO1xuICAgIHRoaXMuYnVzID0gYnVzO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgfVxuXG4gIHB1YmxpYyBzZXRQZXJzaXN0ZWRTdGF0ZShoaWdoU2NvcmU6IG51bWJlciwgY2xlYXJlZDogQmlvbWVJZFtdKTogdm9pZCB7XG4gICAgdGhpcy5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgaGlnaFNjb3JlKTtcbiAgICBmb3IgKGNvbnN0IGIgb2YgY2xlYXJlZCkgdGhpcy5iaW9tZXNDbGVhcmVkLmFkZChiKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiZ19iaW9kb21lJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9iZ19iaW9kb21lLnBuZycpO1xuICAgIGZvciAoY29uc3QgYmlvbWUgb2YgT2JqZWN0LnZhbHVlcyhCSU9NRVMpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoYmlvbWUuYmdLZXksIGJpb21lLmJnUGF0aCk7XG4gICAgfVxuICAgIHRoaXMubG9hZC5pbWFnZSgnY3JlYXR1cmVfYmFzZScsICdhc3NldHMvc3ByaXRlcy9jcmVhdHVyZV9iYXNlLnBuZycpO1xuICAgIGZvciAoY29uc3QgdHJhaXQgb2YgVFJBSVRTKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UodHJhaXQuc3ByaXRlS2V5LCB0cmFpdC5zcHJpdGVQYXRoKTtcbiAgICB9XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwaWNrdXBfZW5lcmd5JywgJ2Fzc2V0cy9zcHJpdGVzL3BpY2t1cF9lbmVyZ3kucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwaWNrdXBfd2F0ZXInLCAnYXNzZXRzL3Nwcml0ZXMvcGlja3VwX3dhdGVyLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMucGlja3VwcyA9IFtdO1xuICAgIHRoaXMuY29uZmV0dGkgPSBbXTtcbiAgICB0aGlzLndlYXRoZXJQYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLnJpcHBsZXMgPSBbXTtcblxuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIC8vIEJpby1kb21lIGJhY2tncm91bmQgKHRpdGxlICYgbGFiKVxuICAgIHRoaXMuYmlvZG9tZUJnID0gdGhpcy5hZGQuaW1hZ2UodyAvIDIsIGggLyAyLCAnYmdfYmlvZG9tZScpLnNldERlcHRoKDApO1xuXG4gICAgLy8gQmlvbWUgc2Nyb2xsaW5nIFRpbGVTcHJpdGUgKHNob3duIGluIGxhYiBwcmV2aWV3IHdpbmRvdyAmIGZ1bGwgc2NyZWVuIGluIGV4cGVkaXRpb24pXG4gICAgdGhpcy5iaW9tZVRpbGUgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUodyAvIDIsIGggLyAyLCB3LCBoLCBCSU9NRVNbdGhpcy5iaW9tZUlkXS5iZ0tleSlcbiAgICAgIC5zZXREZXB0aCgxKVxuICAgICAgLnNldEFscGhhKDApO1xuXG4gICAgdGhpcy5uZXh0QmlvbWVUaWxlID0gdGhpcy5hZGRcbiAgICAgIC50aWxlU3ByaXRlKHcgLyAyLCBoIC8gMiwgdywgaCwgQklPTUVTW3RoaXMuYmlvbWVJZF0uYmdLZXkpXG4gICAgICAuc2V0RGVwdGgoMilcbiAgICAgIC5zZXRBbHBoYSgwKTtcblxuICAgIC8vIEdsb3cgcmluZyBiZWhpbmQgY3JlYXR1cmUgZm9yIGFkYXB0YXRpb24gcHVsc2VzXG4gICAgdGhpcy5nbG93UmluZyA9IHRoaXMuYWRkXG4gICAgICAuY2lyY2xlKDAsIDAsIDEyMCwgMHhmZWYwOGEsIDApXG4gICAgICAuc2V0RGVwdGgoOClcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKTtcblxuICAgIC8vIENyZWF0dXJlIHJpZyBjb250YWluZXJcbiAgICB0aGlzLmNyZWF0dXJlQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKHcgKiAwLjUsIGggKiAwLjYyKS5zZXREZXB0aCgxMCk7XG5cbiAgICAvLyBCaW9sdW1pbmVzY2VudCBsdXJlIGR5bmFtaWMgaGFsb1xuICAgIHRoaXMubHVyZUhhbG8gPSB0aGlzLmFkZFxuICAgICAgLmNpcmNsZSgxOTYsIC0yNCwgMTE1LCAweDIyZDNlZSwgMC4yOClcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuY3JlYXR1cmVDb250YWluZXIuYWRkKHRoaXMubHVyZUhhbG8pO1xuXG4gICAgdGhpcy5jcmVhdHVyZUJhc2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnY3JlYXR1cmVfYmFzZScpLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5jcmVhdHVyZUNvbnRhaW5lci5hZGQodGhpcy5jcmVhdHVyZUJhc2UpO1xuXG4gICAgLy8gQ3JlYXRlIGFsbCA2IHZpc3VhbCB0cmFpdCBhdHRhY2htZW50IHNwcml0ZXMgb24gdGhlIGNyZWF0dXJlXG4gICAgdGhpcy50cmFpdFNwcml0ZXMgPSB7fTtcbiAgICBjb25zdCBzb3J0ZWRUcmFpdHMgPSBbLi4uVFJBSVRTXS5zb3J0KChhLCBiKSA9PiBhLmF0dGFjaERlcHRoIC0gYi5hdHRhY2hEZXB0aCk7XG4gICAgZm9yIChjb25zdCB0cmFpdCBvZiBzb3J0ZWRUcmFpdHMpIHtcbiAgICAgIGNvbnN0IGltZyA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSh0cmFpdC5hdHRhY2hYLCB0cmFpdC5hdHRhY2hZLCB0cmFpdC5zcHJpdGVLZXkpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXRTY2FsZSh0cmFpdC5hdHRhY2hTY2FsZSlcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy50cmFpdFNwcml0ZXNbdHJhaXQuaWRdID0gaW1nO1xuICAgICAgdGhpcy5jcmVhdHVyZUNvbnRhaW5lci5hZGQoaW1nKTtcbiAgICB9XG5cbiAgICAvLyBFbnN1cmUgcHJvcGVyIGxheWVyaW5nOiBmaW5zICYgZnVyIGJlaGluZC9hcm91bmQsIGJhc2UgY3JlYXR1cmUsIHRoZW4gYmx1YmJlci9lYXJzL2x1cmUvYnVycm93XG4gICAgdGhpcy5yZW9yZGVyQ3JlYXR1cmVMYXllcnMoKTtcblxuICAgIC8vIFNhbmQgYnVycm93IG1vdW5kIG92ZXJsYXkgZm9yIERlc2VydCBOb2N0dXJuYWwgQnVycm93aW5nXG4gICAgdGhpcy5idXJyb3dNb3VuZCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTIpLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gRGVlcC1vY2VhbiBkYXJrbmVzcyAmIGRpc3J1cHRpb24gdmlnbmV0dGUgb3ZlcmxheVxuICAgIHRoaXMuZGFya25lc3NPdmVybGF5ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNSk7XG5cbiAgICAvLyBXZWF0aGVyIHBhcnRpY2xlcyBsYXllclxuICAgIHRoaXMud2VhdGhlckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTYpO1xuXG4gICAgLy8gQmlvbWUgcmlwcGxlIHRyYW5zaXRpb24gZ3JhcGhpY3MgbGF5ZXJcbiAgICB0aGlzLnJpcHBsZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTgpO1xuXG4gICAgLy8gSW5wdXQgc2V0dXBcbiAgICBpZiAodGhpcy5pbnB1dC5rZXlib2FyZCkge1xuICAgICAgdGhpcy5jdXJzb3JzID0gdGhpcy5pbnB1dC5rZXlib2FyZC5jcmVhdGVDdXJzb3JLZXlzKCk7XG4gICAgICB0aGlzLmtleVcgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVyk7XG4gICAgICB0aGlzLmtleVMgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUyk7XG4gICAgICB0aGlzLmtleVNwYWNlID0gdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNQQUNFKTtcbiAgICB9XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdleHBlZGl0aW9uJykge1xuICAgICAgICB0aGlzLmlzUG9pbnRlckRvd24gPSB0cnVlO1xuICAgICAgICB0aGlzLnRhcmdldExhbmVZID0gUGhhc2VyLk1hdGguQ2xhbXAocG9pbnRlci55LCB0aGlzLm1pbkxhbmVZLCB0aGlzLm1heExhbmVZKTtcbiAgICAgICAgLy8gRG91YmxlLWNoZWNrIHRhcCBuZWFyIGNyZWF0dXJlIHRyaWdnZXJzIG1hbnVhbCBidXJyb3cgaWYgZXF1aXBwZWRcbiAgICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oXG4gICAgICAgICAgcG9pbnRlci54LFxuICAgICAgICAgIHBvaW50ZXIueSxcbiAgICAgICAgICB0aGlzLmNyZWF0dXJlQ29udGFpbmVyLngsXG4gICAgICAgICAgdGhpcy5jcmVhdHVyZUNvbnRhaW5lci55XG4gICAgICAgICk7XG4gICAgICAgIGlmIChkaXN0IDwgNzUgJiYgdGhpcy5lcXVpcHBlZFRyYWl0cy5oYXMoJ2J1cnJvdycpICYmIHRoaXMuYmlvbWVJZCA9PT0gJ2Rlc2VydCcpIHtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJNYW51YWxCdXJyb3coKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnZXhwZWRpdGlvbicgJiYgKHRoaXMuaXNQb2ludGVyRG93biB8fCBwb2ludGVyLmlzRG93bikpIHtcbiAgICAgICAgdGhpcy50YXJnZXRMYW5lWSA9IFBoYXNlci5NYXRoLkNsYW1wKHBvaW50ZXIueSwgdGhpcy5taW5MYW5lWSwgdGhpcy5tYXhMYW5lWSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICB0aGlzLmlzUG9pbnRlckRvd24gPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIC8vIFJlc2l6ZSBsaXN0ZW5lciB3aXRoIGNsZWFuIHRlYXJkb3duXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5zeW5jVHJhaXRWaXN1YWxzKCk7XG4gICAgdGhpcy5sYXlvdXQodywgaCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB0aGlzLmJ1cy5lbWl0KCdzY2VuZTpyZWFkeScpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW9yZGVyQ3JlYXR1cmVMYXllcnMoKTogdm9pZCB7XG4gICAgY29uc3Qgb3JkZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0W10gPSBbXTtcbiAgICBpZiAodGhpcy50cmFpdFNwcml0ZXMuZmlucykgb3JkZXIucHVzaCh0aGlzLnRyYWl0U3ByaXRlcy5maW5zKTtcbiAgICBvcmRlci5wdXNoKHRoaXMuY3JlYXR1cmVCYXNlKTtcbiAgICBpZiAodGhpcy50cmFpdFNwcml0ZXMuZnVyKSBvcmRlci5wdXNoKHRoaXMudHJhaXRTcHJpdGVzLmZ1cik7XG4gICAgaWYgKHRoaXMudHJhaXRTcHJpdGVzLmJsdWJiZXIpIG9yZGVyLnB1c2godGhpcy50cmFpdFNwcml0ZXMuYmx1YmJlcik7XG4gICAgaWYgKHRoaXMudHJhaXRTcHJpdGVzLmVhcnMpIG9yZGVyLnB1c2godGhpcy50cmFpdFNwcml0ZXMuZWFycyk7XG4gICAgaWYgKHRoaXMubHVyZUhhbG8pIG9yZGVyLnB1c2godGhpcy5sdXJlSGFsbyk7XG4gICAgaWYgKHRoaXMudHJhaXRTcHJpdGVzLmx1cmUpIG9yZGVyLnB1c2godGhpcy50cmFpdFNwcml0ZXMubHVyZSk7XG4gICAgaWYgKHRoaXMudHJhaXRTcHJpdGVzLmJ1cnJvdykgb3JkZXIucHVzaCh0aGlzLnRyYWl0U3ByaXRlcy5idXJyb3cpO1xuXG4gICAgdGhpcy5jcmVhdHVyZUNvbnRhaW5lci5yZW1vdmVBbGwoZmFsc2UpO1xuICAgIGZvciAoY29uc3Qgb2JqIG9mIG9yZGVyKSB7XG4gICAgICB0aGlzLmNyZWF0dXJlQ29udGFpbmVyLmFkZChvYmopO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc2FmZVcgPSBNYXRoLm1heCgzMjAsIHcpO1xuICAgIGNvbnN0IHNhZmVIID0gTWF0aC5tYXgoMjQwLCBoKTtcblxuICAgIC8vIENvdmVyLXNjYWxlIGJpby1kb21lIGJhY2tncm91bmRcbiAgICBpZiAodGhpcy5iaW9kb21lQmcpIHtcbiAgICAgIGNvbnN0IHRleCA9IHRoaXMudGV4dHVyZXMuZ2V0KCdiZ19iaW9kb21lJykuZ2V0U291cmNlSW1hZ2UoKTtcbiAgICAgIGNvbnN0IGNvdmVyU2NhbGUgPSBNYXRoLm1heChzYWZlVyAvIHRleC53aWR0aCwgc2FmZUggLyB0ZXguaGVpZ2h0KTtcbiAgICAgIHRoaXMuYmlvZG9tZUJnLnNldFBvc2l0aW9uKHNhZmVXIC8gMiwgc2FmZUggLyAyKS5zZXRTY2FsZShjb3ZlclNjYWxlKTtcbiAgICB9XG5cbiAgICAvLyBDb3Zlci1zY2FsZSBzY3JvbGxpbmcgYmlvbWUgVGlsZVNwcml0ZXNcbiAgICBjb25zdCBzY2FsZVRpbGUgPSAodGlsZTogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGUsIGtleTogc3RyaW5nKSA9PiB7XG4gICAgICBjb25zdCB0ZXggPSB0aGlzLnRleHR1cmVzLmdldChrZXkpLmdldFNvdXJjZUltYWdlKCk7XG4gICAgICBjb25zdCBzID0gc2FmZUggLyB0ZXguaGVpZ2h0O1xuICAgICAgdGlsZVxuICAgICAgICAuc2V0UG9zaXRpb24oc2FmZVcgLyAyLCBzYWZlSCAvIDIpXG4gICAgICAgIC5zZXRTaXplKHNhZmVXLCBzYWZlSClcbiAgICAgICAgLnNldFRpbGVTY2FsZShzLCBzKTtcbiAgICB9O1xuXG4gICAgaWYgKHRoaXMuYmlvbWVUaWxlKSB7XG4gICAgICBzY2FsZVRpbGUodGhpcy5iaW9tZVRpbGUsIEJJT01FU1t0aGlzLmJpb21lSWRdLmJnS2V5KTtcbiAgICB9XG4gICAgaWYgKHRoaXMubmV4dEJpb21lVGlsZSkge1xuICAgICAgc2NhbGVUaWxlKHRoaXMubmV4dEJpb21lVGlsZSwgdGhpcy5uZXh0QmlvbWVUaWxlLnRleHR1cmUua2V5KTtcbiAgICB9XG5cbiAgICAvLyBSZXNwb25zaXZlIGNyZWF0dXJlIHNpemluZyBhbmQgbGFuZSBib3VuZHNcbiAgICBjb25zdCBjb21wYWN0ID0gc2FmZUggPCA0ODA7XG4gICAgdGhpcy5iYXNlQ3JlYXR1cmVTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKHNhZmVIIC8gMTY1MCwgMC4yNCwgMC40Nik7XG4gICAgdGhpcy5taW5MYW5lWSA9IHNhZmVIICogKGNvbXBhY3QgPyAwLjI2IDogMC4yOCk7XG4gICAgdGhpcy5tYXhMYW5lWSA9IHNhZmVIICogKGNvbXBhY3QgPyAwLjcyIDogMC43Nik7XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5jcmVhdHVyZVggPSBzYWZlVyAqIDAuNTtcbiAgICAgIHRoaXMubGFuZVkgPSBzYWZlSCAqIDAuNjM7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnbGFiJykge1xuICAgICAgdGhpcy5jcmVhdHVyZVggPSBzYWZlVyAqIDAuNTtcbiAgICAgIHRoaXMubGFuZVkgPSBzYWZlSCAqIChjb21wYWN0ID8gMC4zNiA6IDAuNDEpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNyZWF0dXJlWCA9IHNhZmVXICogMC4yNDtcbiAgICAgIGlmICh0aGlzLmxhbmVZIDwgdGhpcy5taW5MYW5lWSB8fCB0aGlzLmxhbmVZID4gdGhpcy5tYXhMYW5lWSkge1xuICAgICAgICB0aGlzLmxhbmVZID0gKHRoaXMubWluTGFuZVkgKyB0aGlzLm1heExhbmVZKSAqIDAuNTU7XG4gICAgICB9XG4gICAgICB0aGlzLnRhcmdldExhbmVZID0gUGhhc2VyLk1hdGguQ2xhbXAoXG4gICAgICAgIHRoaXMudGFyZ2V0TGFuZVkgfHwgdGhpcy5sYW5lWSxcbiAgICAgICAgdGhpcy5taW5MYW5lWSxcbiAgICAgICAgdGhpcy5tYXhMYW5lWVxuICAgICAgKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5jcmVhdHVyZUNvbnRhaW5lcikge1xuICAgICAgdGhpcy5jcmVhdHVyZUNvbnRhaW5lci5zZXRQb3NpdGlvbih0aGlzLmNyZWF0dXJlWCwgdGhpcy5sYW5lWSk7XG4gICAgICB0aGlzLmNyZWF0dXJlQ29udGFpbmVyLnNldFNjYWxlKHRoaXMuYmFzZUNyZWF0dXJlU2NhbGUpO1xuICAgIH1cbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0gUHVibGljIENvbnRyb2xzIChjYWxsZWQgYnkgVUkgJiB3aW5kb3cuZ2FtZSkgLS0tLS0tLS0tLVxuXG4gIHB1YmxpYyBzdGFydExhYigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgIHRoaXMucGhhc2UgPSAnbGFiJztcbiAgICB0aGlzLmNsZWFyUGlja3VwcygpO1xuICAgIHRoaXMud2VhdGhlclBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMudml0YWxzLmRpc3J1cHRpb25BY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnZpdGFscy5idXJyb3dpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmJ1cnJvd01vdW5kLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuY3JlYXR1cmVDb250YWluZXIuc2V0QW5nbGUoMCk7XG4gICAgdGhpcy5jcmVhdHVyZUJhc2UuY2xlYXJUaW50KCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG5cbiAgICAvLyBTaG93IHN1YnRsZSBwcmV2aWV3IG9mIHRhcmdldCBiaW9tZSBiZWhpbmQgYmlvLWRvbWUgb3IgdHJhbnNpdGlvbiBjbGVhbmx5XG4gICAgdGhpcy5iaW9tZVRpbGUuc2V0VGV4dHVyZShCSU9NRVNbdGhpcy5iaW9tZUlkXS5iZ0tleSk7XG4gICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKFt0aGlzLmJpb21lVGlsZSwgdGhpcy5iaW9kb21lQmddKTtcbiAgICB0aGlzLmJpb2RvbWVCZy5zZXRBbHBoYSgxKTtcbiAgICB0aGlzLmJpb21lVGlsZS5zZXRBbHBoYSgwLjI0KTtcblxuICAgIHRoaXMudHJpZ2dlckJpb21lUmlwcGxlKEJJT01FU1t0aGlzLmJpb21lSWRdLnJpcHBsZUNvbG9yKTtcbiAgICB0aGlzLmxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RCaW9tZShpZDogQmlvbWVJZCk6IHZvaWQge1xuICAgIGlmICghQklPTUVTW2lkXSkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBpZiAodGhpcy5iaW9tZUlkID09PSBpZCAmJiB0aGlzLnBoYXNlID09PSAnbGFiJykgcmV0dXJuO1xuXG4gICAgdGhpcy5iaW9tZUlkID0gaWQ7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdyaXBwbGUnKTtcbiAgICB0aGlzLmJpb21lVGlsZS5zZXRUZXh0dXJlKEJJT01FU1tpZF0uYmdLZXkpO1xuICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnRyaWdnZXJCaW9tZVJpcHBsZShCSU9NRVNbaWRdLnJpcHBsZUNvbG9yKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIGdldEJ1ZGdldFVzZWQoKTogbnVtYmVyIHtcbiAgICBsZXQgdG90YWwgPSAwO1xuICAgIGZvciAoY29uc3QgaWQgb2YgdGhpcy5lcXVpcHBlZFRyYWl0cykge1xuICAgICAgdG90YWwgKz0gVFJBSVRfTUFQW2lkXS5jb3N0O1xuICAgIH1cbiAgICByZXR1cm4gdG90YWw7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlVHJhaXQoaWQ6IFRyYWl0SWQpOiBib29sZWFuIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdsYWInKSByZXR1cm4gZmFsc2U7XG5cbiAgICBpZiAodGhpcy5lcXVpcHBlZFRyYWl0cy5oYXMoaWQpKSB7XG4gICAgICB0aGlzLmVxdWlwcGVkVHJhaXRzLmRlbGV0ZShpZCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NoZWQnKTtcbiAgICAgIHRoaXMuc3luY1RyYWl0VmlzdWFscygpO1xuICAgICAgdGhpcy5wb3BDcmVhdHVyZSgwLjk0KTtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICBjb25zdCB0cmFpdCA9IFRSQUlUX01BUFtpZF07XG4gICAgaWYgKHRoaXMuZ2V0QnVkZ2V0VXNlZCgpICsgdHJhaXQuY29zdCA+IE1FVEFCT0xJQ19CVURHRVRfTUFYKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2FsZXJ0Jyk7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCd1aTpidWRnZXRfd2FybmluZycsIGBOZWVkICR7dHJhaXQuY29zdH1cdTI2QTEhIFNoZWQgYW5vdGhlciB0cmFpdCBmaXJzdC5gKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICB0aGlzLmVxdWlwcGVkVHJhaXRzLmFkZChpZCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdlcXVpcCcpO1xuICAgIHRoaXMuc3luY1RyYWl0VmlzdWFscygpO1xuICAgIHRoaXMucG9wQ3JlYXR1cmUoMS4xKTtcblxuICAgIC8vIE1pbmkgc3BhcmtsZSBpZiBpdCdzIGEgc3Ryb25nIG1hdGNoIGZvciB0aGUgc2VsZWN0ZWQgYmlvbWUhXG4gICAgaWYgKHRyYWl0LmJlc3RCaW9tZSA9PT0gdGhpcy5iaW9tZUlkKSB7XG4gICAgICB0aGlzLnRyaWdnZXJBZGFwdGF0aW9uUHVsc2UoYCR7dHJhaXQuc2hvcnROYW1lLnRvVXBwZXJDYXNlKCl9IFJFQURZIWAsIDB4MzRkMzk5LCBmYWxzZSk7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBsYXVuY2hFeHBlZGl0aW9uKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBjb25zdCBiaW9tZSA9IEJJT01FU1t0aGlzLmJpb21lSWRdO1xuICAgIHRoaXMucGhhc2UgPSAnZXhwZWRpdGlvbic7XG4gICAgdGhpcy5kaXN0YW5jZSA9IDA7XG4gICAgdGhpcy5ydW5UaW1lID0gMDtcbiAgICB0aGlzLmRpc3J1cHRpb25UcmlnZ2VyZWQgPSBmYWxzZTtcbiAgICB0aGlzLmFkYXB0UHVsc2VDb29sZG93biA9IDEuNjtcbiAgICB0aGlzLnNwYXduVGltZXIgPSAxLjI7XG4gICAgdGhpcy5zaGVkQ291bnRUaGlzUnVuID0gMDtcbiAgICB0aGlzLmFkYXB0U3VjY2Vzc0NvdW50ID0gMDtcbiAgICB0aGlzLm1hbnVhbEJ1cnJvd1RpbWVyID0gMDtcblxuICAgIHRoaXMudml0YWxzID0ge1xuICAgICAgdGVtcGVyYXR1cmU6IDAsXG4gICAgICBoeWRyYXRpb246IDEwMCxcbiAgICAgIGVuZXJneTogMTAwLFxuICAgICAgcHJvZ3Jlc3M6IDAsXG4gICAgICBpc1Nsb3dlZDogZmFsc2UsXG4gICAgICBkaXNydXB0aW9uQWN0aXZlOiBmYWxzZSxcbiAgICAgIGRpc3J1cHRpb25SZW1haW5pbmc6IDAsXG4gICAgICBidXJyb3dpbmc6IGZhbHNlLFxuICAgIH07XG5cbiAgICB0aGlzLmNsZWFyUGlja3VwcygpO1xuICAgIHRoaXMud2VhdGhlclBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMuY3JlYXR1cmVDb250YWluZXIuc2V0QW5nbGUoMCk7XG4gICAgdGhpcy5jcmVhdHVyZUJhc2UuY2xlYXJUaW50KCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG5cbiAgICAvLyBDcm9zc2ZhZGUgaW50byBiaW9tZSB3aXRoIGRyYW1hdGljIEJpb21lIFJpcHBsZSFcbiAgICB0aGlzLmJpb21lVGlsZS5zZXRUZXh0dXJlKGJpb21lLmJnS2V5KTtcbiAgICB0aGlzLmJpb21lVGlsZS5zZXRBbHBoYSgxKTtcbiAgICB0aGlzLmJpb2RvbWVCZy5zZXRBbHBoYSgwKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3JpcHBsZScpO1xuICAgIHRoaXMudHJpZ2dlckJpb21lUmlwcGxlKGJpb21lLnJpcHBsZUNvbG9yKTtcblxuICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLmxhbmVZID0gKHRoaXMubWluTGFuZVkgKyB0aGlzLm1heExhbmVZKSAqIDAuNTg7XG4gICAgdGhpcy50YXJnZXRMYW5lWSA9IHRoaXMubGFuZVk7XG4gICAgdGhpcy5jcmVhdHVyZUNvbnRhaW5lci5zZXRQb3NpdGlvbih0aGlzLmNyZWF0dXJlWCwgdGhpcy5sYW5lWSk7XG5cbiAgICB0aGlzLnN5bmNUcmFpdFZpc3VhbHMoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHNoZWRUcmFpdChpZDogVHJhaXRJZCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnZXhwZWRpdGlvbicpIHJldHVybiBmYWxzZTtcbiAgICBpZiAoIXRoaXMuZXF1aXBwZWRUcmFpdHMuaGFzKGlkKSkgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3QgdHJhaXQgPSBUUkFJVF9NQVBbaWRdO1xuICAgIHRoaXMuZXF1aXBwZWRUcmFpdHMuZGVsZXRlKGlkKTtcbiAgICB0aGlzLnNoZWRDb3VudFRoaXNSdW4gKz0gMTtcbiAgICB0aGlzLnZpdGFscy5lbmVyZ3kgPSBNYXRoLm1pbigxMDAsIHRoaXMudml0YWxzLmVuZXJneSArIFNIRURfRU5FUkdZX1JFQ09WRVJZKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NoZWQnKTtcblxuICAgIC8vIFZpc3VhbCBmbHlpbmctb2ZmIGJ1cnN0IVxuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMudHJhaXRTcHJpdGVzW2lkXTtcbiAgICBpZiAoc3ByaXRlKSB7XG4gICAgICBjb25zdCB3b3JsZFggPSB0aGlzLmNyZWF0dXJlQ29udGFpbmVyLnggKyB0cmFpdC5hdHRhY2hYICogdGhpcy5iYXNlQ3JlYXR1cmVTY2FsZTtcbiAgICAgIGNvbnN0IHdvcmxkWSA9IHRoaXMuY3JlYXR1cmVDb250YWluZXIueSArIHRyYWl0LmF0dGFjaFkgKiB0aGlzLmJhc2VDcmVhdHVyZVNjYWxlO1xuICAgICAgY29uc3QgZ2hvc3QgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2Uod29ybGRYLCB3b3JsZFksIHRyYWl0LnNwcml0ZUtleSlcbiAgICAgICAgLnNldFNjYWxlKHRyYWl0LmF0dGFjaFNjYWxlICogdGhpcy5iYXNlQ3JlYXR1cmVTY2FsZSlcbiAgICAgICAgLnNldERlcHRoKDE0KTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGdob3N0LFxuICAgICAgICB4OiB3b3JsZFggLSA5MCxcbiAgICAgICAgeTogd29ybGRZIC0gNzAsXG4gICAgICAgIGFuZ2xlOiAtMzUsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBzY2FsZTogZ2hvc3Quc2NhbGUgKiAwLjUsXG4gICAgICAgIGR1cmF0aW9uOiA0MjAsXG4gICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gZ2hvc3QuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgIHRoaXMuY3JlYXR1cmVDb250YWluZXIueCxcbiAgICAgIHRoaXMuY3JlYXR1cmVDb250YWluZXIueSAtIDY4LFxuICAgICAgYFNIRUQgJHt0cmFpdC5zaG9ydE5hbWUudG9VcHBlckNhc2UoKX0hICske1NIRURfRU5FUkdZX1JFQ09WRVJZfVx1MjZBMWAsXG4gICAgICAnI2ZkZTY4YSdcbiAgICApO1xuXG4gICAgdGhpcy5zeW5jVHJhaXRWaXN1YWxzKCk7XG4gICAgdGhpcy5wb3BDcmVhdHVyZSgxLjA4KTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIGFkdmFuY2VOZXh0QmlvbWUoKTogdm9pZCB7XG4gICAgY29uc3QgaWR4ID0gQklPTUVfT1JERVIuaW5kZXhPZih0aGlzLmJpb21lSWQpO1xuICAgIGNvbnN0IG5leHRCaW9tZSA9IEJJT01FX09SREVSWyhpZHggKyAxKSAlIEJJT01FX09SREVSLmxlbmd0aF07XG4gICAgdGhpcy5iaW9tZUlkID0gbmV4dEJpb21lO1xuICAgIHRoaXMuc3RhcnRMYWIoKTtcbiAgfVxuXG4gIHB1YmxpYyBwYXVzZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gIH1cblxuICBwdWJsaWMgcmVzdW1lKCk6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlck1hbnVhbEJ1cnJvdygpOiB2b2lkIHtcbiAgICBpZiAoXG4gICAgICB0aGlzLnBoYXNlID09PSAnZXhwZWRpdGlvbicgJiZcbiAgICAgIHRoaXMuYmlvbWVJZCA9PT0gJ2Rlc2VydCcgJiZcbiAgICAgIHRoaXMuZXF1aXBwZWRUcmFpdHMuaGFzKCdidXJyb3cnKSAmJlxuICAgICAgdGhpcy5tYW51YWxCdXJyb3dUaW1lciA8PSAwXG4gICAgKSB7XG4gICAgICB0aGlzLm1hbnVhbEJ1cnJvd1RpbWVyID0gMi42O1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgICAgdGhpcy5jcmVhdHVyZUNvbnRhaW5lci54LFxuICAgICAgICB0aGlzLmNyZWF0dXJlQ29udGFpbmVyLnkgLSA2MCxcbiAgICAgICAgJ0JVUlJPV0lORyEgQ09PTElORyBET1dOJyxcbiAgICAgICAgJyM2ZWU3YjcnXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0gVmlzdWFsIFJpZyAmIEp1aWNlIC0tLS0tLS0tLS1cblxuICBwcml2YXRlIHN5bmNUcmFpdFZpc3VhbHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCB0cmFpdCBvZiBUUkFJVFMpIHtcbiAgICAgIGNvbnN0IGltZyA9IHRoaXMudHJhaXRTcHJpdGVzW3RyYWl0LmlkXTtcbiAgICAgIGlmICghaW1nKSBjb250aW51ZTtcbiAgICAgIGltZy5zZXRWaXNpYmxlKHRoaXMuZXF1aXBwZWRUcmFpdHMuaGFzKHRyYWl0LmlkKSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMubHVyZUhhbG8pIHtcbiAgICAgIHRoaXMubHVyZUhhbG8uc2V0VmlzaWJsZSh0aGlzLmVxdWlwcGVkVHJhaXRzLmhhcygnbHVyZScpKTtcbiAgICB9XG5cbiAgICAvLyBXaGl0ZSBjYW1vdWZsYWdlIGZ1ciBnaXZlcyBhIGNvb2wgZnJvc3R5IGNvYXQgdGludCBvbiB0aGUgY3JlYXR1cmUgYm9keVxuICAgIGlmICh0aGlzLmNyZWF0dXJlQmFzZSkge1xuICAgICAgaWYgKHRoaXMuZXF1aXBwZWRUcmFpdHMuaGFzKCdmdXInKSkge1xuICAgICAgICB0aGlzLmNyZWF0dXJlQmFzZS5zZXRUaW50KDB4ZThmYmZmKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuY3JlYXR1cmVCYXNlLmNsZWFyVGludCgpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcG9wQ3JlYXR1cmUocGVha1NjYWxlTXVsdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmNyZWF0dXJlQ29udGFpbmVyKSByZXR1cm47XG4gICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKHRoaXMuY3JlYXR1cmVDb250YWluZXIpO1xuICAgIHRoaXMuY3JlYXR1cmVDb250YWluZXIuc2V0U2NhbGUodGhpcy5iYXNlQ3JlYXR1cmVTY2FsZSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuY3JlYXR1cmVDb250YWluZXIsXG4gICAgICBzY2FsZVg6IHRoaXMuYmFzZUNyZWF0dXJlU2NhbGUgKiBwZWFrU2NhbGVNdWx0LFxuICAgICAgc2NhbGVZOiB0aGlzLmJhc2VDcmVhdHVyZVNjYWxlICogKDIgLSBwZWFrU2NhbGVNdWx0KSxcbiAgICAgIGR1cmF0aW9uOiAxMzAsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckJpb21lUmlwcGxlKGNvbG9yOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9IHRoaXMuY3JlYXR1cmVDb250YWluZXIgPyB0aGlzLmNyZWF0dXJlQ29udGFpbmVyLnggOiB0aGlzLnNjYWxlLndpZHRoICogMC41O1xuICAgIGNvbnN0IGN5ID0gdGhpcy5jcmVhdHVyZUNvbnRhaW5lciA/IHRoaXMuY3JlYXR1cmVDb250YWluZXIueSA6IHRoaXMuc2NhbGUuaGVpZ2h0ICogMC41O1xuICAgIGNvbnN0IG1heFIgPSBNYXRoLmh5cG90KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnJpcHBsZXMucHVzaChcbiAgICAgIHsgeDogY3gsIHk6IGN5LCByYWRpdXM6IDE4LCBtYXhSYWRpdXM6IG1heFIsIGNvbG9yLCBhbHBoYTogMC44NSB9LFxuICAgICAgeyB4OiBjeCwgeTogY3ksIHJhZGl1czogMiwgbWF4UmFkaXVzOiBtYXhSICogMC44OCwgY29sb3I6IDB4ZmZmZmZmLCBhbHBoYTogMC42NSB9XG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckFkYXB0YXRpb25QdWxzZShcbiAgICBsYWJlbDogc3RyaW5nLFxuICAgIGdsb3dDb2xvciA9IDB4ZmVmMDhhLFxuICAgIHdpdGhDb25mZXR0aSA9IHRydWVcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdhZGFwdCcpO1xuXG4gICAgLy8gRXhwYW5kaW5nIGJyaWdodCBnbG93IHJpbmdcbiAgICB0aGlzLmdsb3dSaW5nXG4gICAgICAuc2V0UG9zaXRpb24odGhpcy5jcmVhdHVyZUNvbnRhaW5lci54LCB0aGlzLmNyZWF0dXJlQ29udGFpbmVyLnkpXG4gICAgICAuc2V0RmlsbFN0eWxlKGdsb3dDb2xvciwgMC43MilcbiAgICAgIC5zZXRTY2FsZSgwLjM1KVxuICAgICAgLnNldEFscGhhKDAuOTUpO1xuICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLmdsb3dSaW5nKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5nbG93UmluZyxcbiAgICAgIHNjYWxlOiAyLjMsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiA1NjAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgfSk7XG5cbiAgICB0aGlzLnBvcENyZWF0dXJlKDEuMTQpO1xuXG4gICAgaWYgKHdpdGhDb25mZXR0aSkge1xuICAgICAgdGhpcy5zcGF3bkNvbmZldHRpQnVyc3QodGhpcy5jcmVhdHVyZUNvbnRhaW5lci54LCB0aGlzLmNyZWF0dXJlQ29udGFpbmVyLnksIDI2KTtcbiAgICB9XG5cbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgdGhpcy5jcmVhdHVyZUNvbnRhaW5lci54LFxuICAgICAgdGhpcy5jcmVhdHVyZUNvbnRhaW5lci55IC0gNzYsXG4gICAgICBsYWJlbCxcbiAgICAgICcjZmVmMDhhJ1xuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduQ29uZmV0dGlCdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvbG9ycyA9IFsweGZhY2MxNSwgMHgzNGQzOTksIDB4MzhiZGY4LCAweGY0NzJiNiwgMHhmYjkyM2MsIDB4ZmZmZmZmXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMC4yNSwgMC4yNSk7XG4gICAgICBjb25zdCBzcGVlZCA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigxMTAsIDMxMCk7XG4gICAgICBjb25zdCByZWN0ID0gdGhpcy5hZGRcbiAgICAgICAgLnJlY3RhbmdsZShcbiAgICAgICAgICB4LFxuICAgICAgICAgIHksXG4gICAgICAgICAgUGhhc2VyLk1hdGguQmV0d2Vlbig3LCAxMyksXG4gICAgICAgICAgUGhhc2VyLk1hdGguQmV0d2Vlbig1LCAxMCksXG4gICAgICAgICAgY29sb3JzW2kgJSBjb2xvcnMubGVuZ3RoXVxuICAgICAgICApXG4gICAgICAgIC5zZXREZXB0aCgxNylcbiAgICAgICAgLnNldEFuZ2xlKFBoYXNlci5NYXRoLkJldHdlZW4oMCwgMzYwKSk7XG4gICAgICB0aGlzLmNvbmZldHRpLnB1c2goe1xuICAgICAgICBnZng6IHJlY3QsXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkIC0gOTAsXG4gICAgICAgIHJvdFNwZWVkOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTM4MCwgMzgwKSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuNzUsIDEuMjUpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nVGV4dCh4OiBudW1iZXIsIHk6IG51bWJlciwgdGV4dDogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgdGV4dCwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHN0cm9rZTogJyMxMzMxM2EnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTkpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBsYWJlbCxcbiAgICAgIHk6IHkgLSA1NCxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDExMDAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiBsYWJlbC5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICAvLyAtLS0tLS0tLS0tIE1haW4gVXBkYXRlICYgRGV0ZXJtaW5pc3RpYyBTaW11bGF0aW9uIC0tLS0tLS0tLS1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwdWJsaWMgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXAgPSAxIC8gNjA7XG4gICAgbGV0IHJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHNlY29uZHMpO1xuICAgIHdoaWxlIChyZW1haW5pbmcgPiAwLjAwMDEpIHtcbiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oc3RlcCwgcmVtYWluaW5nKTtcbiAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgcmVtYWluaW5nIC09IGR0O1xuICAgIH1cbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5nYWl0UGhhc2UgKz0gZHQ7XG5cbiAgICAvLyBBbmltYXRlIHJpcHBsZXMgJiBjb25mZXR0aSBpbiBldmVyeSBwaGFzZVxuICAgIHRoaXMudXBkYXRlUmlwcGxlcyhkdCk7XG4gICAgdGhpcy51cGRhdGVDb25mZXR0aShkdCk7XG5cbiAgICAvLyBJZGxlIGJyZWF0aGluZyAmIHRyYWl0IHNlY29uZGFyeSBtb3Rpb25cbiAgICBjb25zdCBsdXJlID0gdGhpcy50cmFpdFNwcml0ZXMubHVyZTtcbiAgICBpZiAobHVyZSAmJiBsdXJlLnZpc2libGUpIHtcbiAgICAgIGx1cmUueSA9IFRSQUlUX01BUC5sdXJlLmF0dGFjaFkgKyBNYXRoLnNpbih0aGlzLmdhaXRQaGFzZSAqIDUpICogNjtcbiAgICAgIHRoaXMubHVyZUhhbG8uc2V0QWxwaGEoMC4yMiArIE1hdGguc2luKHRoaXMuZ2FpdFBoYXNlICogNikgKiAwLjEpO1xuICAgIH1cbiAgICBjb25zdCBlYXJzID0gdGhpcy50cmFpdFNwcml0ZXMuZWFycztcbiAgICBpZiAoZWFycyAmJiBlYXJzLnZpc2libGUpIHtcbiAgICAgIGVhcnMuc2V0QW5nbGUoTWF0aC5zaW4odGhpcy5nYWl0UGhhc2UgKiAzLjUpICogNCk7XG4gICAgfVxuICAgIGNvbnN0IGZpbnMgPSB0aGlzLnRyYWl0U3ByaXRlcy5maW5zO1xuICAgIGlmIChmaW5zICYmIGZpbnMudmlzaWJsZSkge1xuICAgICAgZmlucy5zZXRBbmdsZShNYXRoLnNpbih0aGlzLmdhaXRQaGFzZSAqIDYpICogNSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICd0aXRsZScgfHwgdGhpcy5waGFzZSA9PT0gJ2xhYicpIHtcbiAgICAgIGNvbnN0IGJvYiA9IE1hdGguc2luKHRoaXMuZ2FpdFBoYXNlICogMi42KSAqIDY7XG4gICAgICB0aGlzLmNyZWF0dXJlQ29udGFpbmVyLnNldFBvc2l0aW9uKHRoaXMuY3JlYXR1cmVYLCB0aGlzLmxhbmVZICsgYm9iKTtcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnbGFiJykge1xuICAgICAgICB0aGlzLmJpb21lVGlsZS50aWxlUG9zaXRpb25YICs9IGR0ICogMjY7XG4gICAgICB9XG4gICAgICB0aGlzLmRhcmtuZXNzT3ZlcmxheS5jbGVhcigpO1xuICAgICAgdGhpcy53ZWF0aGVyR2Z4LmNsZWFyKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdleHBlZGl0aW9uJykge1xuICAgICAgdGhpcy5kYXJrbmVzc092ZXJsYXkuY2xlYXIoKTtcbiAgICAgIHRoaXMud2VhdGhlckdmeC5jbGVhcigpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIC0tLS0gRVhQRURJVElPTiBQSEFTRSAtLS0tXG4gICAgdGhpcy5ydW5UaW1lICs9IGR0O1xuICAgIGNvbnN0IGJpb21lID0gQklPTUVTW3RoaXMuYmlvbWVJZF07XG4gICAgY29uc3QgaGFzID0gKHQ6IFRyYWl0SWQpID0+IHRoaXMuZXF1aXBwZWRUcmFpdHMuaGFzKHQpO1xuXG4gICAgLy8gU3RlZXJpbmcgY29udHJvbHMgKEtleWJvYXJkICsgR2FtZXBhZCArIFBvaW50ZXIpXG4gICAgbGV0IG1vdmVEaXIgPSAwO1xuICAgIGlmICh0aGlzLmN1cnNvcnM/LnVwLmlzRG93biB8fCB0aGlzLmtleVc/LmlzRG93bikgbW92ZURpciAtPSAxO1xuICAgIGlmICh0aGlzLmN1cnNvcnM/LmRvd24uaXNEb3duIHx8IHRoaXMua2V5Uz8uaXNEb3duKSBtb3ZlRGlyICs9IDE7XG5cbiAgICAvLyBIYXJkd2FyZSBnYW1lcGFkIHN1cHBvcnRcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgICBjb25zdCBwYWQgPSBwYWRzWzBdO1xuICAgIGlmIChwYWQpIHtcbiAgICAgIGNvbnN0IGF5ID0gcGFkLmF4ZXNbMV0gfHwgMDtcbiAgICAgIGlmIChNYXRoLmFicyhheSkgPiAwLjI1KSBtb3ZlRGlyID0gYXk7XG4gICAgICBpZiAocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQpIHRoaXMudHJpZ2dlck1hbnVhbEJ1cnJvdygpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmtleVNwYWNlICYmIFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLmtleVNwYWNlKSkge1xuICAgICAgdGhpcy50cmlnZ2VyTWFudWFsQnVycm93KCk7XG4gICAgfVxuXG4gICAgaWYgKG1vdmVEaXIgIT09IDApIHtcbiAgICAgIHRoaXMudGFyZ2V0TGFuZVkgPSBQaGFzZXIuTWF0aC5DbGFtcChcbiAgICAgICAgdGhpcy50YXJnZXRMYW5lWSArIG1vdmVEaXIgKiAyOTAgKiBkdCxcbiAgICAgICAgdGhpcy5taW5MYW5lWSxcbiAgICAgICAgdGhpcy5tYXhMYW5lWVxuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBEaXNydXB0aW9uIHRyaWdnZXJcbiAgICBpZiAoIXRoaXMuZGlzcnVwdGlvblRyaWdnZXJlZCAmJiB0aGlzLnZpdGFscy5wcm9ncmVzcyA+PSBiaW9tZS5kaXNydXB0aW9uQXQpIHtcbiAgICAgIHRoaXMuZGlzcnVwdGlvblRyaWdnZXJlZCA9IHRydWU7XG4gICAgICB0aGlzLnZpdGFscy5kaXNydXB0aW9uQWN0aXZlID0gdHJ1ZTtcbiAgICAgIHRoaXMudml0YWxzLmRpc3J1cHRpb25SZW1haW5pbmcgPSBiaW9tZS5kaXNydXB0aW9uRHVyYXRpb247XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2FsZXJ0Jyk7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCdleHBlZGl0aW9uOmRpc3J1cHRpb24nLCB7XG4gICAgICAgIG5hbWU6IGJpb21lLmRpc3J1cHRpb25OYW1lLFxuICAgICAgICBkZXNjOiBiaW9tZS5kaXNydXB0aW9uRGVzYyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnZpdGFscy5kaXNydXB0aW9uQWN0aXZlKSB7XG4gICAgICB0aGlzLnZpdGFscy5kaXNydXB0aW9uUmVtYWluaW5nIC09IGR0O1xuICAgICAgaWYgKHRoaXMudml0YWxzLmRpc3J1cHRpb25SZW1haW5pbmcgPD0gMCkge1xuICAgICAgICB0aGlzLnZpdGFscy5kaXNydXB0aW9uQWN0aXZlID0gZmFsc2U7XG4gICAgICAgIHRoaXMudml0YWxzLmRpc3J1cHRpb25SZW1haW5pbmcgPSAwO1xuICAgICAgICB0aGlzLmJ1cy5lbWl0KCdleHBlZGl0aW9uOmRpc3J1cHRpb25fZW5kJyk7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gMTgwO1xuICAgICAgICB0aGlzLnRyaWdnZXJBZGFwdGF0aW9uUHVsc2UoJ0RJU1JVUFRJT04gU1VSVklWRUQhICsxODAnLCAweDM0ZDM5OSwgdHJ1ZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gTm9jdHVybmFsIEJ1cnJvd2luZyBsb2dpYyAoRGVzZXJ0KVxuICAgIGlmICh0aGlzLm1hbnVhbEJ1cnJvd1RpbWVyID4gMCkgdGhpcy5tYW51YWxCdXJyb3dUaW1lciAtPSBkdDtcbiAgICBjb25zdCBhdXRvQnVycm93ID1cbiAgICAgIHRoaXMuYmlvbWVJZCA9PT0gJ2Rlc2VydCcgJiZcbiAgICAgIGhhcygnYnVycm93JykgJiZcbiAgICAgICh0aGlzLnZpdGFscy5kaXNydXB0aW9uQWN0aXZlIHx8IHRoaXMudml0YWxzLnRlbXBlcmF0dXJlID4gNTUpO1xuICAgIHRoaXMudml0YWxzLmJ1cnJvd2luZyA9XG4gICAgICB0aGlzLmJpb21lSWQgPT09ICdkZXNlcnQnICYmIGhhcygnYnVycm93JykgJiYgKGF1dG9CdXJyb3cgfHwgdGhpcy5tYW51YWxCdXJyb3dUaW1lciA+IDApO1xuXG4gICAgLy8gLS0tLSBCSU9MT0dJQ0FMIFRSQUlUICYgQklPTUUgSU5URVJBQ1RJT04gTUFUSCAtLS0tXG4gICAgbGV0IHRlbXBEZWx0YSA9IGJpb21lLmFtYmllbnRIZWF0RGVsdGE7XG4gICAgbGV0IGh5ZHJvRHJhaW4gPSBiaW9tZS5iYXNlSHlkcmF0aW9uRHJhaW47XG4gICAgbGV0IGVuZXJneURyYWluID0gYmlvbWUuYmFzZUVuZXJneURyYWluICsgdGhpcy5nZXRCdWRnZXRVc2VkKCkgKiAwLjQyO1xuICAgIGxldCBzcGVlZE11bHQgPSAxLjA7XG5cbiAgICAvLyBEaXNydXB0aW9uIG11bHRpcGxpZXJzXG4gICAgaWYgKHRoaXMudml0YWxzLmRpc3J1cHRpb25BY3RpdmUpIHtcbiAgICAgIGlmICh0aGlzLmJpb21lSWQgPT09ICdkZXNlcnQnKSB7XG4gICAgICAgIHRlbXBEZWx0YSArPSA0LjI7XG4gICAgICAgIGh5ZHJvRHJhaW4gKz0gNS40O1xuICAgICAgfSBlbHNlIGlmICh0aGlzLmJpb21lSWQgPT09ICd0dW5kcmEnKSB7XG4gICAgICAgIHRlbXBEZWx0YSAtPSA2LjU7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuYmlvbWVJZCA9PT0gJ29jZWFuJykge1xuICAgICAgICBzcGVlZE11bHQgKj0gMC42ODtcbiAgICAgICAgZW5lcmd5RHJhaW4gKz0gMi42O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEFwcGx5IHRyYWl0IGVmZmVjdHMgcGVyIGJpb21lXG4gICAgaWYgKHRoaXMuYmlvbWVJZCA9PT0gJ2Rlc2VydCcpIHtcbiAgICAgIGlmIChoYXMoJ2VhcnMnKSkge1xuICAgICAgICB0ZW1wRGVsdGEgLT0gNC44O1xuICAgICAgICBoeWRyb0RyYWluIC09IDIuMTtcbiAgICAgIH1cbiAgICAgIGlmIChoYXMoJ2J1cnJvdycpKSB7XG4gICAgICAgIGlmICh0aGlzLnZpdGFscy5idXJyb3dpbmcpIHtcbiAgICAgICAgICB0ZW1wRGVsdGEgLT0gNS4wO1xuICAgICAgICAgIGh5ZHJvRHJhaW4gLT0gMy42O1xuICAgICAgICAgIHNwZWVkTXVsdCAqPSAwLjg4O1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGh5ZHJvRHJhaW4gLT0gMC44O1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAoaGFzKCdibHViYmVyJykpIHtcbiAgICAgICAgLy8gTWFqb3IgdHJhZGVvZmY6IFRoaWNrIEJsdWJiZXIgb3ZlcmhlYXRzIGluIERlc2VydCFcbiAgICAgICAgdGVtcERlbHRhICs9IDYuMjtcbiAgICAgIH1cbiAgICAgIGlmIChoYXMoJ2Z1cicpKSB7XG4gICAgICAgIHRlbXBEZWx0YSArPSAyLjQ7XG4gICAgICB9XG4gICAgICBpZiAoaGFzKCdmaW5zJykpIHtcbiAgICAgICAgLy8gR2lsbHMgZHJ5IG91dCBpbiBEZXNlcnRcbiAgICAgICAgaHlkcm9EcmFpbiArPSAyLjY7XG4gICAgICB9XG4gICAgICBpZiAoaGFzKCdsdXJlJykpIHtcbiAgICAgICAgLy8gV2FzdGVzIG1ldGFib2xpYyBlbmVyZ3kgaW4gYnJpZ2h0IHN1bmxpZ2h0XG4gICAgICAgIGVuZXJneURyYWluICs9IDMuMjtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuYmlvbWVJZCA9PT0gJ3R1bmRyYScpIHtcbiAgICAgIGlmIChoYXMoJ2JsdWJiZXInKSkge1xuICAgICAgICB0ZW1wRGVsdGEgKz0gNS44O1xuICAgICAgfVxuICAgICAgaWYgKGhhcygnZnVyJykpIHtcbiAgICAgICAgdGVtcERlbHRhICs9IDMuMDtcbiAgICAgICAgZW5lcmd5RHJhaW4gLT0gMC42O1xuICAgICAgfVxuICAgICAgaWYgKGhhcygnZWFycycpKSB7XG4gICAgICAgIC8vIExhcmdlIGhlYXQtcmFkaWF0aW5nIGVhcnMgbG9zZSBoZWF0IGZhc3QgaW4gVHVuZHJhIVxuICAgICAgICB0ZW1wRGVsdGEgLT0gNC40O1xuICAgICAgfVxuICAgICAgaWYgKGhhcygnbHVyZScpKSB7XG4gICAgICAgIGVuZXJneURyYWluICs9IDMuMjtcbiAgICAgIH1cbiAgICAgIGlmIChoYXMoJ2J1cnJvdycpKSB7XG4gICAgICAgIGVuZXJneURyYWluICs9IDEuNDtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuYmlvbWVJZCA9PT0gJ29jZWFuJykge1xuICAgICAgaWYgKGhhcygnbHVyZScpKSB7XG4gICAgICAgIGVuZXJneURyYWluIC09IDAuOTtcbiAgICAgICAgc3BlZWRNdWx0ICo9IDEuMTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFdpdGhvdXQgbGlnaHQgaW4gbGlnaHRsZXNzIHRyZW5jaCwgY3JlYXR1cmUgbW92ZXMgY2F1dGlvdXNseSBhbmQgYnVybnMgbW9yZSBlbmVyZ3lcbiAgICAgICAgc3BlZWRNdWx0ICo9IDAuNzg7XG4gICAgICAgIGVuZXJneURyYWluICs9IDIuMjtcbiAgICAgIH1cbiAgICAgIGlmIChoYXMoJ2ZpbnMnKSkge1xuICAgICAgICBzcGVlZE11bHQgKj0gMS4zMjtcbiAgICAgICAgZW5lcmd5RHJhaW4gLT0gMS4wO1xuICAgICAgfVxuICAgICAgaWYgKGhhcygnYmx1YmJlcicpKSB7XG4gICAgICAgIC8vIE1pbGQgaW5zdWxhdGlvbiBoZWxwcyBpbiBjb2xkIG9jZWFuIHdhdGVyXG4gICAgICAgIHRlbXBEZWx0YSArPSAyLjQ7XG4gICAgICB9XG4gICAgICBpZiAoaGFzKCdidXJyb3cnKSkge1xuICAgICAgICBlbmVyZ3lEcmFpbiArPSAyLjY7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2xhbXAgJiBnZW50bHkgcHVsbCB0ZW1wZXJhdHVyZSB0b3dhcmQgMCB3aGVuIGJhbGFuY2VkXG4gICAgdGhpcy52aXRhbHMudGVtcGVyYXR1cmUgPSBQaGFzZXIuTWF0aC5DbGFtcChcbiAgICAgIHRoaXMudml0YWxzLnRlbXBlcmF0dXJlICsgdGVtcERlbHRhICogZHQsXG4gICAgICAtMTAwLFxuICAgICAgMTAwXG4gICAgKTtcbiAgICBpZiAoTWF0aC5hYnModGVtcERlbHRhKSA8IDEuMikge1xuICAgICAgdGhpcy52aXRhbHMudGVtcGVyYXR1cmUgKj0gMSAtIGR0ICogMC4zNTtcbiAgICB9XG5cbiAgICAvLyBPdmVyaGVhdGluZyBvciBGcmVlemluZyBhY2NlbGVyYXRlcyBtZXRhYm9saWMgZHJhaW5cbiAgICBpZiAoTWF0aC5hYnModGhpcy52aXRhbHMudGVtcGVyYXR1cmUpID4gNTUpIHtcbiAgICAgIGVuZXJneURyYWluICs9IDIuMjtcbiAgICB9XG5cbiAgICB0aGlzLnZpdGFscy5oeWRyYXRpb24gPSBQaGFzZXIuTWF0aC5DbGFtcChcbiAgICAgIHRoaXMudml0YWxzLmh5ZHJhdGlvbiAtIE1hdGgubWF4KDAuMiwgaHlkcm9EcmFpbikgKiBkdCxcbiAgICAgIDAsXG4gICAgICAxMDBcbiAgICApO1xuICAgIHRoaXMudml0YWxzLmVuZXJneSA9IFBoYXNlci5NYXRoLkNsYW1wKFxuICAgICAgdGhpcy52aXRhbHMuZW5lcmd5IC0gTWF0aC5tYXgoMC40LCBlbmVyZ3lEcmFpbikgKiBkdCxcbiAgICAgIDAsXG4gICAgICAxMDBcbiAgICApO1xuXG4gICAgLy8gTG93IG1ldGFib2xpYyBlbmVyZ3kgc3BlZWQgcGVuYWx0eSFcbiAgICB0aGlzLnZpdGFscy5pc1Nsb3dlZCA9IHRoaXMudml0YWxzLmVuZXJneSA8IDMwO1xuICAgIGlmICh0aGlzLnZpdGFscy5pc1Nsb3dlZCkge1xuICAgICAgc3BlZWRNdWx0ICo9IDAuNTQ7XG4gICAgfVxuXG4gICAgLy8gQWR2YW5jZSBleHBlZGl0aW9uIGRpc3RhbmNlICYgc2Nyb2xsaW5nIGJhY2tkcm9wXG4gICAgY29uc3QgYmFzZVNwZWVkID0gMTY1O1xuICAgIGNvbnN0IGFjdHVhbFNwZWVkID0gYmFzZVNwZWVkICogc3BlZWRNdWx0O1xuICAgIHRoaXMuZGlzdGFuY2UgKz0gYWN0dWFsU3BlZWQgKiBkdDtcbiAgICB0aGlzLnZpdGFscy5wcm9ncmVzcyA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuZGlzdGFuY2UgLyBiaW9tZS5kaXN0YW5jZUdvYWwsIDAsIDEpO1xuICAgIHRoaXMuYmlvbWVUaWxlLnRpbGVQb3NpdGlvblggKz0gYWN0dWFsU3BlZWQgKiBkdCAqIDEuMTtcblxuICAgIC8vIFNtb290aCBjcmVhdHVyZSBsYW5lIG1vdmVtZW50ICYgZ2FpdCBib2JiaW5nXG4gICAgY29uc3Qgc3RlZXJMZXJwID0gMSAtIE1hdGguZXhwKC05ICogZHQpO1xuICAgIHRoaXMubGFuZVkgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5sYW5lWSwgdGhpcy50YXJnZXRMYW5lWSwgc3RlZXJMZXJwKTtcbiAgICBjb25zdCBnYWl0U3BlZWQgPSB0aGlzLnZpdGFscy5pc1Nsb3dlZCA/IDUuNSA6IDEwLjU7XG4gICAgY29uc3QgYm9iID0gTWF0aC5zaW4odGhpcy5nYWl0UGhhc2UgKiBnYWl0U3BlZWQpICogKHRoaXMudml0YWxzLmJ1cnJvd2luZyA/IDIgOiA3KTtcbiAgICB0aGlzLmNyZWF0dXJlQ29udGFpbmVyLnNldFBvc2l0aW9uKHRoaXMuY3JlYXR1cmVYLCB0aGlzLmxhbmVZICsgYm9iKTtcbiAgICB0aGlzLmNyZWF0dXJlQ29udGFpbmVyLnNldEFuZ2xlKFxuICAgICAgTWF0aC5zaW4odGhpcy5nYWl0UGhhc2UgKiBnYWl0U3BlZWQgKiAwLjUpICogKHRoaXMudml0YWxzLmlzU2xvd2VkID8gMiA6IDQuNSlcbiAgICApO1xuXG4gICAgLy8gQnVycm93IG1vdW5kIHJlbmRlcmluZyAodHVja3MgY3JlYXR1cmUncyBsZWdzIGludG8gYSBjb3p5IHNhbmQgbW91bmQpXG4gICAgaWYgKHRoaXMudml0YWxzLmJ1cnJvd2luZykge1xuICAgICAgY29uc3QgbW91bmRZID0gdGhpcy5jcmVhdHVyZUNvbnRhaW5lci55ICsgMTg1ICogdGhpcy5iYXNlQ3JlYXR1cmVTY2FsZTtcbiAgICAgIGNvbnN0IG1vdW5kVyA9IDI5MCAqIHRoaXMuYmFzZUNyZWF0dXJlU2NhbGU7XG4gICAgICBjb25zdCBtb3VuZEggPSAxMTUgKiB0aGlzLmJhc2VDcmVhdHVyZVNjYWxlO1xuICAgICAgdGhpcy5idXJyb3dNb3VuZC5zZXRWaXNpYmxlKHRydWUpLmNsZWFyKCk7XG4gICAgICB0aGlzLmJ1cnJvd01vdW5kLmZpbGxTdHlsZSgweGQ5NzcwNiwgMC45NCk7XG4gICAgICB0aGlzLmJ1cnJvd01vdW5kLmxpbmVTdHlsZSgzLCAweDEzMzEzYSwgMSk7XG4gICAgICB0aGlzLmJ1cnJvd01vdW5kLmZpbGxFbGxpcHNlKHRoaXMuY3JlYXR1cmVDb250YWluZXIueCwgbW91bmRZLCBtb3VuZFcsIG1vdW5kSCk7XG4gICAgICB0aGlzLmJ1cnJvd01vdW5kLnN0cm9rZUVsbGlwc2UodGhpcy5jcmVhdHVyZUNvbnRhaW5lci54LCBtb3VuZFksIG1vdW5kVywgbW91bmRIKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idXJyb3dNb3VuZC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG5cbiAgICAvLyBQZXJpb2RpYyBzdWNjZXNzZnVsIGFkYXB0YXRpb24gcHVsc2UgJiBnbG93IVxuICAgIHRoaXMuYWRhcHRQdWxzZUNvb2xkb3duIC09IGR0O1xuICAgIGlmICh0aGlzLmFkYXB0UHVsc2VDb29sZG93biA8PSAwKSB7XG4gICAgICBjb25zdCBtYXRjaGVkID0gWy4uLnRoaXMuZXF1aXBwZWRUcmFpdHNdLmZpbHRlcihcbiAgICAgICAgKGlkKSA9PiBUUkFJVF9NQVBbaWRdLmJlc3RCaW9tZSA9PT0gdGhpcy5iaW9tZUlkXG4gICAgICApO1xuICAgICAgaWYgKFxuICAgICAgICBtYXRjaGVkLmxlbmd0aCA+IDAgJiZcbiAgICAgICAgTWF0aC5hYnModGhpcy52aXRhbHMudGVtcGVyYXR1cmUpIDwgNTUgJiZcbiAgICAgICAgdGhpcy52aXRhbHMuZW5lcmd5ID4gMjVcbiAgICAgICkge1xuICAgICAgICB0aGlzLmFkYXB0UHVsc2VDb29sZG93biA9IDQuNjtcbiAgICAgICAgdGhpcy5hZGFwdFN1Y2Nlc3NDb3VudCArPSAxO1xuICAgICAgICB0aGlzLnNjb3JlICs9IDEyMCAqIG1hdGNoZWQubGVuZ3RoO1xuICAgICAgICBjb25zdCBjaG9zZW4gPSBUUkFJVF9NQVBbbWF0Y2hlZFt0aGlzLmFkYXB0U3VjY2Vzc0NvdW50ICUgbWF0Y2hlZC5sZW5ndGhdXTtcbiAgICAgICAgY29uc3QgbXNnID1cbiAgICAgICAgICBjaG9zZW4uaWQgPT09ICdlYXJzJ1xuICAgICAgICAgICAgPyAnSEVBVCBSQURJQVRFRCEgKzEyMCdcbiAgICAgICAgICAgIDogY2hvc2VuLmlkID09PSAnYnVycm93J1xuICAgICAgICAgICAgICA/ICdXQVRFUiBDT05TRVJWRUQhICsxMjAnXG4gICAgICAgICAgICAgIDogY2hvc2VuLmlkID09PSAnYmx1YmJlcidcbiAgICAgICAgICAgICAgICA/ICdCTFVCQkVSIElOU1VMQVRFRCEgKzEyMCdcbiAgICAgICAgICAgICAgICA6IGNob3Nlbi5pZCA9PT0gJ2Z1cidcbiAgICAgICAgICAgICAgICAgID8gJ0NBTU8gQURBUFRFRCEgKzEyMCdcbiAgICAgICAgICAgICAgICAgIDogY2hvc2VuLmlkID09PSAnbHVyZSdcbiAgICAgICAgICAgICAgICAgICAgPyAnQUJZU1MgSUxMVU1JTkFURUQhICsxMjAnXG4gICAgICAgICAgICAgICAgICAgIDogJ0NVUlJFTlQgTUFTVEVSRUQhICsxMjAnO1xuICAgICAgICB0aGlzLnRyaWdnZXJBZGFwdGF0aW9uUHVsc2UobXNnLCBiaW9tZS5yaXBwbGVDb2xvciwgdHJ1ZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmFkYXB0UHVsc2VDb29sZG93biA9IDIuNTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTcGF3biAmIHVwZGF0ZSBFbmVyZ3kgLyBIeWRyYXRpb24gcGlja3Vwc1xuICAgIHRoaXMuc3Bhd25UaW1lciAtPSBkdDtcbiAgICBpZiAodGhpcy5zcGF3blRpbWVyIDw9IDApIHtcbiAgICAgIHRoaXMuc3Bhd25UaW1lciA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigxLjQ1LCAyLjI1KTtcbiAgICAgIHRoaXMuc3Bhd25QaWNrdXAoKTtcbiAgICB9XG4gICAgdGhpcy51cGRhdGVQaWNrdXBzKGR0LCBhY3R1YWxTcGVlZCk7XG5cbiAgICAvLyBSZW5kZXIgQmlvbWUgV2VhdGhlciAmIERlZXAgT2NlYW4gRGFya25lc3NcbiAgICB0aGlzLnVwZGF0ZVdlYXRoZXJBbmRPdmVybGF5cyhkdCk7XG5cbiAgICAvLyBDaGVjayBGYWlsdXJlIFN0YXRlcyAoTWV0YWJvbGljIENyYXNoIC8gVGhlcm1hbCBDcmFzaCAvIERlaHlkcmF0aW9uKVxuICAgIGlmICh0aGlzLnZpdGFscy5lbmVyZ3kgPD0gMCkge1xuICAgICAgdGhpcy5maW5pc2hFeHBlZGl0aW9uKCdtZXRhYm9saWNfY3Jhc2gnLCAnTUVUQUJPTElDIENSQVNIIScsICdZb3VyIGNyZWF0dXJlIHJhbiBvdXQgb2YgbWV0YWJvbGljIGVuZXJneSEnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMudml0YWxzLnRlbXBlcmF0dXJlID49IDEwMCkge1xuICAgICAgdGhpcy5maW5pc2hFeHBlZGl0aW9uKCdtZXRhYm9saWNfY3Jhc2gnLCAnT1ZFUkhFQVRFRCEnLCAnQm9keSB0ZW1wZXJhdHVyZSBzcGlrZWQgdG8gY3JpdGljYWwgbGV2ZWxzIGluIHRoZSBoZWF0IScpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy52aXRhbHMudGVtcGVyYXR1cmUgPD0gLTEwMCkge1xuICAgICAgdGhpcy5maW5pc2hFeHBlZGl0aW9uKCdtZXRhYm9saWNfY3Jhc2gnLCAnRlJPWkVOIFNPTElEIScsICdCb2R5IHRlbXBlcmF0dXJlIGRyb3BwZWQgdG9vIGxvdyBpbiB0aGUgcG9sYXIgY29sZCEnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMudml0YWxzLmh5ZHJhdGlvbiA8PSAwKSB7XG4gICAgICB0aGlzLmZpbmlzaEV4cGVkaXRpb24oJ21ldGFib2xpY19jcmFzaCcsICdERUhZRFJBVElPTiBDUkFTSCEnLCAnSHlkcmF0aW9uIGRlcGxldGVkIGJlZm9yZSByZWFjaGluZyB0aGUgb2FzaXMgZXhpdCEnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBCaW9tZSBDb21wbGV0aW9uIVxuICAgIGlmICh0aGlzLnZpdGFscy5wcm9ncmVzcyA+PSAxKSB7XG4gICAgICB0aGlzLmZpbmlzaEV4cGVkaXRpb24oJ2Jpb21lX2NsZWFyZWQnLCBgJHtiaW9tZS5uYW1lLnRvVXBwZXJDYXNlKCl9IENMRUFSRUQhYCwgYmlvbWUuc2NpZW5jZUZhY3QpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIEVtaXQgdGhyb3R0bGVkIEhVRCB1cGRhdGVzICh+MjAgSHopXG4gICAgdGhpcy5sYXN0SHVkRW1pdCArPSBkdDtcbiAgICBpZiAodGhpcy5sYXN0SHVkRW1pdCA+PSAwLjA1KSB7XG4gICAgICB0aGlzLmxhc3RIdWRFbWl0ID0gMDtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blBpY2t1cCgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBpc1dhdGVyID1cbiAgICAgIHRoaXMuYmlvbWVJZCA9PT0gJ2Rlc2VydCcgPyBNYXRoLnJhbmRvbSgpIDwgMC41OCA6IE1hdGgucmFuZG9tKCkgPCAwLjM1O1xuICAgIGNvbnN0IGtpbmQ6ICdlbmVyZ3knIHwgJ3dhdGVyJyA9IGlzV2F0ZXIgPyAnd2F0ZXInIDogJ2VuZXJneSc7XG4gICAgY29uc3QgeSA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2Vlbih0aGlzLm1pbkxhbmVZICsgMTQsIHRoaXMubWF4TGFuZVkgLSAxNCk7XG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSh3ICsgNTAsIHksIGtpbmQgPT09ICd3YXRlcicgPyAncGlja3VwX3dhdGVyJyA6ICdwaWNrdXBfZW5lcmd5JylcbiAgICAgIC5zZXRTY2FsZSh0aGlzLmJhc2VDcmVhdHVyZVNjYWxlICogMC41NilcbiAgICAgIC5zZXREZXB0aCg5KTtcblxuICAgIHRoaXMucGlja3Vwcy5wdXNoKHtcbiAgICAgIHNwcml0ZSxcbiAgICAgIGtpbmQsXG4gICAgICBiYXNlWTogeSxcbiAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICBjb2xsZWN0ZWQ6IGZhbHNlLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQaWNrdXBzKGR0OiBudW1iZXIsIHNjcm9sbFNwZWVkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9IHRoaXMuY3JlYXR1cmVDb250YWluZXIueDtcbiAgICBjb25zdCBjeSA9IHRoaXMuY3JlYXR1cmVDb250YWluZXIueTtcbiAgICBjb25zdCBwaWNrdXBSYWRpdXMgPSA2ODtcblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnBpY2t1cHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBpY2t1cHNbaV07XG4gICAgICBwLnBoYXNlICs9IGR0ICogNDtcbiAgICAgIHAuc3ByaXRlLnggLT0gc2Nyb2xsU3BlZWQgKiAxLjE4ICogZHQ7XG4gICAgICBwLnNwcml0ZS55ID0gcC5iYXNlWSArIE1hdGguc2luKHAucGhhc2UpICogOTtcblxuICAgICAgLy8gSW4gRGVlcCBPY2VhbiB3aXRob3V0IEJpb2x1bWluZXNjZW50IEx1cmUsIHBpY2t1cHMgYXJlIGRpbSB1bnRpbCBjbG9zZVxuICAgICAgaWYgKHRoaXMuYmlvbWVJZCA9PT0gJ29jZWFuJyAmJiAhdGhpcy5lcXVpcHBlZFRyYWl0cy5oYXMoJ2x1cmUnKSkge1xuICAgICAgICBjb25zdCBkID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihjeCwgY3ksIHAuc3ByaXRlLngsIHAuc3ByaXRlLnkpO1xuICAgICAgICBwLnNwcml0ZS5zZXRBbHBoYShQaGFzZXIuTWF0aC5DbGFtcCgxLjEgLSBkIC8gMjYwLCAwLjE0LCAwLjkpKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHAuc3ByaXRlLnNldEFscGhhKDEpO1xuICAgICAgfVxuXG4gICAgICBpZiAoIXAuY29sbGVjdGVkICYmIFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oY3gsIGN5LCBwLnNwcml0ZS54LCBwLnNwcml0ZS55KSA8IHBpY2t1cFJhZGl1cykge1xuICAgICAgICBwLmNvbGxlY3RlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgncGlja3VwJyk7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gNjU7XG4gICAgICAgIGlmIChwLmtpbmQgPT09ICdlbmVyZ3knKSB7XG4gICAgICAgICAgdGhpcy52aXRhbHMuZW5lcmd5ID0gTWF0aC5taW4oMTAwLCB0aGlzLnZpdGFscy5lbmVyZ3kgKyAxOCk7XG4gICAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChwLnNwcml0ZS54LCBwLnNwcml0ZS55IC0gMjAsICcrMThcdTI2QTEgRU5FUkdZJywgJyNiZWYyNjQnKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnZpdGFscy5oeWRyYXRpb24gPSBNYXRoLm1pbigxMDAsIHRoaXMudml0YWxzLmh5ZHJhdGlvbiArIDIyKTtcbiAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHAuc3ByaXRlLngsIHAuc3ByaXRlLnkgLSAyMCwgJysyMlx1RDgzRFx1RENBNyBXQVRFUicsICcjN2RkM2ZjJyk7XG4gICAgICAgIH1cbiAgICAgICAgcC5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLnBpY2t1cHMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgaWYgKHAuc3ByaXRlLnggPCAtODApIHtcbiAgICAgICAgcC5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLnBpY2t1cHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJQaWNrdXBzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBpY2t1cHMpIHtcbiAgICAgIHAuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5waWNrdXBzID0gW107XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVdlYXRoZXJBbmRPdmVybGF5cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgdGhpcy5kYXJrbmVzc092ZXJsYXkuY2xlYXIoKTtcbiAgICB0aGlzLndlYXRoZXJHZnguY2xlYXIoKTtcblxuICAgIC8vIERlZXAgT2NlYW4gbGlnaHRsZXNzIGFieXNzIG92ZXJsYXkgKHBpZXJjZWQgYnkgQmlvbHVtaW5lc2NlbnQgTHVyZSEpXG4gICAgaWYgKHRoaXMuYmlvbWVJZCA9PT0gJ29jZWFuJykge1xuICAgICAgY29uc3QgaGFzTHVyZSA9IHRoaXMuZXF1aXBwZWRUcmFpdHMuaGFzKCdsdXJlJyk7XG4gICAgICBjb25zdCBiYXNlRGFyayA9IHRoaXMudml0YWxzLmRpc3J1cHRpb25BY3RpdmUgPyAwLjYyIDogMC40ODtcbiAgICAgIHRoaXMuZGFya25lc3NPdmVybGF5LmZpbGxTdHlsZSgweDA0MTIyNiwgaGFzTHVyZSA/IGJhc2VEYXJrICogMC40MiA6IGJhc2VEYXJrKTtcbiAgICAgIHRoaXMuZGFya25lc3NPdmVybGF5LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgICBpZiAoaGFzTHVyZSkge1xuICAgICAgICB0aGlzLmRhcmtuZXNzT3ZlcmxheS5maWxsU3R5bGUoMHgyMmQzZWUsIDAuMTQpO1xuICAgICAgICB0aGlzLmRhcmtuZXNzT3ZlcmxheS5maWxsQ2lyY2xlKFxuICAgICAgICAgIHRoaXMuY3JlYXR1cmVDb250YWluZXIueCArIDU2LFxuICAgICAgICAgIHRoaXMuY3JlYXR1cmVDb250YWluZXIueSAtIDIyLFxuICAgICAgICAgIDE3MFxuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERpc3J1cHRpb24gc2NyZWVuIHRpbnRzXG4gICAgaWYgKHRoaXMudml0YWxzLmRpc3J1cHRpb25BY3RpdmUpIHtcbiAgICAgIGlmICh0aGlzLmJpb21lSWQgPT09ICdkZXNlcnQnKSB7XG4gICAgICAgIHRoaXMuZGFya25lc3NPdmVybGF5LmZpbGxTdHlsZSgweGQ5NzcwNiwgMC4yNCk7XG4gICAgICAgIHRoaXMuZGFya25lc3NPdmVybGF5LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLmJpb21lSWQgPT09ICd0dW5kcmEnKSB7XG4gICAgICAgIHRoaXMuZGFya25lc3NPdmVybGF5LmZpbGxTdHlsZSgweDdkZDNmYywgMC4yMik7XG4gICAgICAgIHRoaXMuZGFya25lc3NPdmVybGF5LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFNwYXduIGFtYmllbnQgLyBkaXNydXB0aW9uIHdlYXRoZXIgcGFydGljbGVzXG4gICAgY29uc3QgZGVzaXJlZENvdW50ID0gdGhpcy52aXRhbHMuZGlzcnVwdGlvbkFjdGl2ZSA/IDY0IDogMTg7XG4gICAgd2hpbGUgKHRoaXMud2VhdGhlclBhcnRpY2xlcy5sZW5ndGggPCBkZXNpcmVkQ291bnQpIHtcbiAgICAgIGlmICh0aGlzLmJpb21lSWQgPT09ICdkZXNlcnQnKSB7XG4gICAgICAgIHRoaXMud2VhdGhlclBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICB4OiBNYXRoLnJhbmRvbSgpICogdyxcbiAgICAgICAgICB5OiBNYXRoLnJhbmRvbSgpICogaCxcbiAgICAgICAgICB2eDogdGhpcy52aXRhbHMuZGlzcnVwdGlvbkFjdGl2ZSA/IC1QaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMzgwLCA2MjApIDogLTkwLFxuICAgICAgICAgIHZ5OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTIwLCAzNSksXG4gICAgICAgICAgc2l6ZTogdGhpcy52aXRhbHMuZGlzcnVwdGlvbkFjdGl2ZSA/IFBoYXNlci5NYXRoLkZsb2F0QmV0d2Vlbig0LCAxMCkgOiAzLFxuICAgICAgICAgIGFscGhhOiB0aGlzLnZpdGFscy5kaXNydXB0aW9uQWN0aXZlID8gMC42NSA6IDAuMzUsXG4gICAgICAgICAgY29sb3I6IDB4ZmRlNjhhLFxuICAgICAgICB9KTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5iaW9tZUlkID09PSAndHVuZHJhJykge1xuICAgICAgICB0aGlzLndlYXRoZXJQYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAgeDogTWF0aC5yYW5kb20oKSAqIHcsXG4gICAgICAgICAgeTogTWF0aC5yYW5kb20oKSAqIGgsXG4gICAgICAgICAgdng6IHRoaXMudml0YWxzLmRpc3J1cHRpb25BY3RpdmUgPyAtUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDI2MCwgNDQwKSA6IC02NSxcbiAgICAgICAgICB2eTogdGhpcy52aXRhbHMuZGlzcnVwdGlvbkFjdGl2ZSA/IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigxMzAsIDI0MCkgOiA1NSxcbiAgICAgICAgICBzaXplOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMywgNiksXG4gICAgICAgICAgYWxwaGE6IDAuODUsXG4gICAgICAgICAgY29sb3I6IDB4ZmZmZmZmLFxuICAgICAgICB9KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMud2VhdGhlclBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICB4OiBNYXRoLnJhbmRvbSgpICogdyxcbiAgICAgICAgICB5OiBNYXRoLnJhbmRvbSgpICogaCxcbiAgICAgICAgICB2eDogdGhpcy52aXRhbHMuZGlzcnVwdGlvbkFjdGl2ZSA/IC1QaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMzQwLCA1NjApIDogLTcwLFxuICAgICAgICAgIHZ5OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTI1LCAyNSksXG4gICAgICAgICAgc2l6ZTogdGhpcy52aXRhbHMuZGlzcnVwdGlvbkFjdGl2ZSA/IDUgOiAzLFxuICAgICAgICAgIGFscGhhOiAwLjYsXG4gICAgICAgICAgY29sb3I6IHRoaXMudml0YWxzLmRpc3J1cHRpb25BY3RpdmUgPyAweDM4YmRmOCA6IDB4NjdlOGY5LFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IHB0IG9mIHRoaXMud2VhdGhlclBhcnRpY2xlcykge1xuICAgICAgcHQueCArPSBwdC52eCAqIGR0O1xuICAgICAgcHQueSArPSBwdC52eSAqIGR0O1xuICAgICAgaWYgKHB0LnggPCAtMjApIHtcbiAgICAgICAgcHQueCA9IHcgKyAxNTtcbiAgICAgICAgcHQueSA9IE1hdGgucmFuZG9tKCkgKiBoO1xuICAgICAgfVxuICAgICAgaWYgKHB0LnkgPiBoICsgMjApIHB0LnkgPSAtMTA7XG4gICAgICBpZiAocHQueSA8IC0yMCkgcHQueSA9IGggKyAxMDtcblxuICAgICAgdGhpcy53ZWF0aGVyR2Z4LmZpbGxTdHlsZShwdC5jb2xvciwgcHQuYWxwaGEpO1xuICAgICAgaWYgKHRoaXMudml0YWxzLmRpc3J1cHRpb25BY3RpdmUgJiYgKHRoaXMuYmlvbWVJZCA9PT0gJ2Rlc2VydCcgfHwgdGhpcy5iaW9tZUlkID09PSAnb2NlYW4nKSkge1xuICAgICAgICB0aGlzLndlYXRoZXJHZnguZmlsbFJvdW5kZWRSZWN0KHB0LngsIHB0LnksIHB0LnNpemUgKiAzLjQsIE1hdGgubWF4KDIsIHB0LnNpemUgKiAwLjQ1KSwgMik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLndlYXRoZXJHZnguZmlsbENpcmNsZShwdC54LCBwdC55LCBwdC5zaXplKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVJpcHBsZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucmlwcGxlR2Z4LmNsZWFyKCk7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMucmlwcGxlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgciA9IHRoaXMucmlwcGxlc1tpXTtcbiAgICAgIHIucmFkaXVzICs9IGR0ICogMTE1MDtcbiAgICAgIHIuYWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gci5yYWRpdXMgLyByLm1heFJhZGl1cykgKiAwLjgyO1xuICAgICAgaWYgKHIucmFkaXVzID49IHIubWF4UmFkaXVzKSB7XG4gICAgICAgIHRoaXMucmlwcGxlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgdGhpcy5yaXBwbGVHZngubGluZVN0eWxlKDEyICogci5hbHBoYSArIDMsIHIuY29sb3IsIHIuYWxwaGEpO1xuICAgICAgdGhpcy5yaXBwbGVHZnguc3Ryb2tlQ2lyY2xlKHIueCwgci55LCByLnJhZGl1cyk7XG4gICAgICB0aGlzLnJpcHBsZUdmeC5saW5lU3R5bGUoNCwgMHhmZmZmZmYsIHIuYWxwaGEgKiAwLjYpO1xuICAgICAgdGhpcy5yaXBwbGVHZnguc3Ryb2tlQ2lyY2xlKHIueCwgci55LCBNYXRoLm1heCg0LCByLnJhZGl1cyAtIDE0KSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDb25mZXR0aShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuY29uZmV0dGkubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLmNvbmZldHRpW2ldO1xuICAgICAgYy5saWZlICs9IGR0O1xuICAgICAgaWYgKGMubGlmZSA+PSBjLm1heExpZmUpIHtcbiAgICAgICAgYy5nZnguZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmNvbmZldHRpLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBjLnZ5ICs9IDQyMCAqIGR0O1xuICAgICAgYy5nZngueCArPSBjLnZ4ICogZHQ7XG4gICAgICBjLmdmeC55ICs9IGMudnkgKiBkdDtcbiAgICAgIGMuZ2Z4LmFuZ2xlICs9IGMucm90U3BlZWQgKiBkdDtcbiAgICAgIGMuZ2Z4LnNldEFscGhhKDEgLSBjLmxpZmUgLyBjLm1heExpZmUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoRXhwZWRpdGlvbihcbiAgICBraW5kOiAnYmlvbWVfY2xlYXJlZCcgfCAnbWV0YWJvbGljX2NyYXNoJyxcbiAgICB0aXRsZTogc3RyaW5nLFxuICAgIHN1YnRpdGxlOiBzdHJpbmdcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5waGFzZSA9ICdyZXN1bHQnO1xuICAgIHRoaXMuY2xlYXJQaWNrdXBzKCk7XG4gICAgdGhpcy52aXRhbHMuZGlzcnVwdGlvbkFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMudml0YWxzLmJ1cnJvd2luZyA9IGZhbHNlO1xuICAgIHRoaXMuYnVycm93TW91bmQuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICBjb25zdCBiaW9tZSA9IEJJT01FU1t0aGlzLmJpb21lSWRdO1xuICAgIGNvbnN0IG5vdGVzOiBzdHJpbmdbXSA9IFtdO1xuICAgIGxldCBzY29yZUVhcm5lZCA9IDA7XG5cbiAgICBpZiAoa2luZCA9PT0gJ2Jpb21lX2NsZWFyZWQnKSB7XG4gICAgICBzY29yZUVhcm5lZCA9XG4gICAgICAgIDMwMCArXG4gICAgICAgIE1hdGgucm91bmQodGhpcy52aXRhbHMuZW5lcmd5ICogMykgK1xuICAgICAgICBNYXRoLnJvdW5kKHRoaXMudml0YWxzLmh5ZHJhdGlvbiAqIDIpICtcbiAgICAgICAgdGhpcy5hZGFwdFN1Y2Nlc3NDb3VudCAqIDUwO1xuICAgICAgdGhpcy5zY29yZSArPSBzY29yZUVhcm5lZDtcbiAgICAgIHRoaXMuYmlvbWVzQ2xlYXJlZC5hZGQodGhpcy5iaW9tZUlkKTtcbiAgICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5oaWdoU2NvcmUpIHRoaXMuaGlnaFNjb3JlID0gdGhpcy5zY29yZTtcblxuICAgICAgdGhpcy5hdWRpby5wbGF5KCd2aWN0b3J5Jyk7XG4gICAgICB0aGlzLnRyaWdnZXJCaW9tZVJpcHBsZShiaW9tZS5yaXBwbGVDb2xvcik7XG4gICAgICB0aGlzLnNwYXduQ29uZmV0dGlCdXJzdCh0aGlzLmNyZWF0dXJlQ29udGFpbmVyLngsIHRoaXMuY3JlYXR1cmVDb250YWluZXIueSwgNDQpO1xuICAgICAgdGhpcy50cmlnZ2VyQWRhcHRhdGlvblB1bHNlKCdFVk9MVVRJT04gU1VDQ0VTUyEnLCAweGZhY2MxNSwgdHJ1ZSk7XG5cbiAgICAgIGNvbnN0IG1hdGNoZWQgPSBbLi4udGhpcy5lcXVpcHBlZFRyYWl0c10uZmlsdGVyKFxuICAgICAgICAoaWQpID0+IFRSQUlUX01BUFtpZF0uYmVzdEJpb21lID09PSB0aGlzLmJpb21lSWRcbiAgICAgICk7XG4gICAgICBpZiAobWF0Y2hlZC5sZW5ndGggPiAwKSB7XG4gICAgICAgIG5vdGVzLnB1c2goXG4gICAgICAgICAgYEtleSBhZGFwdGF0aW9uczogJHttYXRjaGVkLm1hcCgoaWQpID0+IFRSQUlUX01BUFtpZF0ubmFtZSkuam9pbignICYgJyl9LmBcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNoZWRDb3VudFRoaXNSdW4gPiAwKSB7XG4gICAgICAgIG5vdGVzLnB1c2goXG4gICAgICAgICAgYENsdXRjaCBlbWVyZ2VuY3kgc2hlZGRpbmcgKCR7dGhpcy5zaGVkQ291bnRUaGlzUnVufVx1MDBENykgc2F2ZWQgbWV0YWJvbGljIGVuZXJneSFgXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgICBub3Rlcy5wdXNoKGBSZW1haW5pbmcgRW5lcmd5OiAke01hdGgucm91bmQodGhpcy52aXRhbHMuZW5lcmd5KX0lIFx1MjAyMiBIeWRyYXRpb246ICR7TWF0aC5yb3VuZCh0aGlzLnZpdGFscy5oeWRyYXRpb24pfSVgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjcmFzaCcpO1xuICAgICAgdGhpcy5jcmVhdHVyZUNvbnRhaW5lci5zZXRBbmdsZSgtMjIpO1xuICAgICAgdGhpcy5jcmVhdHVyZUJhc2Uuc2V0VGludCgweGZjYTVhNSkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG5cbiAgICAgIGNvbnN0IGJhZEVxdWlwcGVkID0gWy4uLnRoaXMuZXF1aXBwZWRUcmFpdHNdLmZpbHRlcigoaWQpID0+XG4gICAgICAgIFRSQUlUX01BUFtpZF0uYmFkQmlvbWVzLmluY2x1ZGVzKHRoaXMuYmlvbWVJZClcbiAgICAgICk7XG4gICAgICBpZiAoYmFkRXF1aXBwZWQubGVuZ3RoID4gMCkge1xuICAgICAgICBub3Rlcy5wdXNoKFxuICAgICAgICAgIGBNaXNtYXRjaGVkIHRyYWl0IHBlbmFsdHk6ICR7YmFkRXF1aXBwZWQubWFwKChpZCkgPT4gVFJBSVRfTUFQW2lkXS5uYW1lKS5qb2luKCcsICcpfSBodXJ0IHN1cnZpdmFsIGluICR7YmlvbWUubmFtZX0uYFxuICAgICAgICApO1xuICAgICAgfVxuICAgICAgbm90ZXMucHVzaChgVGlwOiAke2Jpb21lLmZvcmVjYXN0SGludH1gKTtcbiAgICAgIG5vdGVzLnB1c2goJ1JlbWVtYmVyOiBZb3UgY2FuIFNIRUQgdHJhaXRzIG1pZC1ydW4gdG8gcmVjb3ZlciArMjJcdTI2QTEgZW5lcmd5ICYgc3RvcCBwZW5hbHRpZXMhJyk7XG4gICAgfVxuXG4gICAgY29uc3QgYWxsQ2xlYXJlZCA9IEJJT01FX09SREVSLmV2ZXJ5KChiKSA9PiB0aGlzLmJpb21lc0NsZWFyZWQuaGFzKGIpKTtcbiAgICBjb25zdCBmaW5hbEtpbmQgPVxuICAgICAga2luZCA9PT0gJ2Jpb21lX2NsZWFyZWQnICYmIGFsbENsZWFyZWQgPyAnZ3JhbmRfdmljdG9yeScgOiBraW5kO1xuXG4gICAgY29uc3QgcGF5bG9hZDogUmVzdWx0UGF5bG9hZCA9IHtcbiAgICAgIGtpbmQ6IGZpbmFsS2luZCxcbiAgICAgIGJpb21lSWQ6IHRoaXMuYmlvbWVJZCxcbiAgICAgIHRpdGxlOiBmaW5hbEtpbmQgPT09ICdncmFuZF92aWN0b3J5JyA/ICdBTEwgMyBCSU9NRVMgTUFTVEVSRUQhJyA6IHRpdGxlLFxuICAgICAgc3VidGl0bGU6XG4gICAgICAgIGZpbmFsS2luZCA9PT0gJ2dyYW5kX3ZpY3RvcnknXG4gICAgICAgICAgPyAnWW91ciBldm9sdXRpb25hcnkgZGVzaWducyBjb25xdWVyZWQgRGVzZXJ0LCBUdW5kcmEsIGFuZCBEZWVwIE9jZWFuISdcbiAgICAgICAgICA6IHN1YnRpdGxlLFxuICAgICAgc2NvcmVFYXJuZWQsXG4gICAgICB0b3RhbFNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbm90ZXMsXG4gICAgICBjYW5BZHZhbmNlOiBraW5kID09PSAnYmlvbWVfY2xlYXJlZCcsXG4gICAgfTtcblxuICAgIHRoaXMuYnVzLmVtaXQoJ2V4cGVkaXRpb246cmVzdWx0JywgcGF5bG9hZCk7XG4gICAgdGhpcy5idXMuZW1pdCgnc2F2ZTpuZWVkZWQnKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBzY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInID1cbiAgICAgIHRoaXMucGhhc2UgPT09ICd0aXRsZSdcbiAgICAgICAgPyAndGl0bGUnXG4gICAgICAgIDogdGhpcy5waGFzZSA9PT0gJ3Jlc3VsdCdcbiAgICAgICAgICA/ICdnYW1lb3ZlcidcbiAgICAgICAgICA6ICdwbGF5aW5nJztcblxuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW4sXG4gICAgICBwaGFzZTogdGhpcy5waGFzZSxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgaGlnaFNjb3JlOiB0aGlzLmhpZ2hTY29yZSxcbiAgICAgIGxpdmVzOiB0aGlzLnZpdGFscy5lbmVyZ3kgPiAwID8gMSA6IDAsXG4gICAgICBiaW9tZUlkOiB0aGlzLmJpb21lSWQsXG4gICAgICBlcXVpcHBlZFRyYWl0czogWy4uLnRoaXMuZXF1aXBwZWRUcmFpdHNdLFxuICAgICAgYnVkZ2V0VXNlZDogdGhpcy5nZXRCdWRnZXRVc2VkKCksXG4gICAgICBidWRnZXRNYXg6IE1FVEFCT0xJQ19CVURHRVRfTUFYLFxuICAgICAgdml0YWxzOiB7IC4uLnRoaXMudml0YWxzIH0sXG4gICAgICBiaW9tZXNDbGVhcmVkOiBbLi4udGhpcy5iaW9tZXNDbGVhcmVkXSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBNYXRoLnJvdW5kKHRoaXMuY3JlYXR1cmVDb250YWluZXI/LnggPz8gMCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5jcmVhdHVyZUNvbnRhaW5lcj8ueSA/PyAwKSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdFN0YXRlKCk6IHZvaWQge1xuICAgIHRoaXMuYnVzLmVtaXQoJ3N0YXRlOmNoYW5nZScsIHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IEJpb21lRGVmLCBCaW9tZUlkLCBUcmFpdERlZiwgVHJhaXRJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTUVUQUJPTElDX0JVREdFVF9NQVggPSAxMDtcbmV4cG9ydCBjb25zdCBTSEVEX0VORVJHWV9SRUNPVkVSWSA9IDIyO1xuXG5leHBvcnQgY29uc3QgQklPTUVfT1JERVI6IEJpb21lSWRbXSA9IFsnZGVzZXJ0JywgJ3R1bmRyYScsICdvY2VhbiddO1xuXG5leHBvcnQgY29uc3QgQklPTUVTOiBSZWNvcmQ8QmlvbWVJZCwgQmlvbWVEZWY+ID0ge1xuICBkZXNlcnQ6IHtcbiAgICBpZDogJ2Rlc2VydCcsXG4gICAgbmFtZTogJ1Njb3JjaGluZyBEZXNlcnQnLFxuICAgIHNob3J0TmFtZTogJ0Rlc2VydCcsXG4gICAgYmdLZXk6ICdiZ19kZXNlcnQnLFxuICAgIGJnUGF0aDogJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9iZ19kZXNlcnQucG5nJyxcbiAgICBkaXNydXB0aW9uTmFtZTogJ0RVU1QgU1RPUk0hJyxcbiAgICBkaXNydXB0aW9uRGVzYzogJ0JsaXN0ZXJpbmcgc2FuZCB3aW5kcyBkcmFpbiBoeWRyYXRpb24gcmFwaWRseSEnLFxuICAgIGZvcmVjYXN0VGFnOiAnRVhUUkVNRSBIRUFUIFx1MjAyMiBBUklEJyxcbiAgICBmb3JlY2FzdEhpbnQ6ICdOZWVkcyBoZWF0IGRpc3NpcGF0aW9uICYgd2F0ZXIgY29uc2VydmF0aW9uLiBBdm9pZCBoZWF2eSBpbnN1bGF0aW9uIScsXG4gICAgZGlzdGFuY2VHb2FsOiAyNDAwLFxuICAgIGFtYmllbnRIZWF0RGVsdGE6IDUuNCxcbiAgICBiYXNlSHlkcmF0aW9uRHJhaW46IDQuNCxcbiAgICBiYXNlRW5lcmd5RHJhaW46IDIuMyxcbiAgICByaXBwbGVDb2xvcjogMHhmNTllMGIsXG4gICAgZGlzcnVwdGlvbkF0OiAwLjQ0LFxuICAgIGRpc3J1cHRpb25EdXJhdGlvbjogNi41LFxuICAgIHNjaWVuY2VGYWN0OlxuICAgICAgJ0Rlc2VydCBhbmltYWxzIHJhZGlhdGUgZXhjZXNzIGhlYXQgdGhyb3VnaCBsYXJnZSB2YXNjdWxhciBlYXJzIGFuZCBhdm9pZCBwZWFrIHN1biBieSBidXJyb3dpbmcuJyxcbiAgfSxcbiAgdHVuZHJhOiB7XG4gICAgaWQ6ICd0dW5kcmEnLFxuICAgIG5hbWU6ICdBcmN0aWMgVHVuZHJhJyxcbiAgICBzaG9ydE5hbWU6ICdUdW5kcmEnLFxuICAgIGJnS2V5OiAnYmdfdHVuZHJhJyxcbiAgICBiZ1BhdGg6ICdhc3NldHMvYmFja2dyb3VuZHMvYmdfdHVuZHJhLnBuZycsXG4gICAgZGlzcnVwdGlvbk5hbWU6ICdGTEFTSCBGUkVFWkUhJyxcbiAgICBkaXNydXB0aW9uRGVzYzogJ1N1Yi16ZXJvIHBvbGFyIGdhbGUgcGx1bmdlcyBib2R5IHRlbXBlcmF0dXJlIScsXG4gICAgZm9yZWNhc3RUYWc6ICdTVUItWkVSTyBcdTIwMjIgUE9MQVIgV0lORCcsXG4gICAgZm9yZWNhc3RIaW50OiAnTmVlZHMgdGhpY2sgdGhlcm1hbCBpbnN1bGF0aW9uICYgc25vd3kgY2Ftb3VmbGFnZS4gTGFyZ2UgZWFycyBsb3NlIGhlYXQhJyxcbiAgICBkaXN0YW5jZUdvYWw6IDI1MDAsXG4gICAgYW1iaWVudEhlYXREZWx0YTogLTUuNixcbiAgICBiYXNlSHlkcmF0aW9uRHJhaW46IDEuNSxcbiAgICBiYXNlRW5lcmd5RHJhaW46IDIuNSxcbiAgICByaXBwbGVDb2xvcjogMHgzOGJkZjgsXG4gICAgZGlzcnVwdGlvbkF0OiAwLjQ1LFxuICAgIGRpc3J1cHRpb25EdXJhdGlvbjogNi41LFxuICAgIHNjaWVuY2VGYWN0OlxuICAgICAgJ0FyY3RpYyBtYW1tYWxzIHRyYXAgd2FybXRoIHdpdGggdGhpY2sgaW5zdWxhdGluZyBibHViYmVyIGFuZCBibGVuZCBpbnRvIHNub3cgd2l0aCB3aGl0ZSBmdXIuJyxcbiAgfSxcbiAgb2NlYW46IHtcbiAgICBpZDogJ29jZWFuJyxcbiAgICBuYW1lOiAnRGVlcCBPY2VhbiBUcmVuY2gnLFxuICAgIHNob3J0TmFtZTogJ0RlZXAgT2NlYW4nLFxuICAgIGJnS2V5OiAnYmdfb2NlYW4nLFxuICAgIGJnUGF0aDogJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9iZ19vY2Vhbi5wbmcnLFxuICAgIGRpc3J1cHRpb25OYW1lOiAnQUJZU1NBTCBDVVJSRU5UIScsXG4gICAgZGlzcnVwdGlvbkRlc2M6ICdQaXRjaC1ibGFjayBydXNoaW5nIHRyZW5jaCBjdXJyZW50cyBwdXNoIGJhY2sgJiBkcmFpbiBlbmVyZ3khJyxcbiAgICBmb3JlY2FzdFRhZzogJ0xJR0hUTEVTUyBcdTIwMjIgSElHSCBQUkVTU1VSRScsXG4gICAgZm9yZWNhc3RIaW50OiAnTmVlZHMgYmlvbHVtaW5lc2NlbnQgbGlnaHQgJiBoeWRyb2R5bmFtaWMgZmlucy9naWxscyB0byBjdXQgdGhyb3VnaCBjdXJyZW50cyEnLFxuICAgIGRpc3RhbmNlR29hbDogMjYwMCxcbiAgICBhbWJpZW50SGVhdERlbHRhOiAtMi40LFxuICAgIGJhc2VIeWRyYXRpb25EcmFpbjogMC40LFxuICAgIGJhc2VFbmVyZ3lEcmFpbjogMi44LFxuICAgIHJpcHBsZUNvbG9yOiAweDIyZDNlZSxcbiAgICBkaXNydXB0aW9uQXQ6IDAuNDYsXG4gICAgZGlzcnVwdGlvbkR1cmF0aW9uOiA2LjUsXG4gICAgc2NpZW5jZUZhY3Q6XG4gICAgICAnRGVlcC1zZWEgY3JlYXR1cmVzIHByb2R1Y2UgYmlvbHVtaW5lc2NlbnQgbGlnaHQgaW4gcGl0Y2gtYmxhY2sgZGVwdGhzIGFuZCB1c2Ugc2xlZWsgZmlucyB0byBuYXZpZ2F0ZSBjdXJyZW50cy4nLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFRSQUlUUzogVHJhaXREZWZbXSA9IFtcbiAge1xuICAgIGlkOiAnZWFycycsXG4gICAgbmFtZTogJ0hlYXQtUmFkaWF0aW5nIEVhcnMnLFxuICAgIHNob3J0TmFtZTogJ0hlYXQgRWFycycsXG4gICAga2luZDogJ3N0cnVjdHVyYWwnLFxuICAgIGNvc3Q6IDMsXG4gICAgc3ByaXRlS2V5OiAndHJhaXRfZWFycycsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3RyYWl0X2VhcnMucG5nJyxcbiAgICBiZXN0QmlvbWU6ICdkZXNlcnQnLFxuICAgIGJhZEJpb21lczogWyd0dW5kcmEnXSxcbiAgICBzdW1tYXJ5OiAnT3ZlcnNpemVkIHZhc2N1bGFyIGVhcnMgdmVudCBleGNlc3MgYm9keSBoZWF0IGFuZCBjb25zZXJ2ZSB3YXRlci4nLFxuICAgIHN0cmVuZ3RoTm90ZTogJ0Rlc2VydDogU3Ryb25nIGNvb2xpbmcgKyBzbG93cyBkZWh5ZHJhdGlvbicsXG4gICAgd2Vha25lc3NOb3RlOiAnVHVuZHJhOiBSYXBpZCBoZWF0IGxvc3MgaW4gZnJlZXppbmcgd2luZHMnLFxuICAgIGF0dGFjaFg6IDg4LFxuICAgIGF0dGFjaFk6IC0zNCxcbiAgICBhdHRhY2hTY2FsZTogMC41MixcbiAgICBhdHRhY2hEZXB0aDogNCxcbiAgfSxcbiAge1xuICAgIGlkOiAnYnVycm93JyxcbiAgICBuYW1lOiAnTm9jdHVybmFsIEJ1cnJvd2luZycsXG4gICAgc2hvcnROYW1lOiAnQnVycm93aW5nJyxcbiAgICBraW5kOiAnYmVoYXZpb3JhbCcsXG4gICAgY29zdDogMixcbiAgICBzcHJpdGVLZXk6ICd0cmFpdF9idXJyb3cnLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy90cmFpdF9idXJyb3cucG5nJyxcbiAgICBiZXN0QmlvbWU6ICdkZXNlcnQnLFxuICAgIGJhZEJpb21lczogWydvY2VhbiddLFxuICAgIHN1bW1hcnk6ICdCZWhhdmlvcmFsIGluc3RpbmN0IHRvIHNoZWx0ZXIgdW5kZXJncm91bmQgZHVyaW5nIHNjb3JjaGluZyBoZWF0ICYgRHVzdCBTdG9ybXMuJyxcbiAgICBzdHJlbmd0aE5vdGU6ICdEZXNlcnQ6IEF1dG8tc2hlbHRlcnMgZHVyaW5nIER1c3QgU3Rvcm1zICsgc2F2ZXMgd2F0ZXInLFxuICAgIHdlYWtuZXNzTm90ZTogJ09jZWFuOiBVc2VsZXNzIHVuZGVyd2F0ZXIsIHdhc3RlcyBtZXRhYm9saWMgZW5lcmd5JyxcbiAgICBhdHRhY2hYOiAtNzYsXG4gICAgYXR0YWNoWTogLTE4LFxuICAgIGF0dGFjaFNjYWxlOiAwLjM0LFxuICAgIGF0dGFjaERlcHRoOiA2LFxuICB9LFxuICB7XG4gICAgaWQ6ICdibHViYmVyJyxcbiAgICBuYW1lOiAnVGhpY2sgQmx1YmJlcicsXG4gICAgc2hvcnROYW1lOiAnQmx1YmJlcicsXG4gICAga2luZDogJ3N0cnVjdHVyYWwnLFxuICAgIGNvc3Q6IDMsXG4gICAgc3ByaXRlS2V5OiAndHJhaXRfYmx1YmJlcicsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3RyYWl0X2JsdWJiZXIucG5nJyxcbiAgICBiZXN0QmlvbWU6ICd0dW5kcmEnLFxuICAgIGJhZEJpb21lczogWydkZXNlcnQnXSxcbiAgICBzdW1tYXJ5OiAnRGVuc2UgdGhlcm1hbCBmYXQgbGF5ZXIgdGhhdCBsb2NrcyBpbiB3YXJtdGggZHVyaW5nIEFyY3RpYyBmcmVlemVzLicsXG4gICAgc3RyZW5ndGhOb3RlOiAnVHVuZHJhOiBCbG9ja3MgZnJlZXppbmcgY29sZCAmIEZsYXNoIEZyZWV6ZXMnLFxuICAgIHdlYWtuZXNzTm90ZTogJ0Rlc2VydDogQ2F1c2VzIHNldmVyZSBPVkVSSEVBVElORyEnLFxuICAgIGF0dGFjaFg6IDE2LFxuICAgIGF0dGFjaFk6IDEyMixcbiAgICBhdHRhY2hTY2FsZTogMC43MixcbiAgICBhdHRhY2hEZXB0aDogMyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZnVyJyxcbiAgICBuYW1lOiAnV2hpdGUgQ2Ftb3VmbGFnZScsXG4gICAgc2hvcnROYW1lOiAnV2hpdGUgRnVyJyxcbiAgICBraW5kOiAnc3RydWN0dXJhbCcsXG4gICAgY29zdDogMixcbiAgICBzcHJpdGVLZXk6ICd0cmFpdF9mdXInLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy90cmFpdF9mdXIucG5nJyxcbiAgICBiZXN0QmlvbWU6ICd0dW5kcmEnLFxuICAgIGJhZEJpb21lczogWydkZXNlcnQnXSxcbiAgICBzdW1tYXJ5OiAnRmx1ZmZ5IHNub3ctd2hpdGUgY29hdCB0aGF0IGluc3VsYXRlcyBhZ2FpbnN0IHdpbmQgYW5kIGJsZW5kcyBpbnRvIGljZS4nLFxuICAgIHN0cmVuZ3RoTm90ZTogJ1R1bmRyYTogV2luZCBzaGllbGQgKyBib251cyBhZGFwdGF0aW9uIHNjb3JlJyxcbiAgICB3ZWFrbmVzc05vdGU6ICdEZXNlcnQ6IFRyYXBzIHVud2FudGVkIGhlYXQgaW4gdGhlIHN1bicsXG4gICAgYXR0YWNoWDogMjgsXG4gICAgYXR0YWNoWTogNzQsXG4gICAgYXR0YWNoU2NhbGU6IDAuODQsXG4gICAgYXR0YWNoRGVwdGg6IDIsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2x1cmUnLFxuICAgIG5hbWU6ICdCaW9sdW1pbmVzY2VudCBMdXJlJyxcbiAgICBzaG9ydE5hbWU6ICdCaW8tTHVyZScsXG4gICAga2luZDogJ3N0cnVjdHVyYWwnLFxuICAgIGNvc3Q6IDMsXG4gICAgc3ByaXRlS2V5OiAndHJhaXRfbHVyZScsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3RyYWl0X2x1cmUucG5nJyxcbiAgICBiZXN0QmlvbWU6ICdvY2VhbicsXG4gICAgYmFkQmlvbWVzOiBbJ2Rlc2VydCcsICd0dW5kcmEnXSxcbiAgICBzdW1tYXJ5OiAnR2xvd2luZyBjeWFuIGxhbnRlcm4gc3RhbGsgdGhhdCBsaWdodHMgdXAgcGl0Y2gtYmxhY2sgYWJ5c3NhbCB3YXRlcnMuJyxcbiAgICBzdHJlbmd0aE5vdGU6ICdEZWVwIE9jZWFuOiBJbGx1bWluYXRlcyBkYXJrbmVzcyArIHJldmVhbHMgb3JicycsXG4gICAgd2Vha25lc3NOb3RlOiAnRGVzZXJ0L1R1bmRyYTogV2FzdGVzIGVuZXJneSBpbiBicmlnaHQgbGlnaHQhJyxcbiAgICBhdHRhY2hYOiAxNDYsXG4gICAgYXR0YWNoWTogLTE0LFxuICAgIGF0dGFjaFNjYWxlOiAwLjU0LFxuICAgIGF0dGFjaERlcHRoOiA1LFxuICB9LFxuICB7XG4gICAgaWQ6ICdmaW5zJyxcbiAgICBuYW1lOiAnRGVlcC1TZWEgRmlucyAmIEdpbGxzJyxcbiAgICBzaG9ydE5hbWU6ICdGaW5zICYgR2lsbHMnLFxuICAgIGtpbmQ6ICdzdHJ1Y3R1cmFsJyxcbiAgICBjb3N0OiAzLFxuICAgIHNwcml0ZUtleTogJ3RyYWl0X2ZpbnMnLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy90cmFpdF9maW5zLnBuZycsXG4gICAgYmVzdEJpb21lOiAnb2NlYW4nLFxuICAgIGJhZEJpb21lczogWydkZXNlcnQnXSxcbiAgICBzdW1tYXJ5OiAnSHlkcm9keW5hbWljIGZpbnMgYW5kIGFxdWF0aWMgZ2lsbHMgYnVpbHQgZm9yIGRlZXAgdHJlbmNoIGN1cnJlbnRzLicsXG4gICAgc3RyZW5ndGhOb3RlOiAnRGVlcCBPY2VhbjogU2xpY2VzIHRocm91Z2ggQWJ5c3NhbCBDdXJyZW50cyArIHNwZWVkIGJvb3N0JyxcbiAgICB3ZWFrbmVzc05vdGU6ICdEZXNlcnQ6IERyaWVzIG91dCBnaWxscywgZHJhaW5pbmcgaHlkcmF0aW9uIGZhc3RlcicsXG4gICAgYXR0YWNoWDogLTEwLFxuICAgIGF0dGFjaFk6IDQ2LFxuICAgIGF0dGFjaFNjYWxlOiAwLjY4LFxuICAgIGF0dGFjaERlcHRoOiAxLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFRSQUlUX01BUDogUmVjb3JkPFRyYWl0SWQsIFRyYWl0RGVmPiA9IFRSQUlUUy5yZWR1Y2UoXG4gIChhY2MsIHRyYWl0KSA9PiB7XG4gICAgYWNjW3RyYWl0LmlkXSA9IHRyYWl0O1xuICAgIHJldHVybiBhY2M7XG4gIH0sXG4gIHt9IGFzIFJlY29yZDxUcmFpdElkLCBUcmFpdERlZj5cbik7XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIEJJT01FUyxcbiAgQklPTUVfT1JERVIsXG4gIFNIRURfRU5FUkdZX1JFQ09WRVJZLFxuICBUUkFJVFMsXG4gIFRSQUlUX01BUCxcbn0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB0eXBlIHtcbiAgQmlvbWVJZCxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIFJlc3VsdFBheWxvYWQsXG4gIFRyYWl0SWQsXG59IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHR5cGUgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuL2F1ZGlvJztcblxuZXhwb3J0IGludGVyZmFjZSBVSUFjdGlvbnMge1xuICBvblN0YXJ0TGFiOiAoKSA9PiB2b2lkO1xuICBvblNlbGVjdEJpb21lOiAoaWQ6IEJpb21lSWQpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlVHJhaXQ6IChpZDogVHJhaXRJZCkgPT4gdm9pZDtcbiAgb25MYXVuY2hFeHBlZGl0aW9uOiAoKSA9PiB2b2lkO1xuICBvblNoZWRUcmFpdDogKGlkOiBUcmFpdElkKSA9PiB2b2lkO1xuICBvbkFkdmFuY2VCaW9tZTogKCkgPT4gdm9pZDtcbiAgb25SZXRyeUJpb21lOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IGJvb2xlYW47XG59XG5cbmV4cG9ydCBjbGFzcyBVSUNvbnRyb2xsZXIge1xuICBwcml2YXRlIHJlYWRvbmx5IHJvb3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGJ1czogRXZlbnRFbWl0dGVyO1xuICBwcml2YXRlIHJlYWRvbmx5IGFjdGlvbnM6IFVJQWN0aW9ucztcbiAgcHJpdmF0ZSByZWFkb25seSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuXG4gIHByaXZhdGUgc3RhdGU6IEdhbWVTdGF0ZVNuYXBzaG90IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaG92ZXJlZFRyYWl0OiBUcmFpdElkIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYnVkZ2V0V2FybmluZyA9ICcnO1xuICBwcml2YXRlIGJ1ZGdldFdhcm5pbmdUaW1lcjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZGlzcnVwdGlvblRleHQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhc3RSZXN1bHQ6IFJlc3VsdFBheWxvYWQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBpc1RvdWNoID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzID8/IGZhbHNlO1xuXG4gIC8vIFBlcnNpc3RlbnQgRE9NIHNlY3Rpb25zXG4gIHByaXZhdGUgdGl0bGVFbCE6IEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIHRvcEJhckVsITogSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgbGFiRG9ja0VsITogSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgZXhwSHVkRWwhOiBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBleHBCb3R0b21FbCE6IEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGRpc3J1cHRpb25FbCE6IEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIHJlc3VsdE1vZGFsRWwhOiBIVE1MRGl2RWxlbWVudDtcblxuICBjb25zdHJ1Y3RvcihcbiAgICByb290OiBIVE1MRWxlbWVudCxcbiAgICBidXM6IEV2ZW50RW1pdHRlcixcbiAgICBhY3Rpb25zOiBVSUFjdGlvbnMsXG4gICAgYXVkaW86IEF1ZGlvTWFuYWdlclxuICApIHtcbiAgICB0aGlzLnJvb3QgPSByb290O1xuICAgIHRoaXMuYnVzID0gYnVzO1xuICAgIHRoaXMuYWN0aW9ucyA9IGFjdGlvbnM7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuXG4gICAgdGhpcy5wcmVsb2FkVHJhaXRJbWFnZXMoKTtcbiAgICB0aGlzLmJ1aWxkRG9tKCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIHByZWxvYWRUcmFpdEltYWdlcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHRyYWl0IG9mIFRSQUlUUykge1xuICAgICAgY29uc3QgaW1nID0gbmV3IEltYWdlKCk7XG4gICAgICBpbWcuc3JjID0gdHJhaXQuc3ByaXRlUGF0aDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkRG9tKCk6IHZvaWQge1xuICAgIHRoaXMucm9vdC5pbm5lckhUTUwgPSAnJztcblxuICAgIC8vIDEuIFRpdGxlIHNjcmVlbiAob3ZlciBsaXZlIGJpby1kb21lKVxuICAgIHRoaXMudGl0bGVFbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIHRoaXMudGl0bGVFbC5pZCA9ICd0aXRsZS1zY3JlZW4nO1xuICAgIHRoaXMudGl0bGVFbC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtaGVyb1wiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtYmFkZ2VcIj5FVk9MVVRJT05BUlkgQklPLURPTUU8L2Rpdj5cbiAgICAgICAgPGgxIGNsYXNzPVwidGl0bGUtbWFpblwiPkJJT01FIEVWT0xVVElPTiBMQUI8L2gxPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtc3ViXCI+RXF1aXAgdHJhaXRzLiBCYWxhbmNlIG1ldGFib2xpYyBlbmVyZ3kuIFN1cnZpdmUgMyBleHRyZW1lIGJpb21lcyE8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWZvb3RlclwiPlxuICAgICAgICA8YnV0dG9uIGlkPVwiYnRuLXN0YXJ0LWxhYlwiIGNsYXNzPVwibGFiLWJ0biBsYWItYnRuLXByaW1hcnkgdGl0bGUtY3RhXCIgdHlwZT1cImJ1dHRvblwiPlxuICAgICAgICAgIEVOVEVSIEJJTy1ET01FIExBQlxuICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgPGRpdiBpZD1cInRpdGxlLW1ldGFcIiBjbGFzcz1cInRpdGxlLW1ldGFcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1ldGEtcGlsbFwiPjMgQmlvbWVzOiBEZXNlcnQgXHUyMDIyIFR1bmRyYSBcdTIwMjIgRGVlcCBPY2Vhbjwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1ldGEtcGlsbFwiIGlkPVwidGl0bGUtYmVzdC1waWxsXCI+QmVzdCBTY29yZTogMDwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICAgIHRoaXMucm9vdC5hcHBlbmRDaGlsZCh0aGlzLnRpdGxlRWwpO1xuXG4gICAgY29uc3Qgc3RhcnRCdG4gPSB0aGlzLnRpdGxlRWwucXVlcnlTZWxlY3RvcignI2J0bi1zdGFydC1sYWInKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICBzdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgdGhpcy5hY3Rpb25zLm9uU3RhcnRMYWIoKTtcbiAgICB9KTtcblxuICAgIC8vIDIuIFRvcCBiYXIgKExhYiBtb2RlKVxuICAgIHRoaXMudG9wQmFyRWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICB0aGlzLnRvcEJhckVsLmlkID0gJ3RvcC1iYXInO1xuICAgIHRoaXMudG9wQmFyRWwuY2xhc3NOYW1lID0gJ2hpZGRlbic7XG4gICAgdGhpcy5yb290LmFwcGVuZENoaWxkKHRoaXMudG9wQmFyRWwpO1xuXG4gICAgLy8gMy4gRXhwZWRpdGlvbiB0b3AgSFVEXG4gICAgdGhpcy5leHBIdWRFbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIHRoaXMuZXhwSHVkRWwuaWQgPSAnZXhwZWRpdGlvbi1odWQnO1xuICAgIHRoaXMuZXhwSHVkRWwuY2xhc3NOYW1lID0gJ2hpZGRlbic7XG4gICAgdGhpcy5yb290LmFwcGVuZENoaWxkKHRoaXMuZXhwSHVkRWwpO1xuXG4gICAgLy8gNC4gRGlzcnVwdGlvbiBCYW5uZXJcbiAgICB0aGlzLmRpc3J1cHRpb25FbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIHRoaXMuZGlzcnVwdGlvbkVsLmlkID0gJ2Rpc3J1cHRpb24tYmFubmVyJztcbiAgICB0aGlzLmRpc3J1cHRpb25FbC5jbGFzc05hbWUgPSAnaGlkZGVuJztcbiAgICB0aGlzLnJvb3QuYXBwZW5kQ2hpbGQodGhpcy5kaXNydXB0aW9uRWwpO1xuXG4gICAgLy8gNS4gQmlvLURvbWUgTGFiIERvY2sgKGJvdHRvbSlcbiAgICB0aGlzLmxhYkRvY2tFbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIHRoaXMubGFiRG9ja0VsLmlkID0gJ2xhYi1kb2NrJztcbiAgICB0aGlzLmxhYkRvY2tFbC5jbGFzc05hbWUgPSAnaGlkZGVuIHBvaW50ZXItYXV0byc7XG4gICAgdGhpcy5yb290LmFwcGVuZENoaWxkKHRoaXMubGFiRG9ja0VsKTtcblxuICAgIC8vIDYuIEV4cGVkaXRpb24gQm90dG9tIEJhciAoRW1lcmdlbmN5IFNoZWRkaW5nICsgQ29udHJvbHMpXG4gICAgdGhpcy5leHBCb3R0b21FbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIHRoaXMuZXhwQm90dG9tRWwuaWQgPSAnZXhwZWRpdGlvbi1ib3R0b20nO1xuICAgIHRoaXMuZXhwQm90dG9tRWwuY2xhc3NOYW1lID0gJ2hpZGRlbic7XG4gICAgdGhpcy5yb290LmFwcGVuZENoaWxkKHRoaXMuZXhwQm90dG9tRWwpO1xuXG4gICAgLy8gNy4gUmVzdWx0IE1vZGFsXG4gICAgdGhpcy5yZXN1bHRNb2RhbEVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgdGhpcy5yZXN1bHRNb2RhbEVsLmlkID0gJ3Jlc3VsdC1tb2RhbCc7XG4gICAgdGhpcy5yZXN1bHRNb2RhbEVsLmNsYXNzTmFtZSA9ICdoaWRkZW4nO1xuICAgIHRoaXMucm9vdC5hcHBlbmRDaGlsZCh0aGlzLnJlc3VsdE1vZGFsRWwpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnVzLm9uKCdzdGF0ZTpjaGFuZ2UnLCAoc25hcDogR2FtZVN0YXRlU25hcHNob3QpID0+IHtcbiAgICAgIGNvbnN0IHByZXZQaGFzZSA9IHRoaXMuc3RhdGU/LnBoYXNlO1xuICAgICAgY29uc3QgcHJldkJpb21lID0gdGhpcy5zdGF0ZT8uYmlvbWVJZDtcbiAgICAgIGNvbnN0IHByZXZUcmFpdHNLZXkgPSB0aGlzLnN0YXRlPy5lcXVpcHBlZFRyYWl0cy5qb2luKCcsJykgPz8gJyc7XG4gICAgICB0aGlzLnN0YXRlID0gc25hcDtcblxuICAgICAgaWYgKHByZXZQaGFzZSAhPT0gc25hcC5waGFzZSkge1xuICAgICAgICBpZiAoc25hcC5waGFzZSAhPT0gJ2V4cGVkaXRpb24nKSB7XG4gICAgICAgICAgdGhpcy5kaXNydXB0aW9uVGV4dCA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHNuYXAucGhhc2UgIT09ICdyZXN1bHQnKSB7XG4gICAgICAgICAgdGhpcy5sYXN0UmVzdWx0ID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICB0aGlzLnJlbmRlcihcbiAgICAgICAgcHJldlBoYXNlICE9PSBzbmFwLnBoYXNlIHx8XG4gICAgICAgICAgcHJldkJpb21lICE9PSBzbmFwLmJpb21lSWQgfHxcbiAgICAgICAgICBwcmV2VHJhaXRzS2V5ICE9PSBzbmFwLmVxdWlwcGVkVHJhaXRzLmpvaW4oJywnKVxuICAgICAgKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnVzLm9uKCd1aTpidWRnZXRfd2FybmluZycsIChtc2c6IHN0cmluZykgPT4ge1xuICAgICAgdGhpcy5idWRnZXRXYXJuaW5nID0gbXNnO1xuICAgICAgaWYgKHRoaXMuYnVkZ2V0V2FybmluZ1RpbWVyKSB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMuYnVkZ2V0V2FybmluZ1RpbWVyKTtcbiAgICAgIHRoaXMuYnVkZ2V0V2FybmluZ1RpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgICB0aGlzLmJ1ZGdldFdhcm5pbmcgPSAnJztcbiAgICAgICAgaWYgKHRoaXMuc3RhdGU/LnBoYXNlID09PSAnbGFiJykgdGhpcy5yZW5kZXJMYWJEb2NrKCk7XG4gICAgICB9LCAyMjAwKTtcbiAgICAgIGlmICh0aGlzLnN0YXRlPy5waGFzZSA9PT0gJ2xhYicpIHRoaXMucmVuZGVyTGFiRG9jaygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idXMub24oJ2V4cGVkaXRpb246ZGlzcnVwdGlvbicsIChpbmZvOiB7IG5hbWU6IHN0cmluZzsgZGVzYzogc3RyaW5nIH0pID0+IHtcbiAgICAgIHRoaXMuZGlzcnVwdGlvblRleHQgPSBgXHUyNkEwICR7aW5mby5uYW1lfSAke2luZm8uZGVzY31gO1xuICAgICAgdGhpcy5yZW5kZXJEaXNydXB0aW9uQmFubmVyKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ1cy5vbignZXhwZWRpdGlvbjpkaXNydXB0aW9uX2VuZCcsICgpID0+IHtcbiAgICAgIHRoaXMuZGlzcnVwdGlvblRleHQgPSBudWxsO1xuICAgICAgdGhpcy5yZW5kZXJEaXNydXB0aW9uQmFubmVyKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ1cy5vbignZXhwZWRpdGlvbjpyZXN1bHQnLCAocGF5bG9hZDogUmVzdWx0UGF5bG9hZCkgPT4ge1xuICAgICAgdGhpcy5sYXN0UmVzdWx0ID0gcGF5bG9hZDtcbiAgICAgIHRoaXMucmVuZGVyUmVzdWx0TW9kYWwoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyKGZ1bGxSZWJ1aWxkOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnN0YXRlKSByZXR1cm47XG4gICAgY29uc3QgeyBwaGFzZSwgaGlnaFNjb3JlLCBiaW9tZXNDbGVhcmVkIH0gPSB0aGlzLnN0YXRlO1xuXG4gICAgdGhpcy50aXRsZUVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHBoYXNlICE9PSAndGl0bGUnKTtcbiAgICB0aGlzLnRvcEJhckVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHBoYXNlICE9PSAnbGFiJyk7XG4gICAgdGhpcy5sYWJEb2NrRWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgcGhhc2UgIT09ICdsYWInKTtcbiAgICB0aGlzLmV4cEh1ZEVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHBoYXNlICE9PSAnZXhwZWRpdGlvbicpO1xuICAgIHRoaXMuZXhwQm90dG9tRWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgcGhhc2UgIT09ICdleHBlZGl0aW9uJyk7XG4gICAgdGhpcy5yZXN1bHRNb2RhbEVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHBoYXNlICE9PSAncmVzdWx0Jyk7XG5cbiAgICBpZiAocGhhc2UgPT09ICd0aXRsZScpIHtcbiAgICAgIGNvbnN0IGJlc3RFbCA9IHRoaXMudGl0bGVFbC5xdWVyeVNlbGVjdG9yKCcjdGl0bGUtYmVzdC1waWxsJyk7XG4gICAgICBpZiAoYmVzdEVsKSB7XG4gICAgICAgIGJlc3RFbC50ZXh0Q29udGVudCA9XG4gICAgICAgICAgYmlvbWVzQ2xlYXJlZC5sZW5ndGggPiAwXG4gICAgICAgICAgICA/IGBCZXN0OiAke2hpZ2hTY29yZX0gXHUyMDIyIEJpb21lcyBDbGVhcmVkOiAke2Jpb21lc0NsZWFyZWQubGVuZ3RofS8zYFxuICAgICAgICAgICAgOiBgQmVzdCBTY29yZTogJHtoaWdoU2NvcmV9YDtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAocGhhc2UgPT09ICdsYWInKSB7XG4gICAgICBpZiAoZnVsbFJlYnVpbGQpIHtcbiAgICAgICAgdGhpcy5yZW5kZXJMYWJUb3BCYXIoKTtcbiAgICAgICAgdGhpcy5yZW5kZXJMYWJEb2NrKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChwaGFzZSA9PT0gJ2V4cGVkaXRpb24nKSB7XG4gICAgICB0aGlzLnJlbmRlckV4cGVkaXRpb25IdWQoKTtcbiAgICAgIHRoaXMucmVuZGVyRGlzcnVwdGlvbkJhbm5lcigpO1xuICAgICAgaWYgKGZ1bGxSZWJ1aWxkKSB7XG4gICAgICAgIHRoaXMucmVuZGVyRXhwZWRpdGlvbkJvdHRvbSgpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAocGhhc2UgPT09ICdyZXN1bHQnKSB7XG4gICAgICB0aGlzLnJlbmRlclJlc3VsdE1vZGFsKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJMYWJUb3BCYXIoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnN0YXRlKSByZXR1cm47XG4gICAgY29uc3QgYmlvbWUgPSBCSU9NRVNbdGhpcy5zdGF0ZS5iaW9tZUlkXTtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuXG4gICAgdGhpcy50b3BCYXJFbC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwiaHVkLXBsYXRlIHBvaW50ZXItYXV0byBiaW9tZS1oZWFkZXJcIj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJiaW9tZS1waWxsIGJpb21lLSR7YmlvbWUuaWR9XCI+JHtiaW9tZS5uYW1lfTwvc3Bhbj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImJpb21lLXRhYnNcIj5cbiAgICAgICAgICAke0JJT01FX09SREVSLm1hcCgoaWQpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGIgPSBCSU9NRVNbaWRdO1xuICAgICAgICAgICAgY29uc3QgYWN0aXZlID0gaWQgPT09IHRoaXMuc3RhdGUhLmJpb21lSWQgPyAnYWN0aXZlJyA6ICcnO1xuICAgICAgICAgICAgY29uc3QgY2xlYXJlZCA9IHRoaXMuc3RhdGUhLmJpb21lc0NsZWFyZWQuaW5jbHVkZXMoaWQpID8gJ2NsZWFyZWQnIDogJyc7XG4gICAgICAgICAgICByZXR1cm4gYDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwiYmlvbWUtdGFiICR7YWN0aXZlfSAke2NsZWFyZWR9XCIgZGF0YS1iaW9tZT1cIiR7aWR9XCI+JHtiLnNob3J0TmFtZX08L2J1dHRvbj5gO1xuICAgICAgICAgIH0pLmpvaW4oJycpfVxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPHNwYW4gc3R5bGU9XCJmb250LXNpemU6MTJweDtmb250LXdlaWdodDo3MDA7Y29sb3I6IzQ3NTU2OTtcIj4ke2Jpb21lLmZvcmVjYXN0VGFnfTwvc3Bhbj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInRvcC1yaWdodC1jb250cm9scyBwb2ludGVyLWF1dG9cIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNjb3JlLWNoaXBcIj5TQ09SRTogJHt0aGlzLnN0YXRlLnNjb3JlfTwvZGl2PlxuICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBpZD1cImJ0bi1tdXRlLWxhYlwiIGNsYXNzPVwibGFiLWJ0biBsYWItYnRuLWNyZWFtIGxhYi1idG4tc21cIiBhcmlhLWxhYmVsPVwiVG9nZ2xlIEF1ZGlvXCI+XG4gICAgICAgICAgJHttdXRlZCA/ICdcdUQ4M0RcdUREMDcgTXV0ZWQnIDogJ1x1RDgzRFx1REQwQSBBdWRpbyd9XG4gICAgICAgIDwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMudG9wQmFyRWwucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLWJpb21lXScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmFjdGlvbnMub25TZWxlY3RCaW9tZShidG4uZGF0YXNldC5iaW9tZSBhcyBCaW9tZUlkKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy50b3BCYXJFbC5xdWVyeVNlbGVjdG9yKCcjYnRuLW11dGUtbGFiJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hY3Rpb25zLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5yZW5kZXJMYWJUb3BCYXIoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTGFiRG9jaygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc3RhdGUpIHJldHVybjtcbiAgICBjb25zdCB7IGVxdWlwcGVkVHJhaXRzLCBidWRnZXRVc2VkLCBidWRnZXRNYXgsIGJpb21lSWQgfSA9IHRoaXMuc3RhdGU7XG4gICAgY29uc3QgYmlvbWUgPSBCSU9NRVNbYmlvbWVJZF07XG4gICAgY29uc3QgZm9jdXNUcmFpdCA9IHRoaXMuaG92ZXJlZFRyYWl0ID8gVFJBSVRfTUFQW3RoaXMuaG92ZXJlZFRyYWl0XSA6IG51bGw7XG5cbiAgICBjb25zdCBwaXBzSHRtbCA9IEFycmF5LmZyb20oeyBsZW5ndGg6IGJ1ZGdldE1heCB9LCAoXywgaWR4KSA9PiB7XG4gICAgICBjb25zdCBjbHMgPSBpZHggPCBidWRnZXRVc2VkID8gJ2J1ZGdldC1waXAgdXNlZCcgOiAnYnVkZ2V0LXBpcCc7XG4gICAgICByZXR1cm4gYDxzcGFuIGNsYXNzPVwiJHtjbHN9XCI+PC9zcGFuPmA7XG4gICAgfSkuam9pbignJyk7XG5cbiAgICBsZXQgdG9vbHRpcEh0bWwgPSAnJztcbiAgICBpZiAodGhpcy5idWRnZXRXYXJuaW5nKSB7XG4gICAgICB0b29sdGlwSHRtbCA9IGA8c3BhbiBjbGFzcz1cInRvb2x0aXAtYmFkXCI+XHUyNkExICR7dGhpcy5idWRnZXRXYXJuaW5nfTwvc3Bhbj5gO1xuICAgIH0gZWxzZSBpZiAoZm9jdXNUcmFpdCkge1xuICAgICAgdG9vbHRpcEh0bWwgPSBgXG4gICAgICAgIDxzcGFuPjxzcGFuIGNsYXNzPVwidG9vbHRpcC1zdHJvbmdcIj4ke2ZvY3VzVHJhaXQubmFtZX0gKCR7Zm9jdXNUcmFpdC5jb3N0fVx1MjZBMSk6PC9zcGFuPiAke2ZvY3VzVHJhaXQuc3VtbWFyeX08L3NwYW4+XG4gICAgICAgIDxzcGFuPjxzcGFuIGNsYXNzPVwidG9vbHRpcC1nb29kXCI+XHUyNzEzICR7Zm9jdXNUcmFpdC5zdHJlbmd0aE5vdGV9PC9zcGFuPiAmbmJzcDt8Jm5ic3A7IDxzcGFuIGNsYXNzPVwidG9vbHRpcC1iYWRcIj5cdTI3MTUgJHtmb2N1c1RyYWl0LndlYWtuZXNzTm90ZX08L3NwYW4+PC9zcGFuPlxuICAgICAgYDtcbiAgICB9IGVsc2Uge1xuICAgICAgdG9vbHRpcEh0bWwgPSBgXG4gICAgICAgIDxzcGFuPjxzcGFuIGNsYXNzPVwidG9vbHRpcC1zdHJvbmdcIj5Gb3JlY2FzdCAoJHtiaW9tZS5zaG9ydE5hbWV9KTo8L3NwYW4+ICR7YmlvbWUuZm9yZWNhc3RIaW50fTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gc3R5bGU9XCJjb2xvcjojOTRhM2I4O1wiPiR7dGhpcy5pc1RvdWNoID8gJ1RhcCcgOiAnQ2xpY2snfSB0cmFpdHMgdG8gZXF1aXAgb24geW91ciBjcmVhdHVyZTwvc3Bhbj5cbiAgICAgIGA7XG4gICAgfVxuXG4gICAgdGhpcy5sYWJEb2NrRWwuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImxhYi1tYWluLXBhbmVsXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJsYWItdG9wLXN0cmlwXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImJ1ZGdldC13cmFwXCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImJ1ZGdldC10aXRsZVwiPlx1MjZBMSBNRVRBQk9MSUMgQlVER0VUOiAke2J1ZGdldFVzZWR9LyR7YnVkZ2V0TWF4fTwvc3Bhbj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJidWRnZXQtcGlwc1wiPiR7cGlwc0h0bWx9PC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgaWQ9XCJidG4tbGF1bmNoXCIgY2xhc3M9XCJsYWItYnRuIGxhYi1idG4tYW1iZXJcIj5cbiAgICAgICAgICAgIExBVU5DSCBFWFBFRElUSU9OIFx1MjE5MlxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRvb2x0aXAtc3RyaXBcIj4ke3Rvb2x0aXBIdG1sfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwidHJhaXQtZ3JpZFwiPlxuICAgICAgICAgICR7VFJBSVRTLm1hcCgodCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgaXNFcSA9IGVxdWlwcGVkVHJhaXRzLmluY2x1ZGVzKHQuaWQpO1xuICAgICAgICAgICAgY29uc3QgY2FudEFmZm9yZCA9ICFpc0VxICYmIGJ1ZGdldFVzZWQgKyB0LmNvc3QgPiBidWRnZXRNYXg7XG4gICAgICAgICAgICByZXR1cm4gYFxuICAgICAgICAgICAgICA8YnV0dG9uXG4gICAgICAgICAgICAgICAgdHlwZT1cImJ1dHRvblwiXG4gICAgICAgICAgICAgICAgY2xhc3M9XCJ0cmFpdC1jYXJkICR7aXNFcSA/ICdlcXVpcHBlZCcgOiAnJ30gJHtjYW50QWZmb3JkID8gJ2NhbnQtYWZmb3JkJyA6ICcnfVwiXG4gICAgICAgICAgICAgICAgZGF0YS10cmFpdD1cIiR7dC5pZH1cIlxuICAgICAgICAgICAgICA+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0cmFpdC1raW5kLWJhZGdlICR7dC5raW5kfVwiPiR7dC5raW5kID09PSAnYmVoYXZpb3JhbCcgPyAnQkVIJyA6ICdTVFInfTwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInRyYWl0LWNvc3QtYmFkZ2VcIj4ke3QuY29zdH1cdTI2QTE8L3NwYW4+XG4gICAgICAgICAgICAgICAgPGltZyBjbGFzcz1cInRyYWl0LXRodW1iXCIgc3JjPVwiJHt0LnNwcml0ZVBhdGh9XCIgYWx0PVwiJHt0Lm5hbWV9XCIgd2lkdGg9XCI0NlwiIGhlaWdodD1cIjQ2XCIgbG9hZGluZz1cImVhZ2VyXCIgZGVjb2Rpbmc9XCJzeW5jXCIgLz5cbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInRyYWl0LW5hbWVcIj4ke3Quc2hvcnROYW1lfTwvc3Bhbj5cbiAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICBgO1xuICAgICAgICAgIH0pLmpvaW4oJycpfVxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLmxhYkRvY2tFbC5xdWVyeVNlbGVjdG9yKCcjYnRuLWxhdW5jaCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYWN0aW9ucy5vbkxhdW5jaEV4cGVkaXRpb24oKTtcbiAgICB9KTtcblxuICAgIHRoaXMubGFiRG9ja0VsLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS10cmFpdF0nKS5mb3JFYWNoKChjYXJkKSA9PiB7XG4gICAgICBjb25zdCBpZCA9IGNhcmQuZGF0YXNldC50cmFpdCBhcyBUcmFpdElkO1xuICAgICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdtb3VzZWVudGVyJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmhvdmVyZWRUcmFpdCA9IGlkO1xuICAgICAgICB0aGlzLnVwZGF0ZVRvb2x0aXBPbmx5KCk7XG4gICAgICB9KTtcbiAgICAgIGNhcmQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuaG92ZXJlZFRyYWl0ID0gaWQ7XG4gICAgICAgIHRoaXMuYWN0aW9ucy5vblRvZ2dsZVRyYWl0KGlkKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVUb29sdGlwT25seSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc3RhdGUgfHwgdGhpcy5zdGF0ZS5waGFzZSAhPT0gJ2xhYicpIHJldHVybjtcbiAgICBjb25zdCBzdHJpcCA9IHRoaXMubGFiRG9ja0VsLnF1ZXJ5U2VsZWN0b3IoJy50b29sdGlwLXN0cmlwJyk7XG4gICAgaWYgKCFzdHJpcCB8fCAhdGhpcy5ob3ZlcmVkVHJhaXQpIHJldHVybjtcbiAgICBjb25zdCB0ID0gVFJBSVRfTUFQW3RoaXMuaG92ZXJlZFRyYWl0XTtcbiAgICBzdHJpcC5pbm5lckhUTUwgPSBgXG4gICAgICA8c3Bhbj48c3BhbiBjbGFzcz1cInRvb2x0aXAtc3Ryb25nXCI+JHt0Lm5hbWV9ICgke3QuY29zdH1cdTI2QTEpOjwvc3Bhbj4gJHt0LnN1bW1hcnl9PC9zcGFuPlxuICAgICAgPHNwYW4+PHNwYW4gY2xhc3M9XCJ0b29sdGlwLWdvb2RcIj5cdTI3MTMgJHt0LnN0cmVuZ3RoTm90ZX08L3NwYW4+ICZuYnNwO3wmbmJzcDsgPHNwYW4gY2xhc3M9XCJ0b29sdGlwLWJhZFwiPlx1MjcxNSAke3Qud2Vha25lc3NOb3RlfTwvc3Bhbj48L3NwYW4+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRXhwZWRpdGlvbkh1ZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc3RhdGUpIHJldHVybjtcbiAgICBjb25zdCB7IHZpdGFscywgYmlvbWVJZCwgc2NvcmUgfSA9IHRoaXMuc3RhdGU7XG4gICAgY29uc3QgYmlvbWUgPSBCSU9NRVNbYmlvbWVJZF07XG4gICAgY29uc3QgdGVtcFBjdCA9ICgodml0YWxzLnRlbXBlcmF0dXJlICsgMTAwKSAvIDIwMCkgKiAxMDA7XG4gICAgY29uc3QgdGVtcFN0YXR1cyA9XG4gICAgICB2aXRhbHMudGVtcGVyYXR1cmUgPiA1NVxuICAgICAgICA/ICdIT1QhJ1xuICAgICAgICA6IHZpdGFscy50ZW1wZXJhdHVyZSA8IC01NVxuICAgICAgICAgID8gJ0NPTEQhJ1xuICAgICAgICAgIDogJ09QVElNQUwnO1xuICAgIGNvbnN0IHRlbXBXYXJuID0gTWF0aC5hYnModml0YWxzLnRlbXBlcmF0dXJlKSA+IDY1ID8gJ21ldGVyLXdhcm4nIDogJyc7XG4gICAgY29uc3QgaHlkcm9XYXJuID0gdml0YWxzLmh5ZHJhdGlvbiA8IDI4ID8gJ21ldGVyLXdhcm4nIDogJyc7XG4gICAgY29uc3QgZW5lcmd5V2FybiA9IHZpdGFscy5pc1Nsb3dlZCA/ICdtZXRlci13YXJuJyA6ICcnO1xuICAgIGNvbnN0IGVuZXJneUNvbG9yID0gdml0YWxzLmlzU2xvd2VkID8gJyNlZjQ0NDQnIDogJyNmYWNjMTUnO1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby5pc011dGVkKCk7XG5cbiAgICB0aGlzLmV4cEh1ZEVsLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJleHAtdG9wLXJvd1wiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibWV0ZXJzLWdyaWRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0ZXItYm94ICR7dGVtcFdhcm59XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0ZXItbGFiZWwtcm93XCI+XG4gICAgICAgICAgICAgIDxzcGFuPlx1RDgzQ1x1REYyMSBCT0RZIFRFTVA8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuPiR7dGVtcFN0YXR1c308L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRlci10cmFjayB0ZW1wLXRyYWNrXCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0ZW1wLW1hcmtlclwiIHN0eWxlPVwibGVmdDoke3RlbXBQY3QudG9GaXhlZCgxKX0lXCI+PC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRlci1ib3ggJHtoeWRyb1dhcm59XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0ZXItbGFiZWwtcm93XCI+XG4gICAgICAgICAgICAgIDxzcGFuPlx1RDgzRFx1RENBNyBIWURSQVRJT048L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuPiR7TWF0aC5yb3VuZCh2aXRhbHMuaHlkcmF0aW9uKX0lPC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0ZXItdHJhY2tcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldGVyLWZpbGxcIiBzdHlsZT1cIndpZHRoOiR7dml0YWxzLmh5ZHJhdGlvbi50b0ZpeGVkKDEpfSU7YmFja2dyb3VuZDojMzhiZGY4O1wiPjwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWV0ZXItYm94ICR7ZW5lcmd5V2Fybn1cIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRlci1sYWJlbC1yb3dcIj5cbiAgICAgICAgICAgICAgPHNwYW4+XHUyNkExIEVORVJHWTwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4+JHt2aXRhbHMuaXNTbG93ZWQgPyAnU0xPV0VEIScgOiBgJHtNYXRoLnJvdW5kKHZpdGFscy5lbmVyZ3kpfSVgfTwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1ldGVyLXRyYWNrXCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRlci1maWxsXCIgc3R5bGU9XCJ3aWR0aDoke3ZpdGFscy5lbmVyZ3kudG9GaXhlZCgxKX0lO2JhY2tncm91bmQ6JHtlbmVyZ3lDb2xvcn07XCI+PC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cInByb2dyZXNzLWJveFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtZXRlci1sYWJlbC1yb3dcIiBzdHlsZT1cIm1hcmdpbi1ib3R0b206MnB4O1wiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJmb250LWRpc3BsYXlcIiBzdHlsZT1cImZvbnQtc2l6ZToxNHB4O1wiPiR7YmlvbWUubmFtZS50b1VwcGVyQ2FzZSgpfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuPiR7TWF0aC5yb3VuZCh2aXRhbHMucHJvZ3Jlc3MgKiAxMDApfSUgXHUyMDIyICR7c2NvcmV9IFBUUzwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicHJvZ3Jlc3MtdHJhY2tcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwcm9ncmVzcy1maWxsXCIgc3R5bGU9XCJ3aWR0aDokeyh2aXRhbHMucHJvZ3Jlc3MgKiAxMDApLnRvRml4ZWQoMSl9JVwiPjwvZGl2PlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJkaXNydXB0aW9uLXBpblwiIHN0eWxlPVwibGVmdDoke01hdGgucm91bmQoYmlvbWUuZGlzcnVwdGlvbkF0ICogMTAwKX0lXCIgdGl0bGU9XCIke2Jpb21lLmRpc3J1cHRpb25OYW1lfVwiPiE8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGlkPVwiYnRuLW11dGUtZXhwXCIgY2xhc3M9XCJsYWItYnRuIGxhYi1idG4tY3JlYW0gbGFiLWJ0bi1zbSBwb2ludGVyLWF1dG9cIiBhcmlhLWxhYmVsPVwiVG9nZ2xlIEF1ZGlvXCI+XG4gICAgICAgICAgJHttdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSd9XG4gICAgICAgIDwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMuZXhwSHVkRWwucXVlcnlTZWxlY3RvcignI2J0bi1tdXRlLWV4cCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYWN0aW9ucy5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMucmVuZGVyRXhwZWRpdGlvbkh1ZCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJEaXNydXB0aW9uQmFubmVyKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5kaXNydXB0aW9uVGV4dCB8fCB0aGlzLnN0YXRlPy5waGFzZSAhPT0gJ2V4cGVkaXRpb24nKSB7XG4gICAgICB0aGlzLmRpc3J1cHRpb25FbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5kaXNydXB0aW9uRWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5kaXNydXB0aW9uRWwudGV4dENvbnRlbnQgPSB0aGlzLmRpc3J1cHRpb25UZXh0O1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJFeHBlZGl0aW9uQm90dG9tKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zdGF0ZSkgcmV0dXJuO1xuICAgIGNvbnN0IHsgZXF1aXBwZWRUcmFpdHMgfSA9IHRoaXMuc3RhdGU7XG5cbiAgICBjb25zdCBjaGlwc0h0bWwgPVxuICAgICAgZXF1aXBwZWRUcmFpdHMubGVuZ3RoID4gMFxuICAgICAgICA/IGVxdWlwcGVkVHJhaXRzXG4gICAgICAgICAgICAubWFwKChpZCkgPT4ge1xuICAgICAgICAgICAgICBjb25zdCB0ID0gVFJBSVRfTUFQW2lkXTtcbiAgICAgICAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cInNoZWQtY2hpcFwiIGRhdGEtc2hlZD1cIiR7dC5pZH1cIj5cbiAgICAgICAgICAgICAgICAgIDxpbWcgc3JjPVwiJHt0LnNwcml0ZVBhdGh9XCIgYWx0PVwiJHt0LnNob3J0TmFtZX1cIiAvPlxuICAgICAgICAgICAgICAgICAgPHNwYW4+JHt0LnNob3J0TmFtZX08L3NwYW4+XG4gICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNoZWQtdGFnXCI+U0hFRCArJHtTSEVEX0VORVJHWV9SRUNPVkVSWX1cdTI2QTE8L3NwYW4+XG4gICAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICAgIGA7XG4gICAgICAgICAgICB9KVxuICAgICAgICAgICAgLmpvaW4oJycpXG4gICAgICAgIDogYDxzcGFuIHN0eWxlPVwiZm9udC1zaXplOjEycHg7Y29sb3I6I2NiZDVlMTtcIj5ObyB0cmFpdHMgbGVmdCB0byBzaGVkPC9zcGFuPmA7XG5cbiAgICBjb25zdCBoaW50ID0gdGhpcy5pc1RvdWNoXG4gICAgICA/ICdEcmFnIHVwL2Rvd24gdG8gZ3JhYiBFbmVyZ3kgJiBXYXRlciBvcmJzJ1xuICAgICAgOiAnVy9TIG9yIFx1MjE5MS9cdTIxOTMgdG8gc3RlZXIgXHUyMDIyIENsaWNrIGFueSB0cmFpdCB0byBFbWVyZ2VuY3kgU2hlZCc7XG5cbiAgICB0aGlzLmV4cEJvdHRvbUVsLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJzaGVkLWJhciBwb2ludGVyLWF1dG9cIj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJzaGVkLXRpdGxlXCI+RU1FUkdFTkNZIFNIRUQ6PC9zcGFuPlxuICAgICAgICAke2NoaXBzSHRtbH1cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImNvbnRyb2xzLWhpbnRcIj4ke2hpbnR9PC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMuZXhwQm90dG9tRWwucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLXNoZWRdJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYWN0aW9ucy5vblNoZWRUcmFpdChidG4uZGF0YXNldC5zaGVkIGFzIFRyYWl0SWQpO1xuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclJlc3VsdE1vZGFsKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sYXN0UmVzdWx0KSByZXR1cm47XG4gICAgY29uc3QgciA9IHRoaXMubGFzdFJlc3VsdDtcbiAgICBjb25zdCBpc1dpbiA9IHIua2luZCAhPT0gJ21ldGFib2xpY19jcmFzaCc7XG5cbiAgICB0aGlzLnJlc3VsdE1vZGFsRWwuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInJlc3VsdC1jYXJkXCI+XG4gICAgICAgIDxoMiBjbGFzcz1cInJlc3VsdC10aXRsZSAke2lzV2luID8gJ3dpbicgOiAnY3Jhc2gnfVwiPiR7ci50aXRsZX08L2gyPlxuICAgICAgICA8cCBjbGFzcz1cInJlc3VsdC1ib2R5XCI+JHtyLnN1YnRpdGxlfTwvcD5cbiAgICAgICAgPGRpdiBjbGFzcz1cInJlc3VsdC1ub3Rlc1wiPlxuICAgICAgICAgICR7ci5ub3Rlcy5tYXAoKG4pID0+IGA8ZGl2Plx1MjAyMiAke259PC9kaXY+YCkuam9pbignJyl9XG4gICAgICAgICAgPGRpdiBzdHlsZT1cIm1hcmdpbi10b3A6NHB4O2ZvbnQtd2VpZ2h0OjcwMDtcIj5cbiAgICAgICAgICAgICR7aXNXaW4gPyBgRXhwZWRpdGlvbiBCb251czogKyR7ci5zY29yZUVhcm5lZH0gUFRTIFx1MjAyMiBgIDogJyd9VG90YWwgU2NvcmU6ICR7ci50b3RhbFNjb3JlfSBQVFNcbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJyZXN1bHQtYWN0aW9uc1wiPlxuICAgICAgICAgICR7XG4gICAgICAgICAgICByLmNhbkFkdmFuY2VcbiAgICAgICAgICAgICAgPyBgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgaWQ9XCJidG4tbmV4dC1iaW9tZVwiIGNsYXNzPVwibGFiLWJ0biBsYWItYnRuLXByaW1hcnlcIj5cbiAgICAgICAgICAgICAgICAgICAke3Iua2luZCA9PT0gJ2dyYW5kX3ZpY3RvcnknID8gJ1BMQVkgTkVYVCBCSU9NRSBcdTIxOTInIDogJ05FWFQgQklPTUUgTEFCIFx1MjE5Mid9XG4gICAgICAgICAgICAgICAgIDwvYnV0dG9uPmBcbiAgICAgICAgICAgICAgOiAnJ1xuICAgICAgICAgIH1cbiAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBpZD1cImJ0bi1iYWNrLWxhYlwiIGNsYXNzPVwibGFiLWJ0biAke3IuY2FuQWR2YW5jZSA/ICdsYWItYnRuLWNyZWFtJyA6ICdsYWItYnRuLWFtYmVyJ31cIj5cbiAgICAgICAgICAgICR7ci5jYW5BZHZhbmNlID8gJ1JFLUNVU1RPTUlaRScgOiAnQkFDSyBUTyBCSU8tRE9NRSBMQUInfVxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLnJlc3VsdE1vZGFsRWwucXVlcnlTZWxlY3RvcignI2J0bi1uZXh0LWJpb21lJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hY3Rpb25zLm9uQWR2YW5jZUJpb21lKCk7XG4gICAgfSk7XG4gICAgdGhpcy5yZXN1bHRNb2RhbEVsLnF1ZXJ5U2VsZWN0b3IoJyNidG4tYmFjay1sYWInKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmFjdGlvbnMub25SZXRyeUJpb21lKCk7XG4gICAgfSk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFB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VixlQUFlO0FBQUEsUUFDZixXQUFXLEtBQUssSUFBSSxLQUFLLFdBQVcsS0FBSyxLQUFLO0FBQUEsUUFDOUMsZUFBZSxLQUFLO0FBQUEsUUFDcEIsT0FBTyxNQUFNLFFBQVE7QUFBQSxNQUN2QixDQUFDO0FBQUEsSUFDSDtBQUVBLFFBQUksR0FBRyxlQUFlLE9BQU87QUFFN0IscUJBQWlCLE1BQU07QUFDckIsWUFBTSxPQUFPLE1BQU0sWUFBWTtBQUMvQixhQUFPO0FBQUEsUUFDTCxlQUFlO0FBQUEsUUFDZixXQUFXLEtBQUssSUFBSSxLQUFLLFdBQVcsS0FBSyxLQUFLO0FBQUEsUUFDOUMsZUFBZSxLQUFLO0FBQUEsUUFDcEIsT0FBTyxNQUFNLFFBQVE7QUFBQSxNQUN2QjtBQUFBLElBQ0YsQ0FBQztBQUdELGFBQVMsRUFDTixLQUFLLENBQUMsVUFBVTtBQUNmLFlBQU0sU0FBUyxNQUFNLEtBQUs7QUFDMUIsWUFBTSxrQkFBa0IsTUFBTSxXQUFXLE1BQU0sYUFBYTtBQUFBLElBQzlELENBQUMsRUFDQSxNQUFNLE1BQU07QUFBQSxJQUFDLENBQUM7QUFHakIsV0FBTyxPQUFPO0FBQUEsTUFDWixJQUFJLFFBQVE7QUFDVixlQUFPLE1BQU0sWUFBWTtBQUFBLE1BQzNCO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sSUFBSSxPQUFPO0FBQUEsTUFDbkI7QUFBQSxNQUNBLFFBQVE7QUFDTixjQUFNLE1BQU07QUFBQSxNQUNkO0FBQUEsTUFDQSxTQUFTO0FBQ1AsY0FBTSxPQUFPO0FBQUEsTUFDZjtBQUFBLE1BQ0EsV0FBVztBQUNULGNBQU0sU0FBUztBQUFBLE1BQ2pCO0FBQUEsTUFDQSxtQkFBbUI7QUFDakIsY0FBTSxpQkFBaUI7QUFBQSxNQUN6QjtBQUFBLE1BQ0EsWUFBWSxJQUFhO0FBQ3ZCLGNBQU0sWUFBWSxFQUFFO0FBQUEsTUFDdEI7QUFBQSxNQUNBLFVBQVUsSUFBYTtBQUNyQixjQUFNLFVBQVUsRUFBRTtBQUFBLE1BQ3BCO0FBQUEsTUFDQSxZQUFZLElBQWE7QUFDdkIsY0FBTSxZQUFZLEVBQUU7QUFBQSxNQUN0QjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsT0FBSzsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgIkhvd2xlckdsb2JhbCIsICJIb3dsZXIiLCAiZSIsICJpIiwgIkhvd2wiLCAiU291bmQiLCAiaW1wb3J0X3BoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIiwgImJvYiIsICJQaGFzZXIiXQp9Cg==
