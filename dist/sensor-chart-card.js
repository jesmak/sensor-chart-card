/*! sensor-chart-card 1.0.0 | MIT License */
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __decorateClass = (decorators, target, key, kind) => {
  var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
  for (var i5 = decorators.length - 1, decorator; i5 >= 0; i5--)
    if (decorator = decorators[i5])
      result = (kind ? decorator(target, key, result) : decorator(result)) || result;
  if (kind && result) __defProp(target, key, result);
  return result;
};

// node_modules/@lit/reactive-element/css-tag.js
var t = globalThis;
var e = t.ShadowRoot && (void 0 === t.ShadyCSS || t.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype;
var s = /* @__PURE__ */ Symbol();
var o = /* @__PURE__ */ new WeakMap();
var n = class {
  constructor(t4, e5, o6) {
    if (this._$cssResult$ = true, o6 !== s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t4, this.t = e5;
  }
  get styleSheet() {
    let t4 = this.o;
    const s4 = this.t;
    if (e && void 0 === t4) {
      const e5 = void 0 !== s4 && 1 === s4.length;
      e5 && (t4 = o.get(s4)), void 0 === t4 && ((this.o = t4 = new CSSStyleSheet()).replaceSync(this.cssText), e5 && o.set(s4, t4));
    }
    return t4;
  }
  toString() {
    return this.cssText;
  }
};
var r = (t4) => new n("string" == typeof t4 ? t4 : t4 + "", void 0, s);
var i = (t4, ...e5) => {
  const o6 = 1 === t4.length ? t4[0] : e5.reduce((e6, s4, o7) => e6 + ((t5) => {
    if (true === t5._$cssResult$) return t5.cssText;
    if ("number" == typeof t5) return t5;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + t5 + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s4) + t4[o7 + 1], t4[0]);
  return new n(o6, t4, s);
};
var S = (s4, o6) => {
  if (e) s4.adoptedStyleSheets = o6.map((t4) => t4 instanceof CSSStyleSheet ? t4 : t4.styleSheet);
  else for (const e5 of o6) {
    const o7 = document.createElement("style"), n5 = t.litNonce;
    void 0 !== n5 && o7.setAttribute("nonce", n5), o7.textContent = e5.cssText, s4.appendChild(o7);
  }
};
var c = e ? (t4) => t4 : (t4) => t4 instanceof CSSStyleSheet ? ((t5) => {
  let e5 = "";
  for (const s4 of t5.cssRules) e5 += s4.cssText;
  return r(e5);
})(t4) : t4;

// node_modules/@lit/reactive-element/reactive-element.js
var { is: i2, defineProperty: e2, getOwnPropertyDescriptor: h, getOwnPropertyNames: r2, getOwnPropertySymbols: o2, getPrototypeOf: n2 } = Object;
var a = globalThis;
var c2 = a.trustedTypes;
var l = c2 ? c2.emptyScript : "";
var p = a.reactiveElementPolyfillSupport;
var d = (t4, s4) => t4;
var u = { toAttribute(t4, s4) {
  switch (s4) {
    case Boolean:
      t4 = t4 ? l : null;
      break;
    case Object:
    case Array:
      t4 = null == t4 ? t4 : JSON.stringify(t4);
  }
  return t4;
}, fromAttribute(t4, s4) {
  let i5 = t4;
  switch (s4) {
    case Boolean:
      i5 = null !== t4;
      break;
    case Number:
      i5 = null === t4 ? null : Number(t4);
      break;
    case Object:
    case Array:
      try {
        i5 = JSON.parse(t4);
      } catch (t5) {
        i5 = null;
      }
  }
  return i5;
} };
var f = (t4, s4) => !i2(t4, s4);
var b = { attribute: true, type: String, converter: u, reflect: false, useDefault: false, hasChanged: f };
Symbol.metadata ?? (Symbol.metadata = /* @__PURE__ */ Symbol("metadata")), a.litPropertyMetadata ?? (a.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
var y = class extends HTMLElement {
  static addInitializer(t4) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t4);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t4, s4 = b) {
    if (s4.state && (s4.attribute = false), this._$Ei(), this.prototype.hasOwnProperty(t4) && ((s4 = Object.create(s4)).wrapped = true), this.elementProperties.set(t4, s4), !s4.noAccessor) {
      const i5 = /* @__PURE__ */ Symbol(), h3 = this.getPropertyDescriptor(t4, i5, s4);
      void 0 !== h3 && e2(this.prototype, t4, h3);
    }
  }
  static getPropertyDescriptor(t4, s4, i5) {
    const { get: e5, set: r6 } = h(this.prototype, t4) ?? { get() {
      return this[s4];
    }, set(t5) {
      this[s4] = t5;
    } };
    return { get: e5, set(s5) {
      const h3 = e5?.call(this);
      r6?.call(this, s5), this.requestUpdate(t4, h3, i5);
    }, configurable: true, enumerable: true };
  }
  static getPropertyOptions(t4) {
    return this.elementProperties.get(t4) ?? b;
  }
  static _$Ei() {
    if (this.hasOwnProperty(d("elementProperties"))) return;
    const t4 = n2(this);
    t4.finalize(), void 0 !== t4.l && (this.l = [...t4.l]), this.elementProperties = new Map(t4.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(d("finalized"))) return;
    if (this.finalized = true, this._$Ei(), this.hasOwnProperty(d("properties"))) {
      const t5 = this.properties, s4 = [...r2(t5), ...o2(t5)];
      for (const i5 of s4) this.createProperty(i5, t5[i5]);
    }
    const t4 = this[Symbol.metadata];
    if (null !== t4) {
      const s4 = litPropertyMetadata.get(t4);
      if (void 0 !== s4) for (const [t5, i5] of s4) this.elementProperties.set(t5, i5);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t5, s4] of this.elementProperties) {
      const i5 = this._$Eu(t5, s4);
      void 0 !== i5 && this._$Eh.set(i5, t5);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(s4) {
    const i5 = [];
    if (Array.isArray(s4)) {
      const e5 = new Set(s4.flat(1 / 0).reverse());
      for (const s5 of e5) i5.unshift(c(s5));
    } else void 0 !== s4 && i5.push(c(s4));
    return i5;
  }
  static _$Eu(t4, s4) {
    const i5 = s4.attribute;
    return false === i5 ? void 0 : "string" == typeof i5 ? i5 : "string" == typeof t4 ? t4.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = false, this.hasUpdated = false, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((t4) => this.enableUpdating = t4), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t4) => t4(this));
  }
  addController(t4) {
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t4), void 0 !== this.renderRoot && this.isConnected && t4.hostConnected?.();
  }
  removeController(t4) {
    this._$EO?.delete(t4);
  }
  _$E_() {
    const t4 = /* @__PURE__ */ new Map(), s4 = this.constructor.elementProperties;
    for (const i5 of s4.keys()) this.hasOwnProperty(i5) && (t4.set(i5, this[i5]), delete this[i5]);
    t4.size > 0 && (this._$Ep = t4);
  }
  createRenderRoot() {
    const t4 = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return S(t4, this.constructor.elementStyles), t4;
  }
  connectedCallback() {
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(true), this._$EO?.forEach((t4) => t4.hostConnected?.());
  }
  enableUpdating(t4) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t4) => t4.hostDisconnected?.());
  }
  attributeChangedCallback(t4, s4, i5) {
    this._$AK(t4, i5);
  }
  _$ET(t4, s4) {
    const i5 = this.constructor.elementProperties.get(t4), e5 = this.constructor._$Eu(t4, i5);
    if (void 0 !== e5 && true === i5.reflect) {
      const h3 = (void 0 !== i5.converter?.toAttribute ? i5.converter : u).toAttribute(s4, i5.type);
      this._$Em = t4, null == h3 ? this.removeAttribute(e5) : this.setAttribute(e5, h3), this._$Em = null;
    }
  }
  _$AK(t4, s4) {
    const i5 = this.constructor, e5 = i5._$Eh.get(t4);
    if (void 0 !== e5 && this._$Em !== e5) {
      const t5 = i5.getPropertyOptions(e5), h3 = "function" == typeof t5.converter ? { fromAttribute: t5.converter } : void 0 !== t5.converter?.fromAttribute ? t5.converter : u;
      this._$Em = e5;
      const r6 = h3.fromAttribute(s4, t5.type);
      this[e5] = r6 ?? this._$Ej?.get(e5) ?? r6, this._$Em = null;
    }
  }
  requestUpdate(t4, s4, i5, e5 = false, h3) {
    if (void 0 !== t4) {
      const r6 = this.constructor;
      if (false === e5 && (h3 = this[t4]), i5 ?? (i5 = r6.getPropertyOptions(t4)), !((i5.hasChanged ?? f)(h3, s4) || i5.useDefault && i5.reflect && h3 === this._$Ej?.get(t4) && !this.hasAttribute(r6._$Eu(t4, i5)))) return;
      this.C(t4, s4, i5);
    }
    false === this.isUpdatePending && (this._$ES = this._$EP());
  }
  C(t4, s4, { useDefault: i5, reflect: e5, wrapped: h3 }, r6) {
    i5 && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t4) && (this._$Ej.set(t4, r6 ?? s4 ?? this[t4]), true !== h3 || void 0 !== r6) || (this._$AL.has(t4) || (this.hasUpdated || i5 || (s4 = void 0), this._$AL.set(t4, s4)), true === e5 && this._$Em !== t4 && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t4));
  }
  async _$EP() {
    this.isUpdatePending = true;
    try {
      await this._$ES;
    } catch (t5) {
      Promise.reject(t5);
    }
    const t4 = this.scheduleUpdate();
    return null != t4 && await t4, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [t6, s5] of this._$Ep) this[t6] = s5;
        this._$Ep = void 0;
      }
      const t5 = this.constructor.elementProperties;
      if (t5.size > 0) for (const [s5, i5] of t5) {
        const { wrapped: t6 } = i5, e5 = this[s5];
        true !== t6 || this._$AL.has(s5) || void 0 === e5 || this.C(s5, void 0, i5, e5);
      }
    }
    let t4 = false;
    const s4 = this._$AL;
    try {
      t4 = this.shouldUpdate(s4), t4 ? (this.willUpdate(s4), this._$EO?.forEach((t5) => t5.hostUpdate?.()), this.update(s4)) : this._$EM();
    } catch (s5) {
      throw t4 = false, this._$EM(), s5;
    }
    t4 && this._$AE(s4);
  }
  willUpdate(t4) {
  }
  _$AE(t4) {
    this._$EO?.forEach((t5) => t5.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = true, this.firstUpdated(t4)), this.updated(t4);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = false;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(t4) {
    return true;
  }
  update(t4) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t5) => this._$ET(t5, this[t5]))), this._$EM();
  }
  updated(t4) {
  }
  firstUpdated(t4) {
  }
};
y.elementStyles = [], y.shadowRootOptions = { mode: "open" }, y[d("elementProperties")] = /* @__PURE__ */ new Map(), y[d("finalized")] = /* @__PURE__ */ new Map(), p?.({ ReactiveElement: y }), (a.reactiveElementVersions ?? (a.reactiveElementVersions = [])).push("2.1.2");

// node_modules/lit-html/lit-html.js
var t2 = globalThis;
var i3 = (t4) => t4;
var s2 = t2.trustedTypes;
var e3 = s2 ? s2.createPolicy("lit-html", { createHTML: (t4) => t4 }) : void 0;
var h2 = "$lit$";
var o3 = `lit$${Math.random().toFixed(9).slice(2)}$`;
var n3 = "?" + o3;
var r3 = `<${n3}>`;
var l2 = document;
var c3 = () => l2.createComment("");
var a2 = (t4) => null === t4 || "object" != typeof t4 && "function" != typeof t4;
var u2 = Array.isArray;
var d2 = (t4) => u2(t4) || "function" == typeof t4?.[Symbol.iterator];
var f2 = "[ 	\n\f\r]";
var v = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g;
var _ = /-->/g;
var m = />/g;
var p2 = RegExp(`>|${f2}(?:([^\\s"'>=/]+)(${f2}*=${f2}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g");
var g = /'/g;
var $ = /"/g;
var y2 = /^(?:script|style|textarea|title)$/i;
var x = (t4) => (i5, ...s4) => ({ _$litType$: t4, strings: i5, values: s4 });
var b2 = x(1);
var w = x(2);
var T = x(3);
var E = /* @__PURE__ */ Symbol.for("lit-noChange");
var A = /* @__PURE__ */ Symbol.for("lit-nothing");
var C = /* @__PURE__ */ new WeakMap();
var P = l2.createTreeWalker(l2, 129);
function V(t4, i5) {
  if (!u2(t4) || !t4.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return void 0 !== e3 ? e3.createHTML(i5) : i5;
}
var N = (t4, i5) => {
  const s4 = t4.length - 1, e5 = [];
  let n5, l3 = 2 === i5 ? "<svg>" : 3 === i5 ? "<math>" : "", c4 = v;
  for (let i6 = 0; i6 < s4; i6++) {
    const s5 = t4[i6];
    let a3, u3, d3 = -1, f3 = 0;
    for (; f3 < s5.length && (c4.lastIndex = f3, u3 = c4.exec(s5), null !== u3); ) f3 = c4.lastIndex, c4 === v ? "!--" === u3[1] ? c4 = _ : void 0 !== u3[1] ? c4 = m : void 0 !== u3[2] ? (y2.test(u3[2]) && (n5 = RegExp("</" + u3[2], "g")), c4 = p2) : void 0 !== u3[3] && (c4 = p2) : c4 === p2 ? ">" === u3[0] ? (c4 = n5 ?? v, d3 = -1) : void 0 === u3[1] ? d3 = -2 : (d3 = c4.lastIndex - u3[2].length, a3 = u3[1], c4 = void 0 === u3[3] ? p2 : '"' === u3[3] ? $ : g) : c4 === $ || c4 === g ? c4 = p2 : c4 === _ || c4 === m ? c4 = v : (c4 = p2, n5 = void 0);
    const x2 = c4 === p2 && t4[i6 + 1].startsWith("/>") ? " " : "";
    l3 += c4 === v ? s5 + r3 : d3 >= 0 ? (e5.push(a3), s5.slice(0, d3) + h2 + s5.slice(d3) + o3 + x2) : s5 + o3 + (-2 === d3 ? i6 : x2);
  }
  return [V(t4, l3 + (t4[s4] || "<?>") + (2 === i5 ? "</svg>" : 3 === i5 ? "</math>" : "")), e5];
};
var S2 = class _S {
  constructor({ strings: t4, _$litType$: i5 }, e5) {
    let r6;
    this.parts = [];
    let l3 = 0, a3 = 0;
    const u3 = t4.length - 1, d3 = this.parts, [f3, v2] = N(t4, i5);
    if (this.el = _S.createElement(f3, e5), P.currentNode = this.el.content, 2 === i5 || 3 === i5) {
      const t5 = this.el.content.firstChild;
      t5.replaceWith(...t5.childNodes);
    }
    for (; null !== (r6 = P.nextNode()) && d3.length < u3; ) {
      if (1 === r6.nodeType) {
        if (r6.hasAttributes()) for (const t5 of r6.getAttributeNames()) if (t5.endsWith(h2)) {
          const i6 = v2[a3++], s4 = r6.getAttribute(t5).split(o3), e6 = /([.?@])?(.*)/.exec(i6);
          d3.push({ type: 1, index: l3, name: e6[2], strings: s4, ctor: "." === e6[1] ? I : "?" === e6[1] ? L : "@" === e6[1] ? z : H }), r6.removeAttribute(t5);
        } else t5.startsWith(o3) && (d3.push({ type: 6, index: l3 }), r6.removeAttribute(t5));
        if (y2.test(r6.tagName)) {
          const t5 = r6.textContent.split(o3), i6 = t5.length - 1;
          if (i6 > 0) {
            r6.textContent = s2 ? s2.emptyScript : "";
            for (let s4 = 0; s4 < i6; s4++) r6.append(t5[s4], c3()), P.nextNode(), d3.push({ type: 2, index: ++l3 });
            r6.append(t5[i6], c3());
          }
        }
      } else if (8 === r6.nodeType) if (r6.data === n3) d3.push({ type: 2, index: l3 });
      else {
        let t5 = -1;
        for (; -1 !== (t5 = r6.data.indexOf(o3, t5 + 1)); ) d3.push({ type: 7, index: l3 }), t5 += o3.length - 1;
      }
      l3++;
    }
  }
  static createElement(t4, i5) {
    const s4 = l2.createElement("template");
    return s4.innerHTML = t4, s4;
  }
};
function M(t4, i5, s4 = t4, e5) {
  if (i5 === E) return i5;
  let h3 = void 0 !== e5 ? s4._$Co?.[e5] : s4._$Cl;
  const o6 = a2(i5) ? void 0 : i5._$litDirective$;
  return h3?.constructor !== o6 && (h3?._$AO?.(false), void 0 === o6 ? h3 = void 0 : (h3 = new o6(t4), h3._$AT(t4, s4, e5)), void 0 !== e5 ? (s4._$Co ?? (s4._$Co = []))[e5] = h3 : s4._$Cl = h3), void 0 !== h3 && (i5 = M(t4, h3._$AS(t4, i5.values), h3, e5)), i5;
}
var R = class {
  constructor(t4, i5) {
    this._$AV = [], this._$AN = void 0, this._$AD = t4, this._$AM = i5;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t4) {
    const { el: { content: i5 }, parts: s4 } = this._$AD, e5 = (t4?.creationScope ?? l2).importNode(i5, true);
    P.currentNode = e5;
    let h3 = P.nextNode(), o6 = 0, n5 = 0, r6 = s4[0];
    for (; void 0 !== r6; ) {
      if (o6 === r6.index) {
        let i6;
        2 === r6.type ? i6 = new k(h3, h3.nextSibling, this, t4) : 1 === r6.type ? i6 = new r6.ctor(h3, r6.name, r6.strings, this, t4) : 6 === r6.type && (i6 = new Z(h3, this, t4)), this._$AV.push(i6), r6 = s4[++n5];
      }
      o6 !== r6?.index && (h3 = P.nextNode(), o6++);
    }
    return P.currentNode = l2, e5;
  }
  p(t4) {
    let i5 = 0;
    for (const s4 of this._$AV) void 0 !== s4 && (void 0 !== s4.strings ? (s4._$AI(t4, s4, i5), i5 += s4.strings.length - 2) : s4._$AI(t4[i5])), i5++;
  }
};
var k = class _k {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t4, i5, s4, e5) {
    this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t4, this._$AB = i5, this._$AM = s4, this.options = e5, this._$Cv = e5?.isConnected ?? true;
  }
  get parentNode() {
    let t4 = this._$AA.parentNode;
    const i5 = this._$AM;
    return void 0 !== i5 && 11 === t4?.nodeType && (t4 = i5.parentNode), t4;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t4, i5 = this) {
    t4 = M(this, t4, i5), a2(t4) ? t4 === A || null == t4 || "" === t4 ? (this._$AH !== A && this._$AR(), this._$AH = A) : t4 !== this._$AH && t4 !== E && this._(t4) : void 0 !== t4._$litType$ ? this.$(t4) : void 0 !== t4.nodeType ? this.T(t4) : d2(t4) ? this.k(t4) : this._(t4);
  }
  O(t4) {
    return this._$AA.parentNode.insertBefore(t4, this._$AB);
  }
  T(t4) {
    this._$AH !== t4 && (this._$AR(), this._$AH = this.O(t4));
  }
  _(t4) {
    this._$AH !== A && a2(this._$AH) ? this._$AA.nextSibling.data = t4 : this.T(l2.createTextNode(t4)), this._$AH = t4;
  }
  $(t4) {
    const { values: i5, _$litType$: s4 } = t4, e5 = "number" == typeof s4 ? this._$AC(t4) : (void 0 === s4.el && (s4.el = S2.createElement(V(s4.h, s4.h[0]), this.options)), s4);
    if (this._$AH?._$AD === e5) this._$AH.p(i5);
    else {
      const t5 = new R(e5, this), s5 = t5.u(this.options);
      t5.p(i5), this.T(s5), this._$AH = t5;
    }
  }
  _$AC(t4) {
    let i5 = C.get(t4.strings);
    return void 0 === i5 && C.set(t4.strings, i5 = new S2(t4)), i5;
  }
  k(t4) {
    u2(this._$AH) || (this._$AH = [], this._$AR());
    const i5 = this._$AH;
    let s4, e5 = 0;
    for (const h3 of t4) e5 === i5.length ? i5.push(s4 = new _k(this.O(c3()), this.O(c3()), this, this.options)) : s4 = i5[e5], s4._$AI(h3), e5++;
    e5 < i5.length && (this._$AR(s4 && s4._$AB.nextSibling, e5), i5.length = e5);
  }
  _$AR(t4 = this._$AA.nextSibling, s4) {
    for (this._$AP?.(false, true, s4); t4 !== this._$AB; ) {
      const s5 = i3(t4).nextSibling;
      i3(t4).remove(), t4 = s5;
    }
  }
  setConnected(t4) {
    void 0 === this._$AM && (this._$Cv = t4, this._$AP?.(t4));
  }
};
var H = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t4, i5, s4, e5, h3) {
    this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t4, this.name = i5, this._$AM = e5, this.options = h3, s4.length > 2 || "" !== s4[0] || "" !== s4[1] ? (this._$AH = Array(s4.length - 1).fill(new String()), this.strings = s4) : this._$AH = A;
  }
  _$AI(t4, i5 = this, s4, e5) {
    const h3 = this.strings;
    let o6 = false;
    if (void 0 === h3) t4 = M(this, t4, i5, 0), o6 = !a2(t4) || t4 !== this._$AH && t4 !== E, o6 && (this._$AH = t4);
    else {
      const e6 = t4;
      let n5, r6;
      for (t4 = h3[0], n5 = 0; n5 < h3.length - 1; n5++) r6 = M(this, e6[s4 + n5], i5, n5), r6 === E && (r6 = this._$AH[n5]), o6 || (o6 = !a2(r6) || r6 !== this._$AH[n5]), r6 === A ? t4 = A : t4 !== A && (t4 += (r6 ?? "") + h3[n5 + 1]), this._$AH[n5] = r6;
    }
    o6 && !e5 && this.j(t4);
  }
  j(t4) {
    t4 === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t4 ?? "");
  }
};
var I = class extends H {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t4) {
    this.element[this.name] = t4 === A ? void 0 : t4;
  }
};
var L = class extends H {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t4) {
    this.element.toggleAttribute(this.name, !!t4 && t4 !== A);
  }
};
var z = class extends H {
  constructor(t4, i5, s4, e5, h3) {
    super(t4, i5, s4, e5, h3), this.type = 5;
  }
  _$AI(t4, i5 = this) {
    if ((t4 = M(this, t4, i5, 0) ?? A) === E) return;
    const s4 = this._$AH, e5 = t4 === A && s4 !== A || t4.capture !== s4.capture || t4.once !== s4.once || t4.passive !== s4.passive, h3 = t4 !== A && (s4 === A || e5);
    e5 && this.element.removeEventListener(this.name, this, s4), h3 && this.element.addEventListener(this.name, this, t4), this._$AH = t4;
  }
  handleEvent(t4) {
    "function" == typeof this._$AH ? this._$AH.call(this.options?.host ?? this.element, t4) : this._$AH.handleEvent(t4);
  }
};
var Z = class {
  constructor(t4, i5, s4) {
    this.element = t4, this.type = 6, this._$AN = void 0, this._$AM = i5, this.options = s4;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t4) {
    M(this, t4);
  }
};
var B = t2.litHtmlPolyfillSupport;
B?.(S2, k), (t2.litHtmlVersions ?? (t2.litHtmlVersions = [])).push("3.3.3");
var D = (t4, i5, s4) => {
  const e5 = s4?.renderBefore ?? i5;
  let h3 = e5._$litPart$;
  if (void 0 === h3) {
    const t5 = s4?.renderBefore ?? null;
    e5._$litPart$ = h3 = new k(i5.insertBefore(c3(), t5), t5, void 0, s4 ?? {});
  }
  return h3._$AI(t4), h3;
};

// node_modules/lit-element/lit-element.js
var s3 = globalThis;
var i4 = class extends y {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var _a;
    const t4 = super.createRenderRoot();
    return (_a = this.renderOptions).renderBefore ?? (_a.renderBefore = t4.firstChild), t4;
  }
  update(t4) {
    const r6 = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t4), this._$Do = D(r6, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(true);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(false);
  }
  render() {
    return E;
  }
};
i4._$litElement$ = true, i4["finalized"] = true, s3.litElementHydrateSupport?.({ LitElement: i4 });
var o4 = s3.litElementPolyfillSupport;
o4?.({ LitElement: i4 });
(s3.litElementVersions ?? (s3.litElementVersions = [])).push("4.2.2");

// node_modules/@lit/reactive-element/decorators/custom-element.js
var t3 = (t4) => (e5, o6) => {
  void 0 !== o6 ? o6.addInitializer(() => {
    customElements.define(t4, e5);
  }) : customElements.define(t4, e5);
};

// node_modules/@lit/reactive-element/decorators/property.js
var o5 = { attribute: true, type: String, converter: u, reflect: false, hasChanged: f };
var r4 = (t4 = o5, e5, r6) => {
  const { kind: n5, metadata: i5 } = r6;
  let s4 = globalThis.litPropertyMetadata.get(i5);
  if (void 0 === s4 && globalThis.litPropertyMetadata.set(i5, s4 = /* @__PURE__ */ new Map()), "setter" === n5 && ((t4 = Object.create(t4)).wrapped = true), s4.set(r6.name, t4), "accessor" === n5) {
    const { name: o6 } = r6;
    return { set(r7) {
      const n6 = e5.get.call(this);
      e5.set.call(this, r7), this.requestUpdate(o6, n6, t4, true, r7);
    }, init(e6) {
      return void 0 !== e6 && this.C(o6, void 0, t4, e6), e6;
    } };
  }
  if ("setter" === n5) {
    const { name: o6 } = r6;
    return function(r7) {
      const n6 = this[o6];
      e5.call(this, r7), this.requestUpdate(o6, n6, t4, true, r7);
    };
  }
  throw Error("Unsupported decorator location: " + n5);
};
function n4(t4) {
  return (e5, o6) => "object" == typeof o6 ? r4(t4, e5, o6) : ((t5, e6, o7) => {
    const r6 = e6.hasOwnProperty(o7);
    return e6.constructor.createProperty(o7, t5), r6 ? Object.getOwnPropertyDescriptor(e6, o7) : void 0;
  })(t4, e5, o6);
}

// node_modules/@lit/reactive-element/decorators/state.js
function r5(r6) {
  return n4({ ...r6, state: true, attribute: false });
}

// src/data.ts
var MINUTE = 6e4;
var HOUR = 60 * MINUTE;
var DAY = 24 * HOUR;
var MOST_RAW_POINTS = 600;
function periodFor(hours, option = "auto") {
  if (option !== "auto") return option;
  if (hours <= 6) return "raw";
  if (hours <= 48) return "5minute";
  return hours <= 14 * 24 ? "hour" : "day";
}
function lengthOf(period) {
  return { raw: 0, "5minute": 5 * MINUTE, hour: HOUR, day: DAY }[period];
}
function statisticPoints(rows, period, statistic, factor) {
  const length = lengthOf(period);
  const points = [];
  let previous;
  for (const row of rows) {
    const value = row[statistic] ?? row.mean ?? row.state;
    if (value === null || value === void 0) continue;
    if (previous !== void 0 && row.start - previous > 2.5 * length) points.push([previous + length, null]);
    points.push([row.start + length / 2, value * factor]);
    previous = row.start;
  }
  return points;
}
function historyPoints(rows, start, factor) {
  const points = rows.map((row) => [Math.max(start, (row.lc ?? row.lu) * 1e3), numberOf(row.s, factor)]);
  return thin(points, MOST_RAW_POINTS);
}
function numberOf(state, factor = 1) {
  if (state === null || state === void 0 || String(state).trim() === "") return null;
  const value = Number(state);
  return Number.isFinite(value) ? value * factor : null;
}
function thin(points, most) {
  if (points.length <= most) return points;
  const size = Math.ceil(points.length / (most / 2));
  const ends = [0, points.length - 1];
  const kept = [];
  for (let from = 0; from < points.length; from += size) {
    let low = -1;
    let high = -1;
    let gap = -1;
    for (let i5 = from; i5 < Math.min(from + size, points.length); i5++) {
      const value = points[i5][1];
      if (value === null) {
        gap = i5;
        continue;
      }
      if (low < 0 || value < points[low][1]) low = i5;
      if (high < 0 || value > points[high][1]) high = i5;
    }
    for (const i5 of [.../* @__PURE__ */ new Set([low, high, gap, ...ends.filter((end) => end >= from && end < from + size)])].filter((index) => index >= 0).sort((a3, b3) => a3 - b3))
      kept.push(points[i5]);
  }
  return kept;
}
var TIME_KEYS = ["time", "datetime", "start", "timestamp"];
function numberKeys(list) {
  if (!Array.isArray(list)) return [];
  const keys = /* @__PURE__ */ new Set();
  for (const item of list) {
    if (item === null || typeof item !== "object" || Array.isArray(item)) continue;
    for (const [key, value] of Object.entries(item)) {
      if (!TIME_KEYS.includes(key) && key !== "end" && typeof value !== "boolean" && numberOf(value) !== null) keys.add(key);
    }
  }
  return [...keys].sort((a3, b3) => Number(b3 === "value") - Number(a3 === "value"));
}
function listPoints(list, factor, key = numberKeys(list)[0] ?? "value") {
  if (!Array.isArray(list)) return [];
  const points = [];
  for (const item of list) {
    if (item === null || typeof item !== "object") continue;
    const row = item;
    const at = Array.isArray(item) ? item[0] : row[TIME_KEYS.find((name) => name in row) ?? ""];
    const time = typeof at === "number" ? at < 1e11 ? at * 1e3 : at : Date.parse(String(at));
    if (Number.isFinite(time)) points.push([time, numberOf(Array.isArray(item) ? item[1] : row[key], factor)]);
  }
  return points.sort((a3, b3) => a3[0] - b3[0]);
}
function nearest(points, time, reach) {
  let best;
  for (const point of points) {
    if (point[1] === null || Math.abs(point[0] - time) > reach) continue;
    if (!best || Math.abs(point[0] - time) < Math.abs(best[0] - time)) best = point;
  }
  return best;
}
function heldAt(points, time) {
  const next = points.findIndex(([at]) => at > time);
  const value = points[next < 0 ? points.length - 1 : next - 1]?.[1];
  return value == null || next < 0 && points.at(-1)[0] < time ? void 0 : [time, value];
}
function valueAt(points, time) {
  const next = points.findIndex(([at]) => at >= time);
  if (next < 0) return void 0;
  const [end, high] = points[next];
  if (end === time) return high === null ? void 0 : [time, high];
  const [start, low] = points[next - 1] ?? [0, null];
  return low === null || high === null ? void 0 : [time, low + (high - low) * (time - start) / (end - start)];
}
function within(points, start, end) {
  const inside = points.filter(([time]) => time > start && time < end);
  return [valueAt(points, start), ...inside, valueAt(points, end)].filter((point) => point !== void 0);
}
function peakOf(points) {
  return points.reduce(
    (best, point) => point[1] !== null && (!best || point[1] > best[1]) ? point : best,
    void 0
  );
}
function lastOf(points) {
  return points.filter((point) => point[1] !== null).at(-1);
}

// src/editor-parts.ts
function helperOf(text, name, title = "") {
  const key = `editor.${name}_helper`;
  const helper = text(key);
  return helper === key ? void 0 : helper.replace("{title}", () => title);
}
function dropdown(name, values, text) {
  return {
    name,
    required: true,
    selector: { select: { mode: "dropdown", options: values.map((value) => ({ value, label: text(`editor.${name}_${value}`) })) } }
  };
}
function layoutField(layouts, text) {
  return dropdown("layout", layouts, text);
}
function interactionsSection() {
  return {
    type: "expandable",
    name: "interactions",
    flatten: true,
    schema: [
      { name: "tap_action", selector: { ui_action: { default_action: "more-info" } } },
      { name: "hold_action", selector: { ui_action: { default_action: "none" } } },
      { name: "double_tap_action", selector: { ui_action: { default_action: "none" } } }
    ]
  };
}
var editorHelperStyle = /* @__PURE__ */ (() => i`
    .editor-helper {
        margin: 8px 0 24px;
        padding: 0 16px;
        font-size: 12px;
        line-height: 1.4;
        color: var(--secondary-text-color);
    }
`)();
var TYPING_MS = 350;
function typedOnly(after, before, texts) {
  const a3 = after ?? {};
  const b3 = before ?? {};
  const changed = [.../* @__PURE__ */ new Set([...Object.keys(a3), ...Object.keys(b3)])].filter((key) => JSON.stringify(a3[key]) !== JSON.stringify(b3[key]));
  return changed.length > 0 && changed.every((key) => texts.includes(key));
}
var Typing = class {
  constructor(host, send) {
    this.send = send;
    host.addEventListener("focusout", () => {
      if (this.pending !== void 0) this.now();
    });
  }
  /** A change made: a typed one waits, any other goes now. */
  changed(typed) {
    window.clearTimeout(this.pending);
    if (typed) this.pending = window.setTimeout(() => this.now(), TYPING_MS);
    else this.now();
  }
  now() {
    window.clearTimeout(this.pending);
    this.pending = void 0;
    this.send();
  }
};
function editorTools(index, count, texts, move, remove) {
  return b2`<button class="editor-act" title=${texts.up} ?disabled=${index === 0} @click=${() => move(-1)}>
            <ha-icon icon="mdi:arrow-up"></ha-icon>
        </button>
        <button class="editor-act" title=${texts.down} ?disabled=${index === count - 1} @click=${() => move(1)}>
            <ha-icon icon="mdi:arrow-down"></ha-icon>
        </button>
        <button class="editor-act" title=${texts.remove} @click=${remove}>
            <ha-icon icon="mdi:delete-outline"></ha-icon>
        </button>`;
}
function itemRow(item, nested) {
  return b2`<div class="editor-item ${item.open ? "open" : ""}">
            <button class="editor-pick" aria-expanded=${item.open ? "true" : "false"} @click=${item.toggle}>
                <span class="editor-icon"><ha-icon icon=${item.icon}></ha-icon></span>
                <span class="editor-text"><b>${item.title}</b>${item.sub ? b2`<small>${item.sub}</small>` : A}</span>
                ${nested ? A : b2`<ha-icon class="editor-chevron" icon="mdi:chevron-right"></ha-icon>`}
            </button>
            ${item.tools}
        </div>
        ${item.open ? b2`<div class="editor-item-form">${item.form()}</div>` : A}`;
}
function editorList(items, texts, add, options = {}) {
  const nested = options.nested ?? false;
  return b2`<div class="editor-list ${nested ? "nested" : ""}">
        <div class="editor-heading">${texts.heading}<span>${items.length}</span></div>
        ${items.length ? items.map((item) => itemRow(item, nested)) : b2`<div class="editor-none">${texts.none}</div>`}
        <button class="editor-add" aria-expanded=${options.adding === void 0 ? A : String(options.adding)} @click=${add}>
            <ha-icon icon=${options.adding ? "mdi:close" : "mdi:plus"}></ha-icon>${texts.add}
        </button>
        ${options.after ?? A}
    </div>`;
}
var editorListStyle = /* @__PURE__ */ (() => i`
    .editor-list {
        margin: 16px 0;
        --editor-panel: var(--secondary-background-color);
    }
    .editor-list.nested {
        margin: 12px 0 4px;
        --editor-panel: var(--card-background-color);
    }
    .editor-heading {
        display: flex;
        justify-content: space-between;
        font-weight: 500;
        margin-bottom: 6px;
    }
    .editor-heading span,
    .editor-none {
        color: var(--secondary-text-color);
        font-weight: 400;
    }
    .editor-item {
        display: flex;
        align-items: center;
        gap: 4px;
        border-radius: 8px;
    }
    .editor-item.open {
        background: var(--editor-panel);
        border-radius: 8px 8px 0 0;
    }
    .editor-pick,
    .editor-act,
    .editor-add {
        font: inherit;
        color: inherit;
        background: none;
        border: 0;
        cursor: pointer;
    }
    .editor-act:disabled {
        cursor: default;
        opacity: 0.35;
    }
    .editor-pick {
        flex: 1;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 6px;
        text-align: left;
        border-radius: 8px;
    }
    .editor-list.nested .editor-pick {
        padding: 4px;
    }
    .editor-icon {
        flex: none;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        background: var(--editor-panel);
        color: var(--state-icon-color);
        --mdc-icon-size: 18px;
        line-height: 0;
    }
    .editor-text {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
    }
    .editor-text b {
        font-weight: 500;
    }
    .editor-text b,
    .editor-text small {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
    .editor-text small {
        color: var(--secondary-text-color);
        font-size: 12px;
    }
    .editor-chevron {
        flex: none;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
        transition: transform var(--ha-animation-duration-normal, 250ms) ease;
    }
    .editor-item.open .editor-chevron {
        transform: rotate(90deg);
    }
    .editor-act {
        flex: none;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }
    .editor-item-form {
        background: var(--editor-panel);
        border-radius: 0 0 8px 8px;
        padding: 4px 12px 12px;
        margin-bottom: 6px;
    }
    .editor-list.nested .editor-item-form {
        padding: 4px 8px;
    }
    .editor-add {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin-top: 8px;
        padding: 6px 12px;
        border-radius: 999px;
        color: var(--primary-color);
        border: 1px solid color-mix(in srgb, var(--primary-color) 40%, transparent);
        --mdc-icon-size: 18px;
    }
    @media (hover: hover) {
        .editor-item:not(.open) .editor-pick:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
        }
        .editor-pick:hover .editor-chevron {
            color: var(--primary-text-color);
        }
        .editor-act:not(:disabled):hover {
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            color: var(--primary-text-color);
        }
        .editor-add:hover {
            border-color: var(--secondary-text-color);
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .editor-chevron {
            transition: none;
        }
    }
`)();

// src/localize/languages/en.json
var en_default = {
  common: {
    name: "Sensor chart card",
    description: "Sensors as lines over time, with limits",
    default_title: "Sensors",
    ahead_highest: "{name} at most {value} {time}",
    today_highest: "at most {value} today",
    no_data: "No data from this time",
    choose_sensors: "Add the sensors in the card's settings",
    missing_one: "Entity not found",
    missing_other: "{count} entities not found",
    fetch_failed: "Couldn't get the data. Trying again in a minute.",
    invalid_entities: "The card needs at least one line, and every line needs an entity",
    invalid_limits: "Every limit needs a number as its value",
    invalid_scale: "The scale's minimum must be lower than its maximum, and both must be numbers",
    invalid_configuration: "The card's configuration has an error"
  },
  editor: {
    layout: "Layout",
    layout_zones: "Zones",
    layout_values: "Values under the title",
    layout_names: "Names at the lines' ends",
    title: "Title",
    title_helper: "Left empty, the title shown is the sensor's name, or {title} when there are several. If a space is set as its content, the title is hidden. With no title and no icon the whole header is hidden, unless it says something else too.",
    icon: "Icon",
    icon_color: "Colour the icon by state",
    entities: "Lines",
    entities_none: "No lines",
    entity_add: "Add a line",
    entity_missing: "Pick an entity",
    move_up: "Move up",
    move_down: "Move down",
    remove: "Remove",
    entity: "Entity",
    name: "Name",
    color: "Colour",
    factor: "Factor",
    factor_helper: "The readings are multiplied by this, e.g. 0.1 turns millimetres into centimetres",
    attribute: "Attribute to draw",
    attribute_helper: "An attribute that holds a list of times and values, drawn instead of the sensor's history",
    value: "Value to draw",
    value_helper: "Which of the list's numbers is drawn",
    hours_back: "Hours back",
    hours_back_helper: "How far back from now the attribute's values are drawn. Left empty, they are drawn for the whole time shown.",
    hours_ahead: "Hours ahead",
    hours_ahead_helper: "How far ahead the attribute's values are drawn. The chart reaches as far.",
    statistic: "Value of a period",
    statistic_helper: "Which of an hour's or a day's values is drawn when the data comes from the statistics",
    statistic_mean: "Mean",
    statistic_min: "Lowest",
    statistic_max: "Highest",
    dashed: "Dashed line",
    faint: "Faint line",
    hours_to_show: "Time shown",
    period: "Precision of the data",
    period_helper: "Automatic picks the precision by the time shown",
    period_auto: "Automatic",
    period_raw: "Every reading",
    period_5minute: "5 minutes",
    period_hour: "Hour",
    period_day: "Day",
    chart_rows: "Height of the chart",
    chart_rows_half: "Half a row",
    chart_rows_1: "1 row",
    chart_rows_2: "2 rows",
    chart_rows_3: "3 rows",
    unit: "Unit",
    decimals: "Decimals",
    now_line: "Line at now",
    future_background: "Background for the future",
    scale: "Scale",
    soft_min: "Soft minimum",
    soft_min_helper: "The scale starts here at the latest, and lower when the values need it",
    soft_max: "Soft maximum",
    soft_max_helper: "The scale reaches at least this, and higher when the values need it",
    hard_min: "Hard minimum",
    hard_min_helper: "The scale never goes below this, and the line is cut there",
    hard_max: "Hard maximum",
    hard_max_helper: "The scale never goes above this, and the line is cut there",
    limits: "Limits",
    limits_note: "A limit starts at its value and goes on to the next limit",
    limit_value: "Value",
    color_by_limits: "Colour the line by the limits",
    base_name: "Name for values under the lowest limit",
    base_color: "Colour for values under the lowest limit",
    interactions: "Interactions",
    tap_action: "Tap",
    hold_action: "Hold",
    double_tap_action: "Double tap"
  }
};

// src/localize/languages/fi.json
var fi_default = {
  common: {
    name: "Anturikaaviokortti",
    description: "Anturit viivoina ajan mukaan, rajoineen",
    default_title: "Anturit",
    ahead_highest: "{name} enint\xE4\xE4n {value} {time}",
    today_highest: "t\xE4n\xE4\xE4n enint\xE4\xE4n {value}",
    no_data: "Ei tietoja t\xE4lt\xE4 ajalta",
    choose_sensors: "Lis\xE4\xE4 anturit kortin asetuksista",
    missing_one: "Entiteetti\xE4 ei l\xF6ydy",
    missing_other: "{count} entiteetti\xE4 ei l\xF6ydy",
    fetch_failed: "Tietoja ei saatu. Yritet\xE4\xE4n uudelleen minuutin p\xE4\xE4st\xE4.",
    invalid_entities: "Kortti tarvitsee v\xE4hint\xE4\xE4n yhden viivan, ja jokaisella viivalla on oltava entiteetti",
    invalid_limits: "Jokaisella rajalla on oltava lukuarvo",
    invalid_scale: "Asteikon alarajan on oltava yl\xE4rajaa pienempi, ja molempien on oltava lukuja",
    invalid_configuration: "Kortin asetuksissa on virhe"
  },
  editor: {
    layout: "Asettelu",
    layout_zones: "Vy\xF6hykkeet",
    layout_values: "Arvot otsikon alla",
    layout_names: "Nimet viivojen p\xE4iss\xE4",
    title: "Otsikko",
    title_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 otsikkona n\xE4ytet\xE4\xE4n anturin nimi, tai {title}, jos antureita on useita. Jos sis\xE4ll\xF6ksi asetetaan v\xE4lily\xF6nti, otsikko piilotetaan. Ilman otsikkoa ja kuvaketta koko otsikkorivi piilotetaan, jos siin\xE4 ei ole muuta tietoa.",
    icon: "Kuvake",
    icon_color: "V\xE4rit\xE4 kuvake tilan mukaan",
    entities: "Viivat",
    entities_none: "Ei viivoja",
    entity_add: "Lis\xE4\xE4 viiva",
    entity_missing: "Valitse entiteetti",
    move_up: "Siirr\xE4 yl\xF6s",
    move_down: "Siirr\xE4 alas",
    remove: "Poista",
    entity: "Entiteetti",
    name: "Nimi",
    color: "V\xE4ri",
    factor: "Kerroin",
    factor_helper: "Lukemat kerrotaan t\xE4ll\xE4, esim. 0,1 muuttaa millimetrit senttimetreiksi",
    attribute: "Piirrett\xE4v\xE4 attribuutti",
    attribute_helper: "Attribuutti, jossa on lista aikoja ja arvoja. Ne piirret\xE4\xE4n anturin historian sijasta.",
    value: "Piirrett\xE4v\xE4 arvo",
    value_helper: "Mik\xE4 listan luvuista piirret\xE4\xE4n",
    hours_back: "Tunteja taaksep\xE4in",
    hours_back_helper: "Kuinka pitk\xE4lt\xE4 menneelt\xE4 ajalta attribuutin arvot piirret\xE4\xE4n. Tyhj\xE4ksi j\xE4tettyn\xE4 ne piirret\xE4\xE4n koko n\xE4ytett\xE4v\xE4lt\xE4 ajalta.",
    hours_ahead: "Tunteja eteenp\xE4in",
    hours_ahead_helper: "Kuinka pitk\xE4lle eteenp\xE4in attribuutin arvot piirret\xE4\xE4n. Kaavio ulottuu yht\xE4 pitk\xE4lle.",
    statistic: "Jakson arvo",
    statistic_helper: "Mik\xE4 tunnin tai p\xE4iv\xE4n arvoista piirret\xE4\xE4n, kun tiedot haetaan tilastoista",
    statistic_mean: "Keskiarvo",
    statistic_min: "Pienin",
    statistic_max: "Suurin",
    dashed: "Katkoviiva",
    faint: "Himme\xE4 viiva",
    hours_to_show: "N\xE4ytett\xE4v\xE4 aika",
    period: "Tietojen tarkkuus",
    period_helper: "Automaattinen valitsee tarkkuuden n\xE4ytett\xE4v\xE4n ajan mukaan",
    period_auto: "Automaattinen",
    period_raw: "Kaikki lukemat",
    period_5minute: "5 minuuttia",
    period_hour: "Tunti",
    period_day: "P\xE4iv\xE4",
    chart_rows: "Kaavion korkeus",
    chart_rows_half: "Puoli rivi\xE4",
    chart_rows_1: "1 rivi",
    chart_rows_2: "2 rivi\xE4",
    chart_rows_3: "3 rivi\xE4",
    unit: "Yksikk\xF6",
    decimals: "Desimaalit",
    now_line: "Viiva nykyhetken kohdalla",
    future_background: "Tulevalle ajalle oma tausta",
    scale: "Asteikko",
    soft_min: "Joustava alaraja",
    soft_min_helper: "Asteikko alkaa viimeist\xE4\xE4n t\xE4st\xE4, ja alempaa, jos arvot sit\xE4 vaativat",
    soft_max: "Joustava yl\xE4raja",
    soft_max_helper: "Asteikko ylt\xE4\xE4 v\xE4hint\xE4\xE4n t\xE4h\xE4n, ja ylemm\xE4s, jos arvot sit\xE4 vaativat",
    hard_min: "Ehdoton alaraja",
    hard_min_helper: "Asteikko ei koskaan jatku t\xE4m\xE4n alle, ja viiva katkeaa siihen",
    hard_max: "Ehdoton yl\xE4raja",
    hard_max_helper: "Asteikko ei koskaan jatku t\xE4m\xE4n yli, ja viiva katkeaa siihen",
    limits: "Raja-arvot",
    limits_note: "Raja alkaa arvostaan ja jatkuu seuraavaan rajaan",
    limit_value: "Arvo",
    color_by_limits: "V\xE4rit\xE4 viiva rajojen mukaan",
    base_name: "Alimman rajan alle j\xE4\xE4vien arvojen nimi",
    base_color: "Alimman rajan alle j\xE4\xE4vien arvojen v\xE4ri",
    interactions: "Toiminnot",
    tap_action: "Napautus",
    hold_action: "Pitk\xE4 painallus",
    double_tap_action: "Kaksoisnapautus"
  }
};

// src/localize/localize.ts
var FILES = { "./languages/en.json": en_default, "./languages/fi.json": fi_default };
var LANGUAGES = Object.fromEntries(
  Object.entries(FILES).map(([path2, table]) => [path2.replace(/^.*\/|\.json$/g, "").toLowerCase(), table])
);
var LANGUAGE_CODES = Object.keys(LANGUAGES).sort();
function translate(language, key) {
  for (const code of languageCodes(language)) {
    const text = read(LANGUAGES[code], key);
    if (text !== void 0) {
      return text;
    }
  }
  return read(LANGUAGES.en, key) ?? key;
}
function languageCodes(language) {
  const tag = (language ?? "en").trim().toLowerCase().replace(/_/g, "-");
  const base = tag.split("-")[0];
  return tag === base ? [base] : [tag, base];
}
function read(table, key) {
  let value = table;
  for (const part of key.split(".")) {
    if (value === null || typeof value !== "object") {
      return void 0;
    }
    value = value[part];
  }
  return typeof value === "string" ? value : void 0;
}
function browserLanguage() {
  return document.documentElement.lang || navigator.language || "en";
}

// src/types.ts
var LAYOUTS = ["zones", "values", "names"];
var PERIODS = ["auto", "raw", "5minute", "hour", "day"];
var STATISTICS = ["mean", "min", "max"];
var DEFAULT_ICON = "mdi:chart-line";
function iconOf({ icon }) {
  return (icon ?? DEFAULT_ICON).trim();
}
function mainEntityOf(entities) {
  const picked = entities.filter((entity) => entity.entity);
  const measured = picked.filter((entity) => !entity.attribute);
  const main = measured.length ? measured : picked;
  if (main.some((entity) => entity.entity !== main[0].entity)) return void 0;
  return main.find((entity) => !entity.faint) ?? main[0];
}
function coloredByLimits({ color_by_limits, limits }) {
  return !!color_by_limits && !!limits?.length;
}

// src/editor.ts
var DOMAINS = ["sensor", "number", "input_number", "counter"];
var SCALE_ENDS = ["soft_min", "soft_max", "hard_min", "hard_max"];
var number = (options = {}) => ({ number: { mode: "box", step: "any", ...options } });
function topSchema(config, text) {
  const colored = iconOf(config) && coloredByLimits(config) && mainEntityOf(config.entities);
  return [
    layoutField(LAYOUTS, text),
    { name: "title", selector: { text: {} } },
    { name: "icon", selector: { icon: {} } },
    ...colored ? [{ name: "icon_color", selector: { boolean: {} } }] : []
  ];
}
function entitySchema({ attribute }, values, raw, text) {
  return [
    { name: "entity", required: true, selector: { entity: { filter: { domain: DOMAINS } } } },
    { name: "name", selector: { text: {} } },
    { name: "color", selector: { ui_color: {} } },
    { name: "factor", selector: number() },
    { name: "attribute", selector: { attribute: {} }, context: { filter_entity: "entity" } },
    ...attribute ? [
      ...values.length > 1 ? [{ name: "value", required: true, selector: { select: { mode: "dropdown", options: values } } }] : [],
      { name: "hours_back", selector: number({ min: 0, unit_of_measurement: "h" }) },
      { name: "hours_ahead", selector: number({ min: 0, unit_of_measurement: "h" }) }
    ] : raw ? [] : [dropdown("statistic", STATISTICS, text)],
    { name: "dashed", selector: { boolean: {} } },
    { name: "faint", selector: { boolean: {} } }
  ];
}
function chartSchema(config, text) {
  const rows = [...config.layout === "values" ? [] : ["0.5"], "1", "2", "3"];
  const options = rows.map((value) => ({ value, label: text(`editor.chart_rows_${value === "0.5" ? "half" : value}`) }));
  return [
    { name: "hours_to_show", selector: number({ min: 1, step: 1, unit_of_measurement: "h" }) },
    dropdown("period", PERIODS, text),
    { name: "chart_rows", required: true, selector: { select: { mode: "dropdown", options } } },
    { name: "unit", selector: { text: {} } },
    { name: "decimals", selector: number({ min: 0, max: 6, step: 1 }) },
    // They mark where now is, which only a chart that goes past it needs.
    ...config.entities.some((entity) => entity.attribute && entity.hours_ahead) ? ["now_line", "future_background"].map((name) => ({ name, selector: { boolean: {} } })) : [],
    {
      type: "expandable",
      name: "scale",
      flatten: true,
      schema: SCALE_ENDS.map((name) => ({ name, selector: number() }))
    },
    {
      name: "limits",
      selector: {
        object: {
          multiple: true,
          label_field: "name",
          description_field: "value",
          fields: {
            value: { label: text("editor.limit_value"), required: true, selector: number() },
            name: { label: text("editor.name"), selector: { text: {} } },
            color: { label: text("editor.color"), selector: { ui_color: {} } }
          }
        }
      }
    }
  ];
}
function limitsSchema(config) {
  return [
    ...config.limits?.length ? [
      { name: "color_by_limits", selector: { boolean: {} } },
      ...config.color_by_limits ? [{ name: "base_name", selector: { text: {} } }] : [],
      { name: "base_color", selector: { ui_color: {} } }
    ] : [],
    interactionsSection()
  ];
}
var DEFAULTS = {
  layout: "zones",
  icon: DEFAULT_ICON,
  icon_color: true,
  hours_to_show: 24,
  period: "auto",
  chart_rows: "2",
  now_line: true,
  future_background: true,
  color_by_limits: false
};
var ENTITY_DEFAULTS = { statistic: "mean", factor: 1, faint: false, dashed: false };
var empty = (value) => value === void 0 || value === null || value === "" || Array.isArray(value) && !value.length;
function tidy(data, defaults) {
  return Object.fromEntries(Object.entries(data).filter(([key, value]) => !empty(value) && value !== defaults[key]));
}
function formData(config) {
  const data = { ...config, ...DEFAULTS, ...config };
  data.chart_rows = String(data.layout === "values" ? Math.max(1, Number(data.chart_rows)) : data.chart_rows);
  return data;
}
function configOf(data, entities) {
  const config = tidy(data, DEFAULTS);
  if (config.chart_rows !== void 0) config.chart_rows = Number(config.chart_rows);
  if (Array.isArray(config.limits)) {
    config.limits = config.limits.map((limit) => ({ ...limit, value: limit.value ?? 0 }));
  }
  for (const key of ["title", "unit"]) if (data[key] === "") config[key] = "";
  if (empty(data.icon)) config.icon = "";
  return { ...config, entities };
}
function listValues({ entity, attribute }, hass) {
  return attribute ? numberKeys(hass.states[entity]?.attributes[attribute]) : [];
}
function lineData(line, values = []) {
  return { ...line, ...ENTITY_DEFAULTS, ...line.attribute ? { value: values[0] } : {}, ...line };
}
function lineOf(data, values = []) {
  const line = { entity: "", ...tidy(data, { ...ENTITY_DEFAULTS, value: values[0] }) };
  if (!line.attribute) for (const key of ["value", "hours_back", "hours_ahead"]) delete line[key];
  return line;
}
var SensorChartCardEditor = class extends i4 {
  constructor() {
    super(...arguments);
    this.config = { type: "custom:sensor-chart-card", entities: [] };
    this.typing = new Typing(this, () => this.send());
  }
  setConfig(config) {
    this.config = { ...config, entities: [...config.entities ?? []] };
  }
  render() {
    if (!this.hass) return A;
    const text = (key) => this.text(key);
    const form = (schema) => b2`<ha-form
                .hass=${this.hass}
                .data=${formData(this.config)}
                .schema=${schema}
                .computeLabel=${(entry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry) => helperOf(text, entry.name, text("common.default_title"))}
                @value-changed=${this.valueChanged}
            ></ha-form>`;
    return b2`${form(topSchema(this.config, text))} ${this.entityList()} ${form(chartSchema(this.config, text))}
            <div class="editor-helper">${this.text("editor.limits_note")}</div>
            ${form(limitsSchema(this.config))}`;
  }
  entityList() {
    const entities = this.config.entities;
    const text = (key) => this.text(key);
    const raw = periodFor(this.config.hours_to_show ?? Number(DEFAULTS.hours_to_show), this.config.period) === "raw";
    const row = (entity, index) => {
      const open = this.open === index;
      const values = listValues(entity, this.hass);
      const state = this.hass.states[entity.entity];
      const name = state && this.hass.formatEntityName?.(state, [{ type: "device" }, { type: "entity" }]);
      return {
        icon: entity.attribute ? "mdi:chart-timeline-variant-shimmer" : "mdi:chart-line",
        title: entity.name || name || entity.entity || this.text("editor.entity_missing"),
        sub: entity.entity,
        open,
        toggle: () => this.open = open ? void 0 : index,
        tools: editorTools(
          index,
          entities.length,
          { up: this.text("editor.move_up"), down: this.text("editor.move_down"), remove: this.text("editor.remove") },
          (by) => this.moveEntity(index, by),
          () => this.removeEntity(index)
        ),
        form: () => b2`<ha-form
                        .hass=${this.hass}
                        .data=${lineData(entity, values)}
                        .schema=${entitySchema(entity, values, raw, text)}
                        .computeLabel=${(entry) => this.text(`editor.${entry.name}`)}
                        .computeHelper=${(entry) => helperOf(text, entry.name)}
                        @value-changed=${(event) => {
          event.stopPropagation();
          this.setEntity(index, event.detail.value);
        }}
                    ></ha-form>`
      };
    };
    return editorList(
      entities.map(row),
      { heading: this.text("editor.entities"), none: this.text("editor.entities_none"), add: this.text("editor.entity_add") },
      () => {
        this.open = entities.length;
        this.commit({ ...this.config, entities: [...entities, { entity: "" }] });
      }
    );
  }
  setEntity(index, data) {
    const entities = [...this.config.entities];
    const before = entities[index];
    const line = lineOf(data, listValues(before, this.hass));
    if (line.entity !== before.entity || line.attribute !== before.attribute) delete line.value;
    entities[index] = line;
    const typed = ["name", "factor", "hours_back", "hours_ahead"];
    this.commit({ ...this.config, entities }, typedOnly(lineData(line), lineData(before), typed));
  }
  moveEntity(index, by) {
    const entities = [...this.config.entities];
    const target = index + by;
    if (target < 0 || target >= entities.length) return;
    [entities[index], entities[target]] = [entities[target], entities[index]];
    if (this.open === index) this.open = target;
    else if (this.open === target) this.open = index;
    this.commit({ ...this.config, entities });
  }
  removeEntity(index) {
    const entities = this.config.entities.filter((_2, i5) => i5 !== index);
    if (this.open === index) this.open = void 0;
    else if (this.open !== void 0 && this.open > index) this.open -= 1;
    this.commit({ ...this.config, entities });
  }
  valueChanged(event) {
    const config = configOf(event.detail.value, this.config.entities);
    const typed = ["title", "unit", "base_name", "hours_to_show", "decimals", ...SCALE_ENDS];
    this.commit({ ...config, type: this.config.type }, typedOnly(config, this.config, typed));
  }
  commit(config, typed = false) {
    this.config = config;
    this.typing.changed(typed);
  }
  send() {
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
  }
  text(key) {
    return translate(this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage(), key);
  }
};
SensorChartCardEditor.styles = [editorListStyle, editorHelperStyle];
__decorateClass([
  n4({ attribute: false })
], SensorChartCardEditor.prototype, "hass", 2);
__decorateClass([
  r5()
], SensorChartCardEditor.prototype, "config", 2);
__decorateClass([
  r5()
], SensorChartCardEditor.prototype, "open", 2);
SensorChartCardEditor = __decorateClass([
  t3("sensor-chart-card-editor")
], SensorChartCardEditor);

// src/actions.ts
var HOLD_MS = 500;
var DOUBLE_TAP_MS = 250;
function hasAction(action) {
  return action !== void 0 && action.action !== "none";
}
function isTappable(config) {
  return config.tap_action === void 0 || hasAction(config.tap_action) || hasAction(config.hold_action) || hasAction(config.double_tap_action);
}
var GestureDetector = class {
  constructor(config, fire) {
    this.config = config;
    this.fire = fire;
    this.held = false;
  }
  pointerDown(event) {
    this.held = false;
    clearTimeout(this.holdTimer);
    if (event.button === 0 && hasAction(this.config()?.hold_action)) {
      this.holdTimer = setTimeout(() => {
        this.held = true;
        this.fire("hold");
      }, HOLD_MS);
    }
  }
  pointerUp() {
    clearTimeout(this.holdTimer);
  }
  click() {
    if (this.held) {
      this.held = false;
      return;
    }
    if (!hasAction(this.config()?.double_tap_action)) {
      this.fire("tap");
      return;
    }
    if (this.tapTimer !== void 0) {
      clearTimeout(this.tapTimer);
      this.tapTimer = void 0;
      this.fire("double_tap");
      return;
    }
    this.tapTimer = setTimeout(() => {
      this.tapTimer = void 0;
      this.fire("tap");
    }, DOUBLE_TAP_MS);
  }
  dispose() {
    clearTimeout(this.holdTimer);
    clearTimeout(this.tapTimer);
    this.tapTimer = void 0;
  }
};

// src/format.ts
function numberLocale({ language, number_format }) {
  switch (number_format) {
    case "comma_decimal":
      return ["en-US", "en"];
    case "decimal_comma":
      return ["de", "es", "it"];
    case "space_comma":
      return ["fr", "sv", "cs"];
    case "quote_decimal":
      return ["de-CH"];
    case "none":
      return "en-US";
    case "system":
      return void 0;
    default:
      return language;
  }
}
var made = /* @__PURE__ */ new Map();
function formatNumber(format, value, least, most) {
  const key = [format.language, format.number_format, least, most].join("|");
  let formatter2 = made.get(key);
  if (!formatter2) {
    formatter2 = new Intl.NumberFormat(numberLocale(format), {
      minimumFractionDigits: least,
      maximumFractionDigits: most,
      useGrouping: format.number_format === "none" ? false : void 0
    });
    made.set(key, formatter2);
  }
  return formatter2.format(value);
}

// src/look.ts
var lookHeader = /* @__PURE__ */ (() => i`
    .look-header {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        height: 32px;
        min-width: 0;
    }

    .look-title {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 20px;
        line-height: 24px;
        font-weight: 400;
        color: var(--primary-text-color);
    }

    /* Flex boxes without a line height: an inline icon's line box sits it below the disc's centre. */
    .look-disc {
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 0;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: color-mix(in srgb, var(--look-state, var(--secondary-text-color)) 16%, transparent);
        color: var(--look-state, var(--state-icon-color, var(--secondary-text-color)));
        --mdc-icon-size: 20px;
    }

    .look-disc ha-icon {
        display: flex;
    }

    /* The title's 24 px line ends 4 px above the row's end, so this line starts 2 px under it. */
    .look-sub {
        flex: none;
        min-width: 0;
        margin-top: -2px;
        font-size: 12px;
        line-height: 16px;
        color: var(--secondary-text-color);
    }

    /* Indented to the title: the disc and the gap. */
    .look-header:has(.look-disc) + .look-sub {
        padding-inline-start: 40px;
    }
`)();
var lookPlot = /* @__PURE__ */ (() => i`
    .look-plot {
        position: relative;
        box-sizing: border-box;
        overflow: hidden;
        border: 1px solid var(--plot-border, color-mix(in srgb, var(--secondary-text-color) 22%, transparent));
        border-radius: var(--plot-radius, 7px);
        background: var(--plot-ground, color-mix(in srgb, var(--secondary-text-color) 6%, transparent));
    }

    .look-plate {
        position: absolute;
        padding: 0 3px;
        border-radius: 3px;
        font-size: 10.5px;
        line-height: 15px;
        white-space: nowrap;
        color: var(--secondary-text-color);
        background: color-mix(in srgb, var(--card-background-color, #fff) 85%, transparent);
        pointer-events: none;
    }

    .look-plate.look-legend {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 0 5px;
        font-size: 11px;
        line-height: 18px;
    }

    .look-axis-in {
        position: absolute;
        inset: auto 3px 3px;
        height: 15px;
        pointer-events: none;
    }

    .look-axis-in > .look-plate {
        bottom: 0;
        transform: translateX(-50%);
    }

    .look-axis-in > .look-plate:first-child {
        transform: none;
    }

    .look-axis-in > .look-plate:last-child {
        transform: translateX(-100%);
    }
`)();
var lookTip = /* @__PURE__ */ (() => i`
    .look-tip {
        position: absolute;
        z-index: 2;
        box-sizing: border-box;
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        white-space: nowrap;
        pointer-events: none;
    }

    .look-tip[hidden] {
        display: none;
    }
`)();
var PROBLEM_ICONS = {
  /** Nothing has been chosen in the card's settings yet. */
  setup: "mdi:cog-outline",
  /** What is chosen doesn't exist, or the card can't draw it. */
  missing: "mdi:help-circle-outline",
  /** It exists, but has no data right now. */
  unavailable: "mdi:cloud-off-outline"
};
var IDS_GAP_PX = 6;
var IDS_EDGE_PX = 8;
var lookMessage = /* @__PURE__ */ (() => i`
    .look-message {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        font-size: 13px;
        line-height: 18px;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }

    .look-message > ha-icon {
        flex: none;
        display: flex;
    }

    .look-message-text {
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .look-header + .look-message:not(.look-middle) {
        margin-top: 8px;
    }

    .look-message.look-middle {
        flex: 1 1 auto;
        box-sizing: border-box;
        justify-content: center;
        text-align: center;
    }

    .look-message.look-middle:not(.look-beside) {
        flex-direction: column;
        gap: 6px;
        --mdc-icon-size: 24px;
    }

    .look-plot > .look-message.look-middle {
        position: absolute;
        inset: 0;
        padding: 0 12px;
    }

    /* Beside its icon the text has one line, and the button after it stays whole. */
    .look-message.look-beside .look-message-text {
        display: flex;
        align-items: center;
        gap: 4px;
    }

    .look-message.look-beside .look-message-words {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    /* A 24 px target that leaves the line 18 px high. */
    .look-ids-button {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        width: 24px;
        height: 24px;
        margin: -3px 0;
        padding: 0;
        border: 0;
        border-radius: 50%;
        vertical-align: middle;
        line-height: 0;
        background: none;
        color: inherit;
        cursor: pointer;
        --mdc-icon-size: 16px;
    }

    .look-ids-button ha-icon {
        display: flex;
    }

    .look-ids-button.look-pinned {
        background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
    }

    .look-ids-button:focus-visible {
        outline: 2px solid var(--primary-color);
    }

    @media (hover: hover) {
        .look-ids-button:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
        }
    }

    /* The tooltip's box, in the top layer, where no card clips it. */
    .look-ids {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        max-width: calc(100vw - 16px);
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        text-align: start;
        overflow-wrap: anywhere;
        user-select: text;
    }
`)();
var shownIds;
function hideIds() {
  shownIds?.togglePopover(false);
}
function showIds(button) {
  const popup = button.nextElementSibling;
  popup.togglePopover(true);
  const at = button.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = popup;
  const left = Math.min(at.left + at.width / 2 - width / 2, window.innerWidth - width - IDS_EDGE_PX);
  const above = at.top - IDS_GAP_PX - height;
  popup.style.left = `${Math.max(left, IDS_EDGE_PX)}px`;
  popup.style.top = `${above >= IDS_EDGE_PX ? above : at.bottom + IDS_GAP_PX}px`;
  shownIds = popup;
  window.addEventListener("scroll", hideIds, true);
}
function enterIds(event) {
  const button = event.currentTarget;
  button.popoverTargetElement = button.nextElementSibling;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) showIds(button);
}
function leaveIds(event) {
  const button = event.currentTarget;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) {
    button.nextElementSibling.togglePopover(false);
  }
}
function pinIds(event) {
  event.preventDefault();
  event.stopPropagation();
  const button = event.currentTarget;
  if (button.classList.toggle("look-pinned")) showIds(button);
  else button.nextElementSibling.togglePopover(false);
}
function closingIds(event) {
  if (event.newState !== "closed") return;
  const popup = event.currentTarget;
  popup.previousElementSibling?.classList.remove("look-pinned");
  if (shownIds === popup) {
    shownIds = void 0;
    window.removeEventListener("scroll", hideIds, true);
  }
}
function idsInfo(ids) {
  return b2`<button
            class="look-ids-button"
            type="button"
            aria-label=${ids.join(", ")}
            @pointerenter=${enterIds}
            @pointerleave=${leaveIds}
            @click=${pinIds}
        >
            <ha-icon icon="mdi:information-outline"></ha-icon>
        </button>
        <div class="look-ids" popover="auto" @beforetoggle=${closingIds} @click=${(event) => event.stopPropagation()}>
            ${ids.map((id) => b2`<div>${id}</div>`)}
        </div>`;
}
function message(classes, icon, text, ids) {
  return b2`<div class="look-message ${classes}">
        <ha-icon icon=${icon}></ha-icon>
        <div class="look-message-text">
            <span class="look-message-words" title=${classes.includes("look-beside") ? text : A}>${text}</span>
            ${ids.length ? idsInfo(ids) : A}
        </div>
    </div>`;
}
function problem(kind, text, { ids = [], beside = false } = {}) {
  return message(beside ? "look-middle look-beside" : "look-middle", PROBLEM_ICONS[kind], text, ids);
}
function nothingToShow(icon, text, { middle = false, beside = false } = {}) {
  return message(`${middle ? "look-middle" : ""} ${middle && beside ? "look-beside" : ""}`.trim(), icon, text, []);
}

// src/time.ts
var made2 = /* @__PURE__ */ new Map();
function formatter(language, options) {
  const key = `${language}|${JSON.stringify(options)}`;
  let format = made2.get(key);
  if (!format) made2.set(key, format = new Intl.DateTimeFormat(language, options));
  return format;
}
function formatTime(at, language, zone, options) {
  return formatter(language, { ...options, timeZone: zone }).format(at);
}
var CLOCK = {
  hourCycle: "h23",
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "numeric"
};
function wall(at, zone) {
  const parts = formatter("en-US", { ...CLOCK, timeZone: zone }).formatToParts(at);
  const part = (type) => Number(parts.find((entry) => entry.type === type).value);
  return { year: part("year"), month: part("month"), day: part("day"), hour: part("hour"), minute: part("minute") };
}
var asUtc = ({ year, month, day, hour, minute }) => Date.UTC(year, month - 1, day, hour, minute);
function moment(reading, zone) {
  const target = asUtc(reading);
  const offset = (at) => asUtc(wall(at, zone)) - at;
  const before = target - offset(target - 24 * 36e5);
  if (asUtc(wall(before, zone)) === target) return before;
  const after = target - offset(target + 24 * 36e5);
  return asUtc(wall(after, zone)) === target ? after : before;
}
function dayStart(at, zone, days = 0) {
  const { year, month, day } = wall(at, zone);
  return moment({ year, month, day: day + days, hour: 0, minute: 0 }, zone);
}

// src/scale.ts
var HEADROOM = 0.08;
function roundStep(range, parts) {
  const raw = range / parts;
  const power = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].map((step) => step * power).find((step) => step >= raw * (1 - 1e-9));
}
function scaleOf(values, options, parts) {
  const { soft_min, soft_max, hard_min, hard_max } = options;
  const held = values.map((value) => Math.min(hard_max ?? Infinity, Math.max(hard_min ?? -Infinity, value)));
  const reached = [...held, ...[soft_min, soft_max].filter((value) => value !== void 0)];
  let min = reached.length ? Math.min(...reached) : 0;
  let max = reached.length ? Math.max(...reached) : 1;
  if (min > 0 && min !== soft_min && min <= max / 2) min = 0;
  else if (max < 0 && max !== soft_max && max >= min / 2) max = 0;
  if (min === max) {
    const room2 = Math.abs(min) * 0.1 || 1;
    if (min !== 0) min -= room2;
    max += room2;
  }
  const room = (max - min) * HEADROOM;
  if (min !== 0 && min !== soft_min) min -= room;
  if (max !== 0 && max !== soft_max) max += room;
  min = Math.max(min, hard_min ?? -Infinity);
  max = Math.min(max, hard_max ?? Infinity);
  if (max <= min) {
    if (hard_max !== void 0 && max === hard_max) min = max - (Math.abs(max) || 1);
    else max = min + (Math.abs(min) || 1);
  }
  const step = roundStep(max - min, parts);
  const ticks = [];
  for (let n5 = Math.ceil(min / step - 1e-9); n5 * step <= max + step * 1e-9; n5++) ticks.push(Number((n5 * step).toPrecision(12)));
  return { min, max, ticks };
}
function sortedLimits(limits) {
  return [...limits ?? []].sort((a3, b3) => a3.value - b3.value);
}
function levelOf(value, limits) {
  return limits.filter((limit) => value >= limit.value).length - 1;
}
function inScale(scale, { value }) {
  return value >= scale.min && value <= scale.max;
}
function limitBeyond(scale, limits) {
  if (limits.some((limit) => inScale(scale, limit))) return void 0;
  const above = limits.find((limit) => limit.value > scale.max);
  if (above) return { limit: above, above: true };
  const below = limits.at(-1);
  return below && { limit: below, above: false };
}
var HOUR2 = 36e5;
var TIME_STEPS = [
  ...[1, 2, 3, 4, 6, 12].map((count) => ({ unit: "hour", count, length: count * HOUR2 })),
  ...[1, 2, 7, 14].map((count) => ({ unit: "day", count, length: count * 24 * HOUR2 })),
  ...[1, 2, 3, 6, 12].map((count) => ({ unit: "month", count, length: count * 30 * 24 * HOUR2 }))
];
function timeTicks(start, end, most, zone) {
  const { unit, count } = TIME_STEPS.find((step) => (end - start) / step.length <= most + 0.5) ?? TIME_STEPS.at(-1);
  const first = { ...wall(start, zone), hour: 0, minute: 0 };
  if (unit === "month") Object.assign(first, { month: Math.floor((first.month - 1) / count) * count + 1, day: 1 });
  const times = [];
  for (let step = 0; ; step += count) {
    const at = moment({ ...first, [unit]: first[unit] + step }, zone);
    if (at > end) return { unit, times };
    if (at >= start && at !== times.at(-1)) times.push(at);
  }
}
function crosses(line, box) {
  return line.some((to, index) => {
    if (!to) return false;
    const from = line[index - 1] ?? to;
    const left = Math.max(box.left, from[0]);
    const right = Math.min(box.right, to[0]);
    if (left > right) return false;
    const slope = (to[1] - from[1]) / (to[0] - from[0]);
    const ends = to[0] === from[0] ? [from[1], to[1]] : [left, right].map((x2) => from[1] + (x2 - from[0]) * slope);
    return Math.max(...ends) >= box.top && Math.min(...ends) <= box.bottom;
  });
}
function spread(wanted, height, room) {
  const order = wanted.map((_2, index) => index).sort((a3, b3) => wanted[a3] - wanted[b3]);
  const placed = [...wanted];
  let least = 0;
  for (const index of order) {
    placed[index] = Math.max(least, wanted[index]);
    least = placed[index] + height;
  }
  let most = room - height;
  for (const index of order.reverse()) {
    placed[index] = Math.min(most, placed[index]);
    most = placed[index] - height;
  }
  return placed;
}
var MOST_SPARE = 20;
function columnsOf(all, room, gap) {
  let readings = all;
  while (readings.length > 1 && readings.reduce((sum, { value }) => sum + value + gap, -gap) > room) readings = readings.slice(0, -1);
  const free = room - gap * (readings.length - 1);
  const share = Math.floor(free / readings.length);
  const needs = readings.map(({ name, value }) => Math.max(name, value));
  if (needs.every((need) => need <= share)) return readings.map(() => Math.min(share, Math.max(...needs) + MOST_SPARE));
  const total = needs.reduce((sum, need) => sum + need, 0);
  if (total <= free) return needs.map((need) => need + Math.min(MOST_SPARE, Math.floor((free - total) / needs.length)));
  if (readings.every(({ value }) => value <= share)) return readings.map(() => share);
  const widths = (longest2) => readings.map(({ name, value }) => Math.max(value, Math.min(name, longest2)));
  let longest = Math.max(0, ...needs);
  while (longest > 0 && widths(longest).reduce((sum, width) => sum + width, 0) > free) longest--;
  return widths(longest);
}
function wrappedWidth(items, gap, room) {
  const linesAt = (width2) => {
    let lines = 1;
    let used = 0;
    for (const item of items) {
      if (used > 0 && used + gap + item > width2) {
        lines++;
        used = 0;
      }
      used += (used > 0 ? gap : 0) + item;
    }
    return lines;
  };
  let width = Math.min(
    room,
    items.reduce((sum, item) => sum + item + gap, -gap)
  );
  const fewest = linesAt(width);
  const widest = Math.max(...items);
  while (width - 1 >= widest && linesAt(width - 1) === fewest) width--;
  return width;
}

// src/sensor-chart-card.ts
console.info(
  `%c  SENSOR-CHART-CARD 
%c  ${"1.0.0"}    `,
  "color: orange; font-weight: bold; background: black",
  "color: white; font-weight: bold; background: dimgray"
);
var registry = window;
registry.customCards = registry.customCards ?? [];
registry.customCards.push({
  type: "sensor-chart-card",
  name: translate(browserLanguage(), "common.name"),
  description: translate(browserLanguage(), "common.description"),
  documentationURL: "https://github.com/jesmak/sensor-chart-card",
  preview: true
});
var MINUTE2 = 6e4;
var HOUR3 = 60 * MINUTE2;
var DAY2 = 24 * HOUR3;
var REFETCH_MS = 5 * MINUTE2;
var REFETCH_DAY_MS = 30 * MINUTE2;
var RETRY_MS = MINUTE2;
var DEFAULT_HOURS = 24;
var DEFAULT_ROWS = 2;
var HALF_ROW = 0.5;
var PADDING_PX = { wide: 32, narrow: 24 };
var HEADER_PX = 32;
var SUB_PX = 14;
var VALUES_PX = 42;
var VALUES_GAP_PX = 12;
var PLOT_GAP_PX = 8;
var NAMES_START_PX = 6;
var MARK_PX = 15;
var NAME_GAP_PX = 12;
var NAMES_SHARE = 0.4;
var LEGEND_GAP_PX = 10;
var LEGEND_PADDING_PX = 10;
var AXIS_PX = 18;
var NARROW_PX = 400;
var PLATE_PX = 16;
var LIMIT_PLATE_PX = 16;
var CHARACTER_PX = 6;
var EDGE_CLEAR_PX = 8;
var NAME_PX = 14;
var TIME_PX = 62;
var AXIS_IN_PX = 18;
var TIP_GAP = 10;
var MESSAGE_PX = 60;
var COLORS_LIGHT = ["#257de0", "#f47230", "#00b894", "#f2a600", "#6a4ce2"];
var COLORS_DARK = ["#338ced", "#e76624", "#00a888", "#d28e05", "#9887ef"];
var LIMIT_COLORS = ["#ffd23a", "#ff9233", "#f0525f", "#a874f5"];
var BASE_COLOR = "var(--success-color, #43a047)";
var LEVEL_MIX = "color-mix(in srgb, var(--level) 75%, var(--primary-text-color))";
function cssColor(color) {
  return /^[a-z-]+$/.test(color) ? `var(--${color}-color, ${color})` : color;
}
var WIDEST_TIMES = [22, 23, 24, 25, 26, 27, 28].map((day) => ({ year: 2026, month: 12, day, hour: 22, minute: 58 }));
var isNumber = (value) => typeof value === "number" && Number.isFinite(value);
var SensorChartCard = class extends i4 {
  constructor() {
    super(...arguments);
    this.rows = /* @__PURE__ */ new Map();
    this.rowsFor = "";
    this.failed = false;
    this.now = Date.now();
    this.plotWidth = 0;
    this.plotHeight = 0;
    this.legendHeight = 0;
    this.legendWidth = 0;
    this.endWidth = 0;
    this.namesWidth = 0;
    this.frameWidth = 0;
    this.tipWidth = 0;
    this.narrow = false;
    this.columns = "";
    this.readingsShown = Infinity;
    /** The fetched rows as points, made once for each fetch, as raw history can have tens of thousands of rows. */
    this.points = /* @__PURE__ */ new Map();
    this.tried = "";
    this.fetchedAt = 0;
    this.fetching = false;
    this.gestures = /* @__PURE__ */ new Map();
    this.resizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(() => this.measure());
    this.tapElsewhere = (event) => {
      const plot = this.renderRoot.querySelector(".look-plot");
      if (this.hover !== void 0 && plot && !event.composedPath().includes(plot)) this.hover = void 0;
    };
  }
  static getConfigElement() {
    return document.createElement("sensor-chart-card-editor");
  }
  /** The first sensor that has statistics and a unit, or one still to be picked. */
  static getStubConfig(hass) {
    const found = Object.values(hass?.states ?? {}).find(
      (entity) => entity?.entity_id.startsWith("sensor.") && entity.attributes.state_class === "measurement" && entity.attributes.unit_of_measurement && numberOf(entity.state) !== null
    );
    return { entities: [{ entity: found?.entity_id ?? "" }] };
  }
  setConfig(config) {
    const refuse = (key) => {
      throw new Error(translate(browserLanguage(), `common.${key}`));
    };
    const optional = (value, test) => value == null || isNumber(value) && test(value);
    const oneOf = (value, values) => value == null || values.includes(value);
    if (!config || !Array.isArray(config.entities) || !config.entities.length) refuse("invalid_entities");
    for (const entity of config.entities) {
      if (!entity || typeof entity.entity !== "string") refuse("invalid_entities");
      if (!optional(entity.factor, (factor) => factor !== 0) || !oneOf(entity.statistic, STATISTICS)) refuse("invalid_entities");
      const hours = (value) => optional(value, (hours2) => hours2 >= 0);
      if (!hours(entity.hours_ahead) || !hours(entity.hours_back)) refuse("invalid_entities");
    }
    const limits = config.limits ?? [];
    if (!Array.isArray(limits) || limits.some((limit) => !isNumber(limit?.value))) refuse("invalid_limits");
    const scale = [config.soft_min, config.soft_max, config.hard_min, config.hard_max];
    const below = (low, high) => low == null || high == null || low < high;
    if (scale.some((end) => !optional(end, () => true))) refuse("invalid_scale");
    if (!below(config.soft_min, config.soft_max) || !below(config.hard_min, config.hard_max)) refuse("invalid_scale");
    if (!optional(config.hours_to_show, (hours) => hours > 0) || !optional(config.decimals, (decimals) => decimals >= 0 && decimals <= 6) || !optional(config.chart_rows, (rows) => [HALF_ROW, 1, 2, 3].includes(rows)) || !optional(config.chart_height, (height) => height > 0) || !oneOf(config.layout, LAYOUTS) || !oneOf(config.period, PERIODS) || !oneOf(config.icon_color, [true, false]) || config.icon != null && typeof config.icon !== "string") {
      refuse("invalid_configuration");
    }
    this.config = config;
  }
  get layoutName() {
    return this.config?.layout ?? "zones";
  }
  get hours() {
    return this.config?.hours_to_show ?? DEFAULT_HOURS;
  }
  get period() {
    return periodFor(this.hours, this.config?.period);
  }
  /** The lines with a sensor picked. */
  get entities() {
    return (this.config?.entities ?? []).filter((entity) => entity.entity);
  }
  /** The sensors whose history or statistics are fetched. A line drawn from an attribute needs neither. */
  get measured() {
    return [...new Set(this.entities.filter((entity) => !entity.attribute).map((entity) => entity.entity))];
  }
  /** The one sensor whose reading stands at the title's right, if there is one. */
  get mainEntity() {
    return mainEntityOf(this.entities);
  }
  get byLimits() {
    return !!this.config && coloredByLimits(this.config);
  }
  /** The sensors Home Assistant doesn't have. */
  get missing() {
    return [...new Set(this.entities.map(({ entity }) => entity))].filter((id) => !this.hass.states[id]);
  }
  /** The lines that go on past now. */
  get aheadLines() {
    return this.entities.filter((entity) => entity.attribute && entity.hours_ahead);
  }
  /** How far past now the chart reaches, for the line that goes the furthest. */
  get hoursAhead() {
    return Math.max(0, ...this.aheadLines.map((entity) => entity.hours_ahead));
  }
  /** The lines whose values the legend and the row over the chart show: the measured ones, or with none the others. */
  valued(lines) {
    const measured = lines.filter((line) => !line.config.attribute);
    return measured.length ? measured : lines;
  }
  get hasValues() {
    return this.layoutName === "values" && !this.mainEntity;
  }
  /** Whether the line under the title is there. The config decides it, so it keeps its place while its text is missing. */
  get hasSub() {
    if (this.layoutName === "values" || !this.mainEntity || this.low) return false;
    const named = !!this.config?.base_name || !!this.config?.limits?.some((limit) => limit.name);
    return this.byLimits && named || this.aheadLines.length > 0;
  }
  /** Whether the names layout has anything to name. One plain line has its name in the title. */
  get hasNames() {
    return this.layoutName === "names" && (this.entities.length > 1 || !this.mainEntity || this.limits.length > 0);
  }
  /** The chart's height in rows. The values over the chart leave no room for half a row. */
  get chartRows() {
    const rows = this.config?.chart_rows ?? DEFAULT_ROWS;
    return this.layoutName === "values" ? Math.max(1, rows) : rows;
  }
  get low() {
    return this.config?.chart_height === void 0 && this.chartRows === HALF_ROW;
  }
  /** The title set, as text, since YAML reads one like 2024 as a number. Undefined when none is set. */
  get givenTitle() {
    const title = this.config?.title;
    return title == null ? void 0 : String(title).trim();
  }
  /** Whether there is a title, an icon or a reading to show. A title that isn't set has a name in its place. */
  get hasHeader() {
    return this.givenTitle !== "" || !!iconOf(this.config ?? {}) || !!this.mainEntity;
  }
  /** What the card's parts add up to around a chart height in pixels. */
  partsPx(chart, padding) {
    const under = this.hasValues ? VALUES_PX : this.hasSub ? SUB_PX : 0;
    return padding + (this.hasHeader ? HEADER_PX : 0) + under + PLOT_GAP_PX + chart + AXIS_PX;
  }
  /** The card's rows in a sections view. They count the wide padding at every width, so the width never changes them. */
  get rowCount() {
    const chart = this.config?.chart_height;
    return chart === void 0 ? Math.floor(this.chartRows + 2) : Math.ceil((this.partsPx(chart, PADDING_PX.wide) + 8) / 64);
  }
  /** The card's height in pixels: its rows', or outside a sections view with a chart height in pixels what its parts add up to. */
  get heightPx() {
    const chart = this.config?.chart_height;
    if (chart === void 0 || this.layout === "grid") return this.rowCount * 64 - 8;
    return this.partsPx(chart, this.narrow ? PADDING_PX.narrow : PADDING_PX.wide);
  }
  /** The card's height in 50 px units, as Home Assistant counts it, a pixel less so its own rounding takes no row more. */
  getCardSize() {
    return (this.heightPx - 1) / 50;
  }
  getGridOptions() {
    const rows = this.rowCount;
    const measured = this.entities.filter((entity) => !entity.attribute).length;
    const least = this.hasValues && (measured || this.entities.length) > 3 ? 12 : 9;
    return { columns: 12, min_columns: least, rows, min_rows: rows, max_rows: rows };
  }
  connectedCallback() {
    super.connectedCallback();
    this.timer = window.setInterval(() => {
      this.now = Date.now();
      this.refetch();
    }, MINUTE2);
    this.now = Date.now();
    this.refetch();
    document.addEventListener("pointerdown", this.tapElsewhere, true);
    this.requestUpdate();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    window.clearInterval(this.timer);
    document.removeEventListener("pointerdown", this.tapElsewhere, true);
    this.resizes?.disconnect();
    for (const gestures of this.gestures.values()) gestures.dispose();
  }
  shouldUpdate(changed) {
    if (changed.size > 1 || !changed.has("hass")) return true;
    const old = changed.get("hass");
    if (!old || !this.hass || old.language !== this.hass.language || old.locale !== this.hass.locale || old.themes !== this.hass.themes)
      return true;
    return this.entities.some(({ entity }) => old.states[entity] !== this.hass.states[entity]);
  }
  /** Fetches the points again once they are old enough. The first fetch is the first update's. */
  refetch() {
    if (!this.tried) return;
    const every = this.failed ? RETRY_MS : this.period === "day" ? REFETCH_DAY_MS : REFETCH_MS;
    const newDay = this.period === "day" && dayStart(Date.now(), this.zone) !== dayStart(this.fetchedAt, this.zone);
    if (newDay || Date.now() - this.fetchedAt >= every - 1e3) void this.fetchRows();
  }
  /** What the points are fetched for. Points fetched for something else are never drawn. */
  get fetchKey() {
    return [this.measured.join(","), this.hours, this.period].join("|");
  }
  willUpdate() {
    if (this.hass && this.config && this.fetchKey !== this.tried) void this.fetchRows();
  }
  /** The measured sensors' statistics, or their raw history for a short span and for a sensor that has no statistics. */
  async fetchRows() {
    if (!this.hass || !this.config || this.fetching) return;
    const key = this.fetchKey;
    const { hass, measured, period } = this;
    this.tried = key;
    this.fetching = true;
    const now = Date.now();
    const start_time = new Date(now - this.hours * HOUR3).toISOString();
    try {
      const rows = /* @__PURE__ */ new Map();
      if (measured.length && period !== "raw") {
        const statistics = await hass.callWS({
          type: "recorder/statistics_during_period",
          start_time,
          statistic_ids: measured,
          period,
          types: ["mean", "min", "max", "state"]
        });
        for (const [id, list] of Object.entries(statistics)) if (list.length) rows.set(id, { statistics: list });
      }
      const raw = measured.filter((id) => !rows.has(id));
      if (raw.length) {
        const history = await hass.callWS({
          type: "history/history_during_period",
          start_time,
          end_time: new Date(now).toISOString(),
          entity_ids: raw,
          minimal_response: true,
          no_attributes: true,
          significant_changes_only: false
        });
        for (const [id, list] of Object.entries(history)) rows.set(id, { history: list });
      }
      this.rows = rows;
      this.points.clear();
      this.rowsFor = key;
      this.now = now;
      this.failed = false;
    } catch (error) {
      console.warn("sensor-chart-card: no history", error);
      this.failed = true;
    } finally {
      this.fetchedAt = now;
      this.fetching = false;
      if (key !== this.fetchKey) this.requestUpdate();
    }
  }
  updated(changed) {
    if (changed.size === 1 && changed.get("hover") !== void 0) return;
    for (const part of this.renderRoot.querySelectorAll("ha-card, .look-plot")) this.resizes?.observe(part);
    this.measure();
  }
  /** The plot's size, which the lines are drawn to, the legend's height, which they stay under, and the card's padding. */
  measure() {
    const card = this.renderRoot.querySelector("ha-card");
    const plot = card?.querySelector(".look-plot");
    if (!card?.offsetWidth) return;
    this.narrow = card.offsetWidth < NARROW_PX;
    if (!plot) return;
    this.plotWidth = plot.clientWidth;
    this.plotHeight = plot.clientHeight;
    const legend = plot.querySelector(".look-legend");
    this.legendHeight = legend?.offsetHeight ?? 0;
    if (legend) {
      const items = [...legend.children].map((item) => {
        const name = item.querySelector(".cut");
        return item.offsetWidth - name.offsetWidth + name.querySelector("span").offsetWidth + 1;
      });
      this.legendWidth = wrappedWidth(items, LEGEND_GAP_PX, plot.clientWidth - 16 - LEGEND_PADDING_PX) + LEGEND_PADDING_PX;
    }
    const ends = [...card.querySelectorAll(".end-name b span")].map((value) => value.offsetWidth + 1);
    this.endWidth = Math.max(0, ...ends);
    const names = [...card.querySelectorAll(".end-name .cut span")].map((name) => name.offsetWidth + 1);
    const frame = card.querySelector(".frame").clientWidth;
    const content = NAMES_START_PX + MARK_PX + Math.max(0, ...names) + NAME_GAP_PX + this.endWidth;
    this.namesWidth = Math.min(content, Math.floor(frame * NAMES_SHARE));
    this.frameWidth = frame;
    for (const name of plot.querySelectorAll(".cut")) {
      const whole = name.scrollWidth > name.clientWidth ? name.textContent.trim() : "";
      if (name.title !== whole) name.title = whole;
    }
    this.tipWidth = card.querySelector(".look-tip")?.offsetWidth ?? this.tipWidth;
    const values = card.querySelector(".readings");
    if (!values) return;
    const widths = [...values.children].map((reading) => ({
      name: reading.querySelector(".name span").offsetWidth + 1,
      value: reading.querySelector(".value").offsetWidth + 1
    }));
    const columns = columnsOf(widths, values.clientWidth, VALUES_GAP_PX);
    this.columns = columns.map((width) => `${width}px`).join(" ");
    this.readingsShown = columns.length;
  }
  /** The start and the end of the time drawn. Days are drawn whole. */
  get span() {
    const ahead = this.now + this.hoursAhead * HOUR3;
    const start = this.now - this.hours * HOUR3;
    if (this.period !== "day") return [start, ahead];
    return [dayStart(start, this.zone), Math.max(ahead, dayStart(this.now, this.zone, 1))];
  }
  lines() {
    const colors = this.hass.themes?.darkMode ? COLORS_DARK : COLORS_LIGHT;
    const [start] = this.span;
    const lines = [];
    let next = 0;
    for (const config of this.entities) {
      const entity = this.hass.states[config.entity];
      const factor = config.factor ?? 1;
      const before = lines.at(-1);
      const shares = before && config.faint && before.config.entity === config.entity;
      const plain = config.faint && this.byLimits;
      const color = config.color ? cssColor(config.color) : plain ? "var(--secondary-text-color)" : shares ? before.color : colors[next++] ?? "var(--secondary-text-color)";
      const points = config.attribute ? this.listedPoints(config) : this.fetchedPoints(config, start);
      lines.push({
        config,
        name: config.name || this.entityName(config.entity),
        color,
        points,
        value: (config.attribute ? valueAt(points, this.now)?.[1] : void 0) ?? numberOf(entity?.state, factor),
        held: !config.attribute && !!this.rows.get(config.entity)?.history
      });
    }
    return lines;
  }
  /** An attribute's list as points, cut to the hours the line is drawn for. */
  listedPoints(config) {
    const [start, end] = this.span;
    const from = config.hours_back === void 0 ? start : Math.max(start, this.now - config.hours_back * HOUR3);
    const to = config.hours_ahead === void 0 ? end : this.now + config.hours_ahead * HOUR3;
    const list = this.hass.states[config.entity]?.attributes[config.attribute];
    return within(listPoints(list, config.factor ?? 1, config.value || void 0), from, to);
  }
  /** A sensor's fetched rows as points, in the line's own units. */
  fetchedPoints({ entity, factor = 1, statistic = "mean" }, start) {
    const fetched = this.rowsFor === this.fetchKey ? this.rows.get(entity) : void 0;
    if (!fetched) return [];
    const key = [entity, factor, statistic].join("|");
    let points = this.points.get(key);
    if (!points) {
      points = fetched.statistics ? statisticPoints(fetched.statistics, this.period, statistic, factor) : fetched.history ? historyPoints(fetched.history, start, factor) : [];
      this.points.set(key, points);
    }
    const last = fetched.history ? points.at(-1) : void 0;
    return last && last[1] !== null ? [...points, [this.now, last[1]]] : points;
  }
  entityName(id) {
    const entity = this.hass.states[id];
    if (!entity) return this.text("common.missing_one");
    return this.hass.formatEntityName?.(entity, [{ type: "device" }, { type: "entity" }]) || String(entity.attributes.friendly_name ?? id);
  }
  /** The chart's unit: the one set, or the first sensor's own while its readings are drawn as they are. */
  get unit() {
    if (this.config?.unit !== void 0) return this.config.unit;
    const plain = this.entities.find((entity) => (entity.factor ?? 1) === 1);
    return String((plain && this.hass.states[plain.entity]?.attributes.unit_of_measurement) ?? "");
  }
  get limits() {
    return sortedLimits(this.config?.limits);
  }
  limitColor(level) {
    if (level < 0) return this.config?.base_color ? cssColor(this.config.base_color) : BASE_COLOR;
    const color = this.limits[level]?.color;
    return color ? cssColor(color) : LIMIT_COLORS[Math.min(level, LIMIT_COLORS.length - 1)];
  }
  limitName(level) {
    return (level < 0 ? this.config?.base_name : this.limits[level]?.name) ?? "";
  }
  render() {
    if (!this.config || !this.hass) return A;
    const trouble = this.trouble();
    if (trouble) {
      return b2`<ha-card class="${this.narrow ? "narrow" : ""}" style="height: ${this.heightPx}px"
                ><div class="content">${this.troubleHeader()} ${trouble}</div></ha-card
            >`;
    }
    const lines = this.lines();
    const [start, end] = this.span;
    const drawn = lines.flatMap((line) => line.points.map((point) => point[1])).filter((value) => value !== null);
    const scale = scaleOf(drawn, this.config, this.plotHeight < 90 ? 2 : 4);
    const chart = this.config.chart_height;
    return b2`<ha-card class="${this.narrow ? "narrow" : ""}" style="height: ${this.heightPx}px"
            ><div class="content">
                ${this.header(lines)} ${this.hasSub ? b2`<div class="look-sub sub">${this.sub(lines, scale)}</div>` : A}
                ${this.hasValues ? b2`<div class="readings" style="grid-template-columns: ${this.columns || "none"}">${this.valued(lines).map((line, index) => this.readingOf(line, scale, index < this.readingsShown))}</div>` : A}
                <div class="frame" style=${chart === void 0 ? A : `flex: 0 0 ${chart}px`}>
                    <div
                        class="look-plot"
                        tabindex="0"
                        role="group"
                        aria-label=${this.spoken(lines, scale)}
                        @keydown=${(event) => this.step(event, lines)}
                        @blur=${() => this.hover = void 0}
                        @pointermove=${(event) => this.point(event, lines)}
                        @pointerdown=${(event) => this.point(event, lines)}
                        @pointerleave=${(event) => event.pointerType === "mouse" && (this.hover = void 0)}
                    >
                        ${this.low && drawn.length ? b2`<div class="axis inside">${this.axis(start, end)}</div>` : A}
                        ${drawn.length ? this.plotWidth ? this.plot(lines, scale, start, end) : A : this.message()}
                    </div>
                    ${this.hasNames ? b2`<div class="names-column" style="width: ${this.namesWidth}px">${this.names(lines, scale)}</div>` : A}
                    ${this.tip(lines, scale, start, end)}
                </div>
                ${this.low ? A : b2`<div class="axis">${this.axis(start, end)}</div>`}
            </div></ha-card
        >`;
  }
  /** What keeps the card from showing anything: no sensor picked yet, or none of the picked ones there. */
  trouble() {
    if (!this.entities.length) return problem("setup", this.text("common.choose_sensors"));
    const { missing } = this;
    if (this.entities.some(({ entity }) => !missing.includes(entity))) return void 0;
    return problem("missing", this.missingText(missing), { ids: missing });
  }
  missingText(ids) {
    return ids.length === 1 ? this.text("common.missing_one") : this.format("common.missing_other", { count: formatNumber(this.numberFormat, ids.length, 0, 0) });
  }
  disc() {
    const icon = iconOf(this.config);
    return icon ? b2`<span class="look-disc"><ha-icon icon=${icon}></ha-icon></span>` : A;
  }
  /** The icon and the title alone, while a problem keeps the card from showing any reading. */
  troubleHeader() {
    const title = this.givenTitle ?? (this.mainEntity?.name || this.text("common.default_title"));
    if (!title && !iconOf(this.config)) return A;
    return b2`<div class="look-header">${this.disc()}<span class="look-title" title=${title}>${title}</span></div>`;
  }
  /** The icon, the title and the one sensor's reading. With nothing to hold, the row is left out and the chart has its room. */
  header(lines) {
    if (!this.hasHeader) return A;
    const main = this.mainEntity;
    const { missing } = this;
    const title = this.givenTitle ?? (main ? lines.find((line) => line.config === main)?.name ?? "" : this.text("common.default_title"));
    const value = main ? lines.find((line) => line.config === main)?.value ?? null : null;
    const level = value !== null && this.byLimits ? `--level: ${this.limitColor(levelOf(value, this.limits))}` : "";
    const state = level ? `${level}${this.config.icon_color === false ? "" : `; --look-state: ${LEVEL_MIX}`}` : A;
    return b2`<div class="look-header" style=${state}>
            ${this.disc()}
            <span class="look-title" title=${title}>${title}</span>
            ${missing.length ? idsInfo(missing) : A}
            ${main ? this.tappable(
      main.entity,
      b2`<span style=${level}>${this.number(value)}</span>${this.unit ? b2`<small>${this.unit}</small>` : A}`,
      `main ${level ? "leveled" : ""}`
    ) : A}
        </div>`;
  }
  /** The line under the title: what the limits call the reading now, the day's highest so far, and the peak still ahead. */
  sub(lines, scale) {
    const unit = this.unit ? ` ${this.unit}` : "";
    const parts = [];
    const main = lines.find((line) => line.config === this.mainEntity);
    let dot = A;
    if (this.byLimits && main && main.value !== null) {
      const level = levelOf(main.value, this.limits);
      dot = b2`<i class="dot" style="background: ${this.limitColor(level)}"></i>`;
      if (this.limitName(level)) parts.push(this.limitName(level));
      const today = main.points.at(-1);
      if (this.period === "day" && main.config.statistic === "max" && today?.[1] != null && today[0] >= dayStart(Date.now(), this.zone)) {
        parts.push(this.format("common.today_highest", { value: this.number(Math.max(today[1], main.value), scale) + unit }));
      }
    }
    const peaks = lines.filter(({ config }) => this.aheadLines.includes(config)).flatMap(({ name, points }) => {
      const peak = peakOf(points.filter(([time]) => time > this.now));
      return peak ? [{ name, time: peak[0], value: peak[1] }] : [];
    });
    if (peaks.length) {
      const { name, time, value } = peaks.reduce((best, peak) => peak.value > best.value ? peak : best);
      parts.push(
        this.format("common.ahead_highest", { name, value: this.number(value, scale) + unit, time: this.time(time, "short") })
      );
    }
    const said = parts.join(" \xB7 ");
    return b2`${dot}<span title=${said}>${said}</span>`;
  }
  /** A sensor's name over its reading, which has a dot in the line's colour before it. One left out is still measured. */
  readingOf(line, scale, shown) {
    return this.tappable(
      line.config.entity,
      b2`<span class="name" title=${line.name}><span>${line.name}</span></span>
                <span class="value"
                    ><i class="dot" style="background: ${line.color}"></i
                    >${this.number(line.value, scale)}${this.unit ? b2`<small>${this.unit}</small>` : A}</span
                >`,
      shown ? "reading" : "reading left-out"
    );
  }
  /** Whether the limits colour the line. A fainter one, which goes with another, keeps its own colour. */
  colored({ config }) {
    return this.byLimits && !config.faint;
  }
  swatch(line) {
    return b2`<i
            class="swatch ${line.config.dashed ? "dashed" : ""} ${line.config.faint ? "faint" : ""}"
            style="--line: ${line.color}"
        ></i>`;
  }
  /** The plot's text while there is nothing to draw, and none until the recorder has answered. */
  message() {
    const beside = this.plotHeight < MESSAGE_PX;
    if (this.failed) return problem("unavailable", this.text("common.fetch_failed"), { beside });
    if (this.rowsFor !== this.fetchKey && this.measured.length) return A;
    return nothingToShow("mdi:chart-line", this.text("common.no_data"), { middle: true, beside });
  }
  /** Everything inside the plot: the zones or the limits, the grid, the lines, and the plates over them. */
  plot(lines, scale, start, end) {
    const width = this.plotWidth;
    const height = this.plotHeight;
    const floor = this.low ? height - AXIS_IN_PX : height;
    const limits = this.limits;
    const inView = limits.map((limit, level) => ({ ...limit, level })).filter((limit) => inScale(scale, limit));
    const legend = this.layoutName === "zones" && !this.mainEntity;
    const zones = this.layoutName === "zones" && inView.length > 0;
    const top = legend ? Math.min(height * 0.45, this.legendHeight + 5) : 2;
    const x2 = (time) => (time - start) / (end - start) * width;
    const y3 = (value) => height - 2 - (value - scale.min) / (scale.max - scale.min) * (height - 2 - top);
    const across = (value, kind, style = "") => w`<line class=${kind} style=${style} x1="0" x2=${width} y1=${y3(value)} y2=${y3(value)} />`;
    const grid = scale.ticks.filter((tick) => !zones || inView.every(({ value }) => Math.abs(y3(value) - y3(tick)) >= EDGE_CLEAR_PX));
    const { byLimits } = this;
    const drawn = lines.map((line) => pixels(line.points, x2, y3, line.held));
    const ahead = end > this.now && this.hoursAhead > 0 ? x2(this.now) : void 0;
    const nowLine = this.config.now_line !== false;
    const ground = this.config.future_background !== false;
    const zoned = zones ? this.zonePlates(inView, y3, floor, legend ? this.legendHeight + 5 : 1, drawn) : void 0;
    return b2`<svg width=${width} height=${height} aria-hidden="true">
                <defs>
                    <clipPath id="within"><rect x="0" y=${top - 1} width=${width} height=${height - top + 1} /></clipPath>
                    ${byLimits ? this.gradient(y3, height) : A}
                </defs>
                ${zones ? this.zones(y3, width, height, scale) : A} ${grid.map((tick) => across(tick, "grid"))}
                ${this.times(start, end).times.map((time) => w`<line class="grid time" x1=${x2(time)} x2=${x2(time)} y1="0" y2=${height} />`)}
                ${inView.map(({ value, level }) => across(value, zones ? "edge" : "limit", `--line: ${this.limitColor(level)}`))}
                ${ahead === void 0 ? A : w`${ground ? w`<rect class="ahead" x=${ahead} y="0" width=${width - ahead} height=${height} />` : A}
                              ${nowLine ? w`<line class="now" x1=${ahead} x2=${ahead} y1="0" y2=${height} />` : A}`}
                <g clip-path="url(#within)">
                    ${[...lines].reverse().sort((a3, b3) => Number(!!b3.config.faint) - Number(!!a3.config.faint)).map(
      (line) => w`<path
                                class="line ${line.config.dashed ? "dashed" : ""} ${line.config.faint ? "faint" : ""}"
                                stroke=${byLimits && this.colored(line) ? "url(#by-limits)" : line.color}
                                d=${path(line.points, x2, y3, line.held)}
                            />`
    )}
                </g>
                ${this.hover === void 0 ? A : w`<line class="pointer" x1=${x2(this.hover)} x2=${x2(this.hover)} y1="0" y2=${height} />`}
            </svg>
            ${this.scalePlates(scale, grid, inView, y3, floor, top, zoned?.side === "left" ? zoned.tops : [])} ${zoned?.plates}
            ${this.layoutName === "names" ? A : this.beyond(scale, limits, legend, floor, y3, drawn)}
            ${legend ? b2`<div class="look-plate look-legend" style=${this.legendWidth ? `width: ${this.legendWidth}px` : A}>${this.valued(lines).map((line, index, all) => this.legendItem(line, scale, index === all.length - 1))}</div>` : A}`;
  }
  /** A line's name and value. The last one has the unit, which is everyone's. */
  legendItem(line, scale, last) {
    return this.tappable(
      line.config.entity,
      b2`<i class="dot" style="background: ${line.color}"></i><span class="cut"><span>${line.name}</span></span
                ><b>${this.number(line.value, scale)}${last && this.unit ? ` ${this.unit}` : ""}</b>`,
      "item"
    );
  }
  /** A colour for each height of the plot, changing sharply at each limit, for a line coloured by the limits. */
  gradient(y3, height) {
    const at = (value) => Math.min(1, Math.max(0, y3(value) / height));
    const limits = this.limits;
    const stops = limits.map(
      (limit, level) => w`<stop offset=${at(limit.value)} stop-color=${this.limitColor(level)} />
                <stop offset=${at(limit.value)} stop-color=${this.limitColor(level - 1)} />`
    ).reverse();
    return w`<linearGradient id="by-limits" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2=${height}>${stops}</linearGradient>`;
  }
  /** The limits as bands of colour, from the plot's top to its bottom. */
  zones(y3, width, height, scale) {
    const limits = this.limits;
    const edge = (level) => level < 0 || limits[level].value <= scale.min ? height : y3(limits[level].value);
    const roof = (level) => level >= limits.length || limits[level].value >= scale.max ? 0 : y3(limits[level].value);
    return [-1, ...limits.keys()].flatMap((level) => {
      const bottom = edge(level);
      const top = roof(level + 1);
      if (level >= 0 && limits[level].value >= scale.max || bottom <= top) return [];
      return [
        w`<rect class="zone ${level < 0 ? "base" : ""}" style="--line: ${this.limitColor(level)}" x="0" y=${top} width=${width} height=${bottom - top} />`
      ];
    });
  }
  /** The side of the plot where the lines pass behind fewer of the plates, the usual one when there is no difference. */
  freerSide(usual, plates, drawn) {
    const crossed = (side) => plates.reduce((sum, { text, top }) => {
      const width = Math.min(LIMIT_PLATE_PX + text.length * CHARACTER_PX, this.plotWidth - 6);
      const left = side === "left" ? 3 : this.plotWidth - 3 - width;
      return sum + drawn.filter((line) => crosses(line, { left, right: left + width, top, bottom: top + PLATE_PX })).length;
    }, 0);
    const other = usual === "left" ? "right" : "left";
    return crossed(other) < crossed(usual) ? other : usual;
  }
  /** Each zone's name and number over its lower edge, the lower zone's first where two don't fit, with where they went. */
  zonePlates(inView, y3, height, roof, drawn) {
    let last = Infinity;
    const placed = inView.flatMap(({ value, name, level }) => {
      const top = Math.max(roof, y3(value) - PLATE_PX);
      if (last - top < PLATE_PX || top + PLATE_PX > height) return [];
      last = top;
      const number2 = `${this.limitNumber(value)}${!name && this.unit ? ` ${this.unit}` : ""}`;
      return [{ level, top, name, number: number2, text: `${name ?? ""} ${number2}` }];
    });
    const side = this.freerSide("left", placed, drawn);
    return {
      side,
      tops: placed.map(({ top }) => top),
      plates: placed.map(
        ({ level, top, name, number: number2 }) => this.limitPlate(this.limitDot(level), name, number2, `${side}: 3px; top: ${top}px`)
      )
    };
  }
  limitDot(level) {
    return b2`<i class="dot" style="background: ${this.limitColor(level)}"></i>`;
  }
  /** A limit's name and number. A name too long for the plot is cut, the number never. */
  limitPlate(mark, name, number2, style) {
    return b2`<span class="look-plate limit-plate" style=${style}
            >${mark} ${name ? b2`<span class="cut">${name}</span> ` : A}<span class="whole">${number2}</span></span
        >`;
  }
  /**
   * The scale's numbers under the grid's lines, the unit once at the top, and with the values layout the limits' numbers.
   * A number gives way to a plate already at the left, whose top is in `taken`.
   */
  scalePlates(scale, grid, inView, y3, height, roof, taken) {
    const marked = this.layoutName === "values" ? inView : [];
    const placed = [];
    for (const tick of grid) {
      const under = y3(tick) + 2;
      const top = this.low && under - (height - PLATE_PX) <= PLATE_PX / 2 ? Math.min(under, height - PLATE_PX) : under;
      const last2 = placed.at(-1);
      if (top < roof - 2 || top + PLATE_PX > height || last2 && last2.top - top < PLATE_PX) continue;
      if (marked.some(({ value }) => Math.abs(y3(value) - y3(tick)) < PLATE_PX)) continue;
      if (taken.some((other) => Math.abs(other - top) < PLATE_PX)) continue;
      placed.push({ tick, top });
    }
    let last = Infinity;
    const limits = marked.flatMap(({ value, level }) => {
      const top = Math.min(height - PLATE_PX, Math.max(1, y3(value) - PLATE_PX / 2));
      if (last - top < PLATE_PX) return [];
      last = top;
      return [this.limitPlate(this.limitDot(level), void 0, this.limitNumber(value), `right: 3px; top: ${top}px`)];
    });
    return [
      ...placed.map(
        ({ tick, top }, index) => b2`<span class="look-plate" style="left: 3px; top: ${top}px"
                        >${this.tick(tick, scale)}${index === placed.length - 1 && this.unit ? ` ${this.unit}` : ""}</span
                    >`
      ),
      ...limits
    ];
  }
  /** With no limit in view, the nearest one's name and number, at the edge it is beyond. */
  beyond(scale, limits, legend, floor, y3, drawn) {
    const found = limitBeyond(scale, limits);
    if (!found) return A;
    const { limit, above } = found;
    const top = above ? legend ? this.legendHeight + 6 : 3 : floor - 3 - PLATE_PX;
    if (top < 0 || top + PLATE_PX > floor) return A;
    const number2 = this.limitNumber(limit.value);
    const text = `${limit.name ? `${limit.name} ` : ""}${number2}`;
    const taken = scale.ticks.some((tick) => Math.abs(y3(tick) + 2 - top) < PLATE_PX);
    const side = taken ? "right" : this.freerSide("right", [{ text, top }], drawn);
    const mark = b2`<i class="beyond ${above ? "" : "below"}" style="--line: ${this.limitColor(limits.indexOf(limit))}"></i>`;
    return this.limitPlate(mark, limit.name, number2, `${side}: 3px; top: ${top}px`);
  }
  /** The names and values at the plot's right, each at its line's end or its limit's height where there is room. */
  names(lines, scale) {
    const height = this.plotHeight;
    const y3 = (value) => height - 2 - (value - scale.min) / (scale.max - scale.min) * (height - 4);
    const room = Math.max(0, this.namesWidth - NAMES_START_PX - MARK_PX - NAME_GAP_PX - this.endWidth);
    const items = [];
    const add = (value, name, said, mark, entity) => {
      const at = Math.min(height, Math.max(0, y3(value))) - NAME_PX / 2;
      items.push({
        at,
        entity,
        title: `${name} ${said}`,
        content: b2`<span class="mark">${mark}</span><span class="cut" style="width: ${room}px"><span>${name}</span></span
                    ><b><span>${said}</span></b>`
      });
    };
    for (const line of lines) {
      const last = lastOf(line.points)?.[1];
      if (last != null && (lines.length > 1 || !this.mainEntity)) {
        const value = this.mainEntity || line.config.attribute ? last : line.value;
        const byLimits = this.colored(line);
        const color = byLimits ? this.limitColor(levelOf(last, this.limits)) : line.color;
        add(last, line.name, this.number(value, scale), this.swatch({ ...line, color }), line.config.entity);
      }
    }
    const beyond = limitBeyond(scale, this.limits)?.limit;
    this.limits.forEach((limit, level) => {
      const visible = limit.value >= scale.min && limit.value <= scale.max;
      if (!visible && limit !== beyond) return;
      const mark = visible ? b2`<i class="dot" style="background: ${this.limitColor(level)}"></i>` : b2`<i class="beyond ${limit.value > scale.max ? "" : "below"}" style="--line: ${this.limitColor(level)}"></i>`;
      add(limit.value, limit.name ?? "", this.limitNumber(limit.value), mark);
    });
    const shown = items.slice(0, Math.max(1, Math.floor(height / NAME_PX)));
    const tops = spread(
      shown.map((item) => item.at),
      NAME_PX,
      height
    );
    return shown.map(
      (item, index) => b2`<div class="at-end" style="top: ${tops[index]}px" title=${item.title}>
                    ${item.entity ? this.tappable(item.entity, item.content, "end-name") : b2`<div class="end-name">${item.content}</div>`}
                </div>`
    );
  }
  times(start, end) {
    return timeTicks(start, end, Math.max(2, Math.floor(this.plotWidth / TIME_PX)), this.zone);
  }
  /** The times under the plot. One too near an end to be whole is left out. */
  axis(start, end) {
    if (!this.plotWidth) return [];
    const { unit, times } = this.times(start, end);
    const format = unit === "hour" ? "clock" : unit === "month" ? "month" : end - start <= 8 * DAY2 ? "weekday" : "date";
    return times.flatMap((time) => {
      const at = (time - start) / (end - start) * this.plotWidth + 1;
      const label = this.time(time, format);
      const half = label.length * 3;
      return at < half || at > this.plotWidth - half ? [] : [b2`<span style="left: ${at}px">${label}</span>`];
    });
  }
  /** The points the pointer is nearest, one for each line that has one there. */
  at(time, lines) {
    const [start, end] = this.span;
    const reach = Math.max(lengthOf(this.period), (end - start) / 60);
    return lines.flatMap((line) => {
      const { points } = line;
      const at = line.held ? heldAt : line.config.attribute ? valueAt : void 0;
      const point = at ? at(points, time) : nearest(points, time, reach);
      return point ? [{ line, point }] : [];
    });
  }
  point(event, lines) {
    const plot = event.currentTarget;
    const box = plot.getBoundingClientRect();
    const [start, end] = this.span;
    const time = start + (event.clientX - box.left) / box.width * (end - start);
    const all = this.at(time, lines);
    const measured = all.filter(({ line }) => !line.config.attribute);
    const found = (measured.length ? measured : all).map(({ point }) => point[0]);
    this.hover = found.length ? found.reduce((best, at) => Math.abs(at - time) < Math.abs(best - time) ? at : best) : void 0;
  }
  /** The arrow keys go from point to point, starting from the latest, and Home and End to the first and the last. */
  step(event, lines) {
    if (event.target !== event.currentTarget || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    const measured = lines.filter((line) => !line.config.attribute && line.points.length);
    const [start, end] = this.span;
    const times = (measured.length ? measured : lines).flatMap(({ points }) => points.filter(([time, value]) => value !== null && time >= start && time <= end).map(([time]) => time)).sort((a3, b3) => a3 - b3);
    if (!times.length) return;
    event.preventDefault();
    const now = this.hover;
    const earlier = () => times.filter((time) => time < now).at(-1) ?? times[0];
    const later = () => times.find((time) => time > now) ?? times.at(-1);
    if (event.key === "Home") this.hover = times[0];
    else if (event.key === "End" || now === void 0) this.hover = times.at(-1);
    else this.hover = event.key === "ArrowLeft" ? earlier() : later();
  }
  /** The chart in words: its lines, or while a point is chosen its time and the values there. */
  spoken(lines, scale) {
    if (this.hover === void 0) return lines.map(({ name }) => name).join(", ");
    const unit = this.unit ? ` ${this.unit}` : "";
    const values = this.at(this.hover, lines).map(({ line, point }) => `${line.name} ${this.number(point[1], scale)}${unit}`);
    return [this.time(this.hover, this.period === "day" ? "day" : "full"), ...values].join(", ");
  }
  /** The popup beside the pointer's line, on the side with more room: the time, and every line's value then. */
  tip(lines, scale, start, end) {
    if (this.hover === void 0) return A;
    const found = this.at(this.hover, lines);
    if (!found.length) return A;
    const x2 = (this.hover - start) / (end - start) * this.plotWidth;
    const beside = x2 < this.plotWidth / 2 ? x2 + TIP_GAP : x2 - TIP_GAP - this.tipWidth;
    const left = Math.max(0, Math.min(beside, this.frameWidth - this.tipWidth));
    const unit = this.unit ? ` ${this.unit}` : "";
    return b2`<div class="look-tip" role="tooltip" style="left: ${left}px">
            <b>${this.time(this.hover, this.period === "day" ? "day" : "full")}</b>
            ${found.map(({ line, point }) => {
      const level = levelOf(point[1], this.limits);
      const colored = this.colored(line);
      const name = colored ? this.limitName(level) : "";
      return b2`<div>
                    <span>${this.swatch(colored ? { ...line, color: this.limitColor(level) } : line)}${line.name}</span>
                    <b>${this.number(point[1], scale)}${unit}${name ? ` \xB7 ${name}` : ""}</b>
                </div>`;
    })}
            ${this.widestBlock(lines, scale)}
        </div>`;
  }
  /** The times and values the popup is kept as wide as, hidden. Raw history can have tens of thousands of points to go through. */
  widestBlock(lines, scale) {
    const keys = [this.hass, this.config, this.rows, this.now, scale.max - scale.min];
    if (this.widestMade?.keys.every((key, index) => key === keys[index])) return this.widestMade.block;
    const block = b2`<div class="widest" aria-hidden="true">
            ${WIDEST_TIMES.map((time) => b2`<b>${this.time(moment(time, this.zone), this.period === "day" ? "day" : "full")}</b>`)}
            ${lines.map(
      (line) => this.widest(line, scale).map((value) => b2`<div><span>${this.swatch(line)}${line.name}</span><b>${value}</b></div>`)
    )}
        </div>`;
    this.widestMade = { keys, block };
    return block;
  }
  /**
   * The popup's values that could be the widest of a line's, one for each limit and number of digits. The popup is as
   * wide as they need all the time, so it doesn't change its width as the pointer moves.
   */
  widest(line, scale) {
    const limits = this.limits;
    const colored = this.colored(line);
    const found = /* @__PURE__ */ new Map();
    for (const [, value] of line.points) {
      if (value === null) continue;
      const level = colored ? levelOf(value, limits) : -1;
      const key = `${level} ${value < 0} ${Math.floor(Math.log10(Math.max(1, Math.abs(value))))}`;
      if (found.has(key)) continue;
      const name = colored ? this.limitName(level) : "";
      found.set(key, `${this.number(value, scale, true)}${this.unit ? ` ${this.unit}` : ""}${name ? ` \xB7 ${name}` : ""}`);
    }
    return [...found.values()];
  }
  /** A part that stands for an entity, which takes tap, hold and double tap, or the part alone with no action. */
  tappable(entity, content, part) {
    if (!isTappable(this.config)) return b2`<div class=${part}>${content}</div>`;
    const gestures = this.gesturesFor(entity);
    return b2`<div
            class="${part} tap"
            role="button"
            tabindex="0"
            @pointerdown=${(event) => gestures.pointerDown(event)}
            @pointerup=${() => gestures.pointerUp()}
            @pointercancel=${() => gestures.pointerUp()}
            @pointerleave=${() => gestures.pointerUp()}
            @click=${() => gestures.click()}
            @keydown=${(event) => (event.key === "Enter" || event.key === " ") && (event.preventDefault(), gestures.click())}
        >
            ${content}
        </div>`;
  }
  gesturesFor(entity) {
    let detector = this.gestures.get(entity);
    if (!detector) {
      detector = new GestureDetector(
        () => this.config,
        (gesture) => this.act(entity, gesture)
      );
      this.gestures.set(entity, detector);
    }
    return detector;
  }
  act(entity, gesture) {
    const { tap_action, hold_action, double_tap_action } = this.config ?? {};
    this.dispatchEvent(
      new CustomEvent("hass-action", {
        detail: { config: { entity, tap_action, hold_action, double_tap_action }, action: gesture },
        bubbles: true,
        composed: true
      })
    );
  }
  get language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
  /** The zone chosen in the user's profile. Daily statistics are of Home Assistant's own days, so they are drawn in its zone. */
  get zone() {
    return this.period === "day" || this.hass?.locale?.time_zone === "server" ? this.hass?.config?.time_zone : void 0;
  }
  get numberFormat() {
    return { language: this.language, number_format: this.hass?.locale?.number_format };
  }
  text(key) {
    return translate(this.language, key);
  }
  format(key, values) {
    return this.text(key).replace(/\{(\w+)\}/g, (_2, name) => values[name] ?? "");
  }
  /**
   * A number with as many decimals as tell the chart's values apart, or as many as the config sets. Without a scale, as
   * for the reading beside the title, its own size decides.
   */
  number(value, scale, allDecimals = false) {
    if (value === null) return "\u2013";
    const range = scale ? scale.max - scale.min : Math.abs(value);
    const fitting = !scale && Number.isInteger(value) ? 0 : range >= 100 ? 0 : range >= 5 ? 1 : range >= 0.5 ? 2 : 3;
    const digits = this.config?.decimals ?? (Math.abs(value) < 10 ? Math.max(1, fitting) : fitting);
    const least = this.config?.decimals ?? (allDecimals ? digits : 0);
    return formatNumber(this.numberFormat, value, least, digits);
  }
  /** A limit's number, with the decimals it was given. */
  limitNumber(value) {
    return formatNumber(this.numberFormat, value, 0, 6);
  }
  /** A number on the scale, all of them with as many decimals as the one that needs the most. */
  tick(value, scale) {
    const digits = Math.max(...scale.ticks.map((tick) => String(tick).split(".")[1]?.length ?? 0));
    return formatNumber(this.numberFormat, value, digits, digits);
  }
  time(at, format) {
    const chosen = this.hass?.locale?.time_format;
    const clock = {
      hour: "numeric",
      minute: "2-digit",
      ...chosen === "12" || chosen === "24" ? { hour12: chosen === "12" } : {}
    };
    const date = { day: "numeric", month: "numeric" };
    const options = {
      clock,
      weekday: { weekday: "short", ...date },
      date,
      month: { month: "short" },
      day: { weekday: "short", ...date },
      full: { weekday: "short", ...date, ...clock },
      short: { weekday: "short", ...clock }
    };
    return formatTime(at, this.language, this.zone, options[format]);
  }
  static get styles() {
    return [
      lookHeader,
      lookMessage,
      lookPlot,
      lookTip,
      i`
                :host {
                    display: block;
                }

                ha-card {
                    box-sizing: border-box;
                    display: flex;
                    flex-direction: column;
                    transition: none;
                }

                /*
                 * The padding is 16 px with the card's border, and 12 px on a narrow card. The border is taken off in the
                 * margin, as a panel view and some themes set its width to a 0 without a unit. That makes the sum invalid,
                 * which leaves a margin at 0 but would leave the padding at 0 too.
                 */
                .content {
                    box-sizing: border-box;
                    flex: 1 1 auto;
                    min-height: 0;
                    display: flex;
                    flex-direction: column;
                    margin: calc(0px - var(--ha-card-border-width, 1px));
                    padding: 16px;
                }

                .narrow .content {
                    padding: 12px;
                }

                small {
                    font-size: 13px;
                    color: var(--secondary-text-color);
                    margin-inline-start: 3px;
                }

                /* The lit area is drawn around the part, as far past its content on both sides, and takes no room. */
                .tap {
                    position: relative;
                    isolation: isolate;
                    cursor: pointer;
                    outline: none;
                }

                .tap::after {
                    content: "";
                    position: absolute;
                    z-index: -1;
                    inset: var(--lit, 0 -4px);
                    border-radius: 4px;
                }

                .tap:focus-visible::after {
                    outline: 2px solid var(--primary-color);
                    outline-offset: -1px;
                }

                @media (hover: hover) {
                    .tap:hover::after {
                        background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    }
                }

                .main {
                    --lit: -1px -6px;
                    flex: none;
                    font-size: 24px;
                    line-height: 30px;
                    white-space: nowrap;
                }

                /* Mixed with the text's own colour, as a yellow can't be read on a light card. */
                .main.leveled span {
                    color: ${r(LEVEL_MIX)};
                }

                .sub {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    height: 16px;
                }

                .sub span,
                .cut {
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                .dot {
                    flex: none;
                    width: 6px;
                    height: 6px;
                    border-radius: 50%;
                }

                .sub .dot {
                    width: 8px;
                    height: 8px;
                }

                .swatch {
                    flex: none;
                    display: inline-block;
                    width: 10px;
                    height: 3px;
                    border-radius: 2px;
                    margin-inline-end: 5px;
                    vertical-align: middle;
                    background: var(--line);
                }

                .swatch.dashed {
                    background: repeating-linear-gradient(90deg, var(--line) 0 3px, transparent 3px 5px);
                }

                .swatch.faint {
                    opacity: 0.55;
                }

                .readings {
                    position: relative;
                    flex: none;
                    display: grid;
                    grid-auto-flow: column;
                    gap: 12px;
                    margin-top: 6px;
                    height: 36px;
                }

                /* As wide as its text, not its column, so the lit area is even around it. */
                .reading {
                    --lit: -3px -5px;
                    width: max-content;
                    max-width: 100%;
                }

                .reading .name {
                    display: block;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                    font-size: 12px;
                    line-height: 16px;
                    color: var(--secondary-text-color);
                }

                /* Takes no room, and can still be measured for when the card is wider. */
                .reading.left-out {
                    position: absolute;
                    visibility: hidden;
                }

                /* As wide as its text, so the card can measure it. */
                .reading .value {
                    display: flex;
                    align-items: center;
                    width: max-content;
                    font-size: 16px;
                    line-height: 20px;
                    white-space: nowrap;
                }

                .reading .dot {
                    width: 8px;
                    height: 8px;
                    margin-inline-end: 6px;
                }

                .reading small {
                    font-size: 11px;
                    margin-inline-start: 2px;
                }

                .frame {
                    position: relative;
                    flex: 1 1 0;
                    min-height: 0;
                    margin-top: 8px;
                    display: flex;
                }

                .look-plot {
                    flex: 1;
                    min-width: 0;
                    touch-action: pan-y;
                    outline: none;
                }

                .look-plot:focus-visible {
                    outline: 2px solid var(--primary-color);
                    outline-offset: 1px;
                }

                svg {
                    position: absolute;
                    inset: 0;
                }

                .grid,
                .limit,
                .now,
                .pointer {
                    stroke: var(--secondary-text-color);
                    stroke-opacity: 0.16;
                }

                .grid.time {
                    stroke-opacity: 0.1;
                }

                .limit {
                    stroke: var(--line);
                    stroke-opacity: 0.8;
                    stroke-dasharray: 4 4;
                }

                .edge {
                    stroke: var(--line);
                    stroke-opacity: 0.45;
                }

                .now,
                .pointer {
                    stroke: var(--primary-text-color);
                    stroke-opacity: 0.5;
                }

                .ahead {
                    fill: var(--secondary-text-color);
                    fill-opacity: 0.07;
                }

                .zone {
                    fill: var(--line);
                    fill-opacity: 0.15;
                }

                .zone.base {
                    fill-opacity: 0.09;
                }

                .line {
                    fill: none;
                    stroke-width: 2;
                    stroke-linejoin: round;
                    stroke-linecap: round;
                }

                .line.dashed {
                    stroke-dasharray: 5 4;
                    stroke-linecap: butt;
                }

                .line.faint {
                    stroke-width: 1.5;
                    stroke-opacity: 0.6;
                }

                /* Takes the pointer for a cut name's tooltip. The plot still gets its moves, as the plate is inside it. */
                .limit-plate {
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    box-sizing: border-box;
                    max-width: calc(100% - 6px);
                    pointer-events: auto;
                    color: var(--primary-text-color);
                }

                .limit-plate .whole {
                    flex: none;
                }

                .beyond {
                    flex: none;
                    width: 8px;
                    height: 7px;
                    background: var(--line);
                    clip-path: polygon(50% 0, 100% 100%, 0 100%);
                }

                .beyond.below {
                    transform: rotate(180deg);
                }

                .look-plate.look-legend {
                    top: 3px;
                    right: 3px;
                    flex-wrap: wrap;
                    gap: 0 10px;
                    box-sizing: border-box;
                    max-width: calc(100% - 16px);
                    pointer-events: auto;
                }

                .item {
                    display: flex;
                    align-items: center;
                    max-width: 100%;
                }

                .item .dot {
                    margin-inline-end: 5px;
                }

                .look-legend b,
                .end-name b {
                    font-weight: 500;
                    color: var(--primary-text-color);
                    margin-inline-start: 4px;
                }

                .names-column {
                    position: relative;
                    flex: none;
                }

                .at-end {
                    position: absolute;
                    left: 6px;
                    right: 0;
                    font-size: 11px;
                    line-height: 14px;
                    color: var(--secondary-text-color);
                }

                .end-name {
                    display: flex;
                    align-items: center;
                    width: max-content;
                }

                .end-name .mark {
                    flex: none;
                    display: flex;
                    align-items: center;
                    width: 15px;
                }

                .end-name b {
                    flex: none;
                    margin-inline-start: 12px;
                }

                .axis {
                    position: relative;
                    flex: none;
                    height: 18px;
                    box-sizing: border-box;
                    padding-top: 4px;
                    font-size: 10.5px;
                    line-height: 14px;
                    color: var(--secondary-text-color);
                }

                /* Under the lines, as plates over them would hide what runs along the plot's bottom. */
                .axis.inside {
                    position: absolute;
                    inset: auto 0 2px;
                    height: 15px;
                    padding: 0;
                    pointer-events: none;
                }

                .axis span {
                    position: absolute;
                    transform: translateX(-50%);
                    white-space: nowrap;
                }

                .look-tip {
                    top: 6px;
                    max-width: 100%;
                    font-variant-numeric: tabular-nums;
                }

                /* Takes the width of the widest readings, and no height. */
                .look-tip .widest {
                    display: block;
                    height: 0;
                    overflow: hidden;
                    visibility: hidden;
                }

                .look-tip .widest > b {
                    display: block;
                }

                .look-tip span {
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                .look-tip b {
                    font-weight: 500;
                }

                .look-tip div {
                    display: flex;
                    justify-content: space-between;
                    gap: 12px;
                    color: var(--secondary-text-color);
                }

                .look-tip div b {
                    color: var(--primary-text-color);
                }
            `
    ];
  }
};
__decorateClass([
  n4({ attribute: false })
], SensorChartCard.prototype, "hass", 2);
__decorateClass([
  n4({ attribute: false })
], SensorChartCard.prototype, "layout", 2);
__decorateClass([
  r5()
], SensorChartCard.prototype, "config", 2);
__decorateClass([
  r5()
], SensorChartCard.prototype, "rows", 2);
__decorateClass([
  r5()
], SensorChartCard.prototype, "rowsFor", 2);
__decorateClass([
  r5()
], SensorChartCard.prototype, "failed", 2);
__decorateClass([
  r5()
], SensorChartCard.prototype, "now", 2);
__decorateClass([
  r5()
], SensorChartCard.prototype, "plotWidth", 2);
__decorateClass([
  r5()
], SensorChartCard.prototype, "plotHeight", 2);
__decorateClass([
  r5()
], SensorChartCard.prototype, "legendHeight", 2);
__decorateClass([
  r5()
], SensorChartCard.prototype, "legendWidth", 2);
__decorateClass([
  r5()
], SensorChartCard.prototype, "endWidth", 2);
__decorateClass([
  r5()
], SensorChartCard.prototype, "namesWidth", 2);
__decorateClass([
  r5()
], SensorChartCard.prototype, "frameWidth", 2);
__decorateClass([
  r5()
], SensorChartCard.prototype, "tipWidth", 2);
__decorateClass([
  r5()
], SensorChartCard.prototype, "narrow", 2);
__decorateClass([
  r5()
], SensorChartCard.prototype, "columns", 2);
__decorateClass([
  r5()
], SensorChartCard.prototype, "readingsShown", 2);
__decorateClass([
  r5()
], SensorChartCard.prototype, "hover", 2);
SensorChartCard = __decorateClass([
  t3("sensor-chart-card")
], SensorChartCard);
function path(points, x2, y3, held = false) {
  let drawn = "";
  let pen = false;
  points.forEach(([time, value], index) => {
    if (held && pen) drawn += `H${x2(time).toFixed(1)}`;
    if (value === null) {
      pen = false;
      return;
    }
    const alone = !pen && (held ? index === points.length - 1 : points[index + 1]?.[1] == null);
    drawn += `${pen ? "L" : "M"}${x2(time).toFixed(1)} ${y3(value).toFixed(1)}${alone ? "h0.01" : ""}`;
    pen = true;
  });
  return drawn;
}
function pixels(points, x2, y3, held) {
  return points.flatMap(([time, value], index) => {
    const before = points[index - 1]?.[1];
    const corner = held && before != null ? [[x2(time), y3(before)]] : [];
    return [...corner, value === null ? null : [x2(time), y3(value)]];
  });
}
export {
  SensorChartCard,
  path,
  pixels
};
