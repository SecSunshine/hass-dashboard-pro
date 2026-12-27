const t=globalThis,e=t.ShadowRoot&&(void 0===t.ShadyCSS||t.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,a=Symbol(),r=new WeakMap;let i=class{constructor(t,e,r){if(this._$cssResult$=!0,r!==a)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o;const a=this.t;if(e&&void 0===t){const e=void 0!==a&&1===a.length;e&&(t=r.get(a)),void 0===t&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),e&&r.set(a,t))}return t}toString(){return this.cssText}};const n=(t,...e)=>{const r=1===t.length?t[0]:e.reduce((e,a,r)=>e+(t=>{if(!0===t._$cssResult$)return t.cssText;if("number"==typeof t)return t;throw Error("Value passed to 'css' function must be a 'css' function result: "+t+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(a)+t[r+1],t[0]);return new i(r,t,a)},s=e?t=>t:t=>t instanceof CSSStyleSheet?(t=>{let e="";for(const a of t.cssRules)e+=a.cssText;return(t=>new i("string"==typeof t?t:t+"",void 0,a))(e)})(t):t,{is:o,defineProperty:d,getOwnPropertyDescriptor:l,getOwnPropertyNames:c,getOwnPropertySymbols:p,getPrototypeOf:h}=Object,u=globalThis,m=u.trustedTypes,f=m?m.emptyScript:"",g=u.reactiveElementPolyfillSupport,b=(t,e)=>t,v={toAttribute(t,e){switch(e){case Boolean:t=t?f:null;break;case Object:case Array:t=null==t?t:JSON.stringify(t)}return t},fromAttribute(t,e){let a=t;switch(e){case Boolean:a=null!==t;break;case Number:a=null===t?null:Number(t);break;case Object:case Array:try{a=JSON.parse(t)}catch(t){a=null}}return a}},y=(t,e)=>!o(t,e),_={attribute:!0,type:String,converter:v,reflect:!1,useDefault:!1,hasChanged:y};Symbol.metadata??=Symbol("metadata"),u.litPropertyMetadata??=new WeakMap;let x=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=_){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){const a=Symbol(),r=this.getPropertyDescriptor(t,a,e);void 0!==r&&d(this.prototype,t,r)}}static getPropertyDescriptor(t,e,a){const{get:r,set:i}=l(this.prototype,t)??{get(){return this[e]},set(t){this[e]=t}};return{get:r,set(e){const n=r?.call(this);i?.call(this,e),this.requestUpdate(t,n,a)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??_}static _$Ei(){if(this.hasOwnProperty(b("elementProperties")))return;const t=h(this);t.finalize(),void 0!==t.l&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(b("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(b("properties"))){const t=this.properties,e=[...c(t),...p(t)];for(const a of e)this.createProperty(a,t[a])}const t=this[Symbol.metadata];if(null!==t){const e=litPropertyMetadata.get(t);if(void 0!==e)for(const[t,a]of e)this.elementProperties.set(t,a)}this._$Eh=new Map;for(const[t,e]of this.elementProperties){const a=this._$Eu(t,e);void 0!==a&&this._$Eh.set(a,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){const e=[];if(Array.isArray(t)){const a=new Set(t.flat(1/0).reverse());for(const t of a)e.unshift(s(t))}else void 0!==t&&e.push(s(t));return e}static _$Eu(t,e){const a=e.attribute;return!1===a?void 0:"string"==typeof a?a:"string"==typeof t?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),void 0!==this.renderRoot&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){const t=new Map,e=this.constructor.elementProperties;for(const a of e.keys())this.hasOwnProperty(a)&&(t.set(a,this[a]),delete this[a]);t.size>0&&(this._$Ep=t)}createRenderRoot(){const a=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((a,r)=>{if(e)a.adoptedStyleSheets=r.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(const e of r){const r=document.createElement("style"),i=t.litNonce;void 0!==i&&r.setAttribute("nonce",i),r.textContent=e.cssText,a.appendChild(r)}})(a,this.constructor.elementStyles),a}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,a){this._$AK(t,a)}_$ET(t,e){const a=this.constructor.elementProperties.get(t),r=this.constructor._$Eu(t,a);if(void 0!==r&&!0===a.reflect){const i=(void 0!==a.converter?.toAttribute?a.converter:v).toAttribute(e,a.type);this._$Em=t,null==i?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(t,e){const a=this.constructor,r=a._$Eh.get(t);if(void 0!==r&&this._$Em!==r){const t=a.getPropertyOptions(r),i="function"==typeof t.converter?{fromAttribute:t.converter}:void 0!==t.converter?.fromAttribute?t.converter:v;this._$Em=r;const n=i.fromAttribute(e,t.type);this[r]=n??this._$Ej?.get(r)??n,this._$Em=null}}requestUpdate(t,e,a,r=!1,i){if(void 0!==t){const n=this.constructor;if(!1===r&&(i=this[t]),a??=n.getPropertyOptions(t),!((a.hasChanged??y)(i,e)||a.useDefault&&a.reflect&&i===this._$Ej?.get(t)&&!this.hasAttribute(n._$Eu(t,a))))return;this.C(t,e,a)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(t,e,{useDefault:a,reflect:r,wrapped:i},n){a&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,n??e??this[t]),!0!==i||void 0!==n)||(this._$AL.has(t)||(this.hasUpdated||a||(e=void 0),this._$AL.set(t,e)),!0===r&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}const t=this.scheduleUpdate();return null!=t&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[t,e]of this._$Ep)this[t]=e;this._$Ep=void 0}const t=this.constructor.elementProperties;if(t.size>0)for(const[e,a]of t){const{wrapped:t}=a,r=this[e];!0!==t||this._$AL.has(e)||void 0===r||this.C(e,void 0,a,r)}}let t=!1;const e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(e){throw t=!1,this._$EM(),e}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(t){}firstUpdated(t){}};x.elementStyles=[],x.shadowRootOptions={mode:"open"},x[b("elementProperties")]=new Map,x[b("finalized")]=new Map,g?.({ReactiveElement:x}),(u.reactiveElementVersions??=[]).push("2.1.2");const w=globalThis,$=t=>t,k=w.trustedTypes,A=k?k.createPolicy("lit-html",{createHTML:t=>t}):void 0,M="$lit$",S=`lit$${Math.random().toFixed(9).slice(2)}$`,F="?"+S,C=`<${F}>`,E=document,N=()=>E.createComment(""),B=t=>null===t||"object"!=typeof t&&"function"!=typeof t,T=Array.isArray,z="[ \t\n\f\r]",L=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,I=/-->/g,P=/>/g,D=RegExp(`>|${z}(?:([^\\s"'>=/]+)(${z}*=${z}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),O=/'/g,j=/"/g,R=/^(?:script|style|textarea|title)$/i,U=(t=>(e,...a)=>({_$litType$:t,strings:e,values:a}))(1),H=Symbol.for("lit-noChange"),W=Symbol.for("lit-nothing"),V=new WeakMap,q=E.createTreeWalker(E,129);function X(t,e){if(!T(t)||!t.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==A?A.createHTML(e):e}const J=(t,e)=>{const a=t.length-1,r=[];let i,n=2===e?"<svg>":3===e?"<math>":"",s=L;for(let e=0;e<a;e++){const a=t[e];let o,d,l=-1,c=0;for(;c<a.length&&(s.lastIndex=c,d=s.exec(a),null!==d);)c=s.lastIndex,s===L?"!--"===d[1]?s=I:void 0!==d[1]?s=P:void 0!==d[2]?(R.test(d[2])&&(i=RegExp("</"+d[2],"g")),s=D):void 0!==d[3]&&(s=D):s===D?">"===d[0]?(s=i??L,l=-1):void 0===d[1]?l=-2:(l=s.lastIndex-d[2].length,o=d[1],s=void 0===d[3]?D:'"'===d[3]?j:O):s===j||s===O?s=D:s===I||s===P?s=L:(s=D,i=void 0);const p=s===D&&t[e+1].startsWith("/>")?" ":"";n+=s===L?a+C:l>=0?(r.push(o),a.slice(0,l)+M+a.slice(l)+S+p):a+S+(-2===l?e:p)}return[X(t,n+(t[a]||"<?>")+(2===e?"</svg>":3===e?"</math>":"")),r]};class G{constructor({strings:t,_$litType$:e},a){let r;this.parts=[];let i=0,n=0;const s=t.length-1,o=this.parts,[d,l]=J(t,e);if(this.el=G.createElement(d,a),q.currentNode=this.el.content,2===e||3===e){const t=this.el.content.firstChild;t.replaceWith(...t.childNodes)}for(;null!==(r=q.nextNode())&&o.length<s;){if(1===r.nodeType){if(r.hasAttributes())for(const t of r.getAttributeNames())if(t.endsWith(M)){const e=l[n++],a=r.getAttribute(t).split(S),s=/([.?@])?(.*)/.exec(e);o.push({type:1,index:i,name:s[2],strings:a,ctor:"."===s[1]?tt:"?"===s[1]?et:"@"===s[1]?at:Z}),r.removeAttribute(t)}else t.startsWith(S)&&(o.push({type:6,index:i}),r.removeAttribute(t));if(R.test(r.tagName)){const t=r.textContent.split(S),e=t.length-1;if(e>0){r.textContent=k?k.emptyScript:"";for(let a=0;a<e;a++)r.append(t[a],N()),q.nextNode(),o.push({type:2,index:++i});r.append(t[e],N())}}}else if(8===r.nodeType)if(r.data===F)o.push({type:2,index:i});else{let t=-1;for(;-1!==(t=r.data.indexOf(S,t+1));)o.push({type:7,index:i}),t+=S.length-1}i++}}static createElement(t,e){const a=E.createElement("template");return a.innerHTML=t,a}}function K(t,e,a=t,r){if(e===H)return e;let i=void 0!==r?a._$Co?.[r]:a._$Cl;const n=B(e)?void 0:e._$litDirective$;return i?.constructor!==n&&(i?._$AO?.(!1),void 0===n?i=void 0:(i=new n(t),i._$AT(t,a,r)),void 0!==r?(a._$Co??=[])[r]=i:a._$Cl=i),void 0!==i&&(e=K(t,i._$AS(t,e.values),i,r)),e}class Y{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){const{el:{content:e},parts:a}=this._$AD,r=(t?.creationScope??E).importNode(e,!0);q.currentNode=r;let i=q.nextNode(),n=0,s=0,o=a[0];for(;void 0!==o;){if(n===o.index){let e;2===o.type?e=new Q(i,i.nextSibling,this,t):1===o.type?e=new o.ctor(i,o.name,o.strings,this,t):6===o.type&&(e=new rt(i,this,t)),this._$AV.push(e),o=a[++s]}n!==o?.index&&(i=q.nextNode(),n++)}return q.currentNode=E,r}p(t){let e=0;for(const a of this._$AV)void 0!==a&&(void 0!==a.strings?(a._$AI(t,a,e),e+=a.strings.length-2):a._$AI(t[e])),e++}}class Q{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,a,r){this.type=2,this._$AH=W,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=a,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode;const e=this._$AM;return void 0!==e&&11===t?.nodeType&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=K(this,t,e),B(t)?t===W||null==t||""===t?(this._$AH!==W&&this._$AR(),this._$AH=W):t!==this._$AH&&t!==H&&this._(t):void 0!==t._$litType$?this.$(t):void 0!==t.nodeType?this.T(t):(t=>T(t)||"function"==typeof t?.[Symbol.iterator])(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==W&&B(this._$AH)?this._$AA.nextSibling.data=t:this.T(E.createTextNode(t)),this._$AH=t}$(t){const{values:e,_$litType$:a}=t,r="number"==typeof a?this._$AC(t):(void 0===a.el&&(a.el=G.createElement(X(a.h,a.h[0]),this.options)),a);if(this._$AH?._$AD===r)this._$AH.p(e);else{const t=new Y(r,this),a=t.u(this.options);t.p(e),this.T(a),this._$AH=t}}_$AC(t){let e=V.get(t.strings);return void 0===e&&V.set(t.strings,e=new G(t)),e}k(t){T(this._$AH)||(this._$AH=[],this._$AR());const e=this._$AH;let a,r=0;for(const i of t)r===e.length?e.push(a=new Q(this.O(N()),this.O(N()),this,this.options)):a=e[r],a._$AI(i),r++;r<e.length&&(this._$AR(a&&a._$AB.nextSibling,r),e.length=r)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){const e=$(t).nextSibling;$(t).remove(),t=e}}setConnected(t){void 0===this._$AM&&(this._$Cv=t,this._$AP?.(t))}}class Z{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,a,r,i){this.type=1,this._$AH=W,this._$AN=void 0,this.element=t,this.name=e,this._$AM=r,this.options=i,a.length>2||""!==a[0]||""!==a[1]?(this._$AH=Array(a.length-1).fill(new String),this.strings=a):this._$AH=W}_$AI(t,e=this,a,r){const i=this.strings;let n=!1;if(void 0===i)t=K(this,t,e,0),n=!B(t)||t!==this._$AH&&t!==H,n&&(this._$AH=t);else{const r=t;let s,o;for(t=i[0],s=0;s<i.length-1;s++)o=K(this,r[a+s],e,s),o===H&&(o=this._$AH[s]),n||=!B(o)||o!==this._$AH[s],o===W?t=W:t!==W&&(t+=(o??"")+i[s+1]),this._$AH[s]=o}n&&!r&&this.j(t)}j(t){t===W?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}}class tt extends Z{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===W?void 0:t}}class et extends Z{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==W)}}class at extends Z{constructor(t,e,a,r,i){super(t,e,a,r,i),this.type=5}_$AI(t,e=this){if((t=K(this,t,e,0)??W)===H)return;const a=this._$AH,r=t===W&&a!==W||t.capture!==a.capture||t.once!==a.once||t.passive!==a.passive,i=t!==W&&(a===W||r);r&&this.element.removeEventListener(this.name,this,a),i&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}}class rt{constructor(t,e,a){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=a}get _$AU(){return this._$AM._$AU}_$AI(t){K(this,t)}}const it=w.litHtmlPolyfillSupport;it?.(G,Q),(w.litHtmlVersions??=[]).push("3.3.3");const nt=globalThis;let st=class extends x{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){const e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=((t,e,a)=>{const r=a?.renderBefore??e;let i=r._$litPart$;if(void 0===i){const t=a?.renderBefore??null;r._$litPart$=i=new Q(e.insertBefore(N(),t),t,void 0,a??{})}return i._$AI(t),i})(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return H}};st._$litElement$=!0,st.finalized=!0,nt.litElementHydrateSupport?.({LitElement:st});const ot=nt.litElementPolyfillSupport;ot?.({LitElement:st}),(nt.litElementVersions??=[]).push("4.2.2");const dt={light:{label:"灯光",color:"#FEF3C7"},switch:{label:"开关",color:"#EDE9FE"},climate:{label:"空调",color:"#DBEAFE"},fan:{label:"风扇",color:"#ECFDF5"},cover:{label:"窗帘",color:"#EDE9FE"},lock:{label:"门锁",color:"#FEE2E2"},sensor:{label:"传感器",color:"#F1F5F9"},binary_sensor:{label:"二进制传感器",color:"#F1F5F9"},media_player:{label:"媒体",color:"#DBEAFE"},camera:{label:"摄像头",color:"#F1F5F9"},vacuum:{label:"扫地机",color:"#ECFDF5"},button:{label:"按钮",color:"#EDE9FE"},scene:{label:"场景",color:"#FEF3C7"},automation:{label:"自动化",color:"#FEE2E2"},alarm_control_panel:{label:"安防面板",color:"#FEE2E2"},humidifier:{label:"加湿器",color:"#DBEAFE"},water_heater:{label:"热水器",color:"#FEF3C7"},remote:{label:"遥控器",color:"#EDE9FE"},siren:{label:"警报器",color:"#FEE2E2"},number:{label:"数字",color:"#DBEAFE"},select:{label:"选项",color:"#EDE9FE"},text:{label:"文本",color:"#F1F5F9"},input_boolean:{label:"辅助开关",color:"#EDE9FE"},input_button:{label:"辅助按钮",color:"#EDE9FE"},input_number:{label:"辅助数值",color:"#DBEAFE"},input_select:{label:"辅助选项",color:"#EDE9FE"},input_text:{label:"辅助文本",color:"#F1F5F9"},input_datetime:{label:"日期时间",color:"#DBEAFE"},counter:{label:"计数器",color:"#DBEAFE"},timer:{label:"计时器",color:"#DBEAFE"},device_tracker:{label:"设备跟踪",color:"#ECFDF5"},event:{label:"事件",color:"#F1F5F9"},lawn_mower:{label:"割草机",color:"#ECFDF5"},valve:{label:"阀门",color:"#DBEAFE"},calendar:{label:"日历",color:"#F1F5F9"},todo:{label:"待办事项",color:"#F1F5F9"}},lt=new Set(["automation","script","scene","group","zone","person","sun","weather","conversation","update","tts","stt"]);function ct(t){const e=String(t||"").trim().toLowerCase();return["°c","℃","c","celsius","degrees celsius","degc"].includes(e)?"celsius":["°f","℉","f","fahrenheit","degrees fahrenheit","degf"].includes(e)?"fahrenheit":null}const pt=/(?:^|[._-])(?:temp|temperature)(?:$|[._-])/;function ht(t,e,a){const r=String(e||"").trim().toLowerCase();if(r)return"temperature"===r;if(function(t){return null!==ct(t)}(a))return!0;if(String(a||"").trim())return!1;const i=String(t||"").toLowerCase();return pt.test(i)}const ut=/(?:^|[\s._-])(chip|cpu|gpu|soc|pcb|board|disk|drive|ssd|nvme|battery|compressor|motor|water|watertemp|inwatertemp|outwatertemp|storage|freezing|freezer|refrigeration|fridge|hot[\s._-]?pot|pool|inlet|outlet|exhaust|coil|heatsink)(?:$|[\s._-])/i;function mt(t,e,a,r){if(!ht(t,e,a))return!1;const i=(String(t||"")+" "+String(r||"")).toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g,"_");return!ut.test(i)&&!/(芯片|处理器|硬盘|磁盘|电池|压缩机|电机|水温|进水|出水|冰箱|冷藏|冷冻|锅|线圈|散热)/.test(i)}function ft(t,e){if("number"!=typeof t&&"string"!=typeof t||""===String(t).trim())return NaN;const a=Number(t);return Number.isFinite(a)?function(t,e){return Number.isFinite(t)&&"fahrenheit"===ct(e)}(a,e)?Math.round(5*(a-32)/9*10)/10:a:NaN}function gt(t,e=1){if(!Number.isFinite(t))return"--";const a=Number(t.toFixed(e));return`${(Object.is(a,-0)||0===a?0:a).toFixed(e).replace(/\.0$/,"")}°C`}function bt(t){return"unavailable"===t||"unknown"===t}function vt(t,e={}){const a=t.split(".")[0],r=e.device_class;return"string"==typeof r&&r?`${a}.${r}`:a}function yt(t,e){if(bt(t))return!1;switch(e){case"light":case"switch":case"input_boolean":case"fan":case"humidifier":case"siren":case"remote":case"automation":case"binary_sensor":return"on"===t;case"climate":case"water_heater":return"off"!==t;case"cover":case"valve":return"open"===t||"opening"===t;case"media_player":return"playing"===t||"on"===t;case"lock":return"unlocked"===t;case"alarm_control_panel":return t.startsWith("armed_")||"triggered"===t;case"timer":return"active"===t;case"vacuum":return"cleaning"===t||"returning"===t;case"camera":return"recording"===t||"streaming"===t;case"lawn_mower":return"mowing"===t||"returning"===t;default:return!1}}const _t="hdp_config",xt="hdp_config_pending_sync",wt="hdp_config_local_override_at",$t=3e5;const kt=new Set(["__proto__","constructor","prototype"]);function At(t,e){const a=Ft(t,e);return e.cards&&"object"==typeof e.cards&&"slots"in e.cards&&(a.cards={...a.cards||{slots:{}},slots:{...e.cards.slots||{}}}),e.visual&&"object"==typeof e.visual&&!Array.isArray(e.visual)&&(a.visual={...e.visual}),e.dashboard&&"object"==typeof e.dashboard&&!Array.isArray(e.dashboard)&&(a.dashboard={...e.dashboard}),e.home&&"object"==typeof e.home&&!Array.isArray(e.home)&&(a.home={...e.home}),t.permissions&&(a.permissions=t.permissions),a}function Mt(t){const e=function(){try{if("undefined"==typeof localStorage)return null;const t=localStorage.getItem(_t);if(!t)return null;const e=JSON.parse(t);return e&&"object"==typeof e&&!Array.isArray(e)?e:null}catch{return null}}(),a=t.hdp_config||{};if(!e)return Object.keys(a).length?a:t.hdp_config;if(!Object.keys(a).length)return e;if(!function(){try{return"undefined"!=typeof localStorage&&"true"===localStorage.getItem(xt)}catch{return!1}}()){if(function(){try{if("undefined"==typeof localStorage)return!1;const t=Number(localStorage.getItem(wt)),e=Date.now()-t;return Number.isFinite(t)&&t>0&&e>=0&&e<$t}catch{return!1}}())return At(a,e);const t=e.dashboard;if(!t||"object"!=typeof t)return a;const r={...a.dashboard||{}};return"avatar_url"in t?r.avatar_url=t.avatar_url:St(e)&&delete r.avatar_url,"background_image_url"in t?r.background_image_url=t.background_image_url:St(e)&&delete r.background_image_url,{...a,dashboard:r}}return At(a,e)}function St(t){return Boolean(t.dashboard&&"object"==typeof t.dashboard&&"name"in t.dashboard)}function Ft(t,e){if(null==e)return t;if(null==t)return e;if("object"!=typeof t||"object"!=typeof e)return e;if(Array.isArray(t)||Array.isArray(e))return e;const a={...t};for(const t of Object.keys(e))kt.has(t)||(a[t]=Ft(a[t],e[t]));return a}const Ct="__unassigned",Et="未分配区域";function Nt(t){const e=Mt(t);return{hiddenAreas:Bt(t),hiddenDomains:Tt(t),hideUnavailable:e?.areas?.hide_unavailable||!1,hiddenDeviceTypes:zt(t),hiddenKeywords:Lt(t),visibleKeywords:It(t)}}function Bt(t){const e=Mt(t),a=e;return Array.isArray(e?.areas?.hidden_areas)?Dt(e?.areas?.hidden_areas):Dt(e?.areas?.hidden_areas,a?.hidden_areas,t.hidden_areas)}function Tt(t){const e=Mt(t),a=e;return Array.isArray(e?.devices?.hidden_domains)?Dt(e?.devices?.hidden_domains):Dt(e?.devices?.hidden_domains,a?.hidden_domains,t.hidden_domains)}function zt(t){const e=Mt(t),a=e;return Array.isArray(e?.devices?.hidden_device_types)?Dt(e?.devices?.hidden_device_types):Dt(e?.devices?.hidden_device_types,a?.hidden_device_types,t.hidden_device_types)}function Lt(t){const e=Mt(t),a=e;return Array.isArray(e?.devices?.hidden_keywords)?Ot(e.devices.hidden_keywords):Ot(e?.devices?.hidden_keywords,a?.hidden_keywords,a?.hidden_device_keywords)}function It(t){const e=Mt(t),a=e;return Array.isArray(e?.devices?.visible_keywords)?Ot(e.devices.visible_keywords):Ot(e?.devices?.visible_keywords,a?.visible_keywords,a?.visible_device_keywords)}function Pt(t){const e=Mt(t),a=e;return Dt(e?.areas?.area_order,a?.area_order)}function Dt(...t){const e=new Set;for(const a of t)if(Array.isArray(a))for(const t of a)"string"==typeof t&&t&&e.add(t);return Array.from(e)}function Ot(...t){const e=new Set;for(const a of t)if(Array.isArray(a))for(const t of a){if("string"!=typeof t)continue;const a=t.trim().toLowerCase();a&&e.add(a)}return Array.from(e)}function jt(t,e=[]){return!lt.has(t)&&!e.includes(t)}function Rt(t,e){const a=t.entities?.[e];if(a?.area_id)return a.area_id;if(a?.device_id){const e=t.devices?.[a.device_id];if(e?.area_id)return e.area_id}const r=t.states[e]?.attributes?.area_id;return r||null}function Ut(t,e){return e===Ct?{area_id:Ct,name:Et,picture:null}:t.areas[e]||null}function Ht(t,e,a){const r=t.split(".")[0],i=e.attributes.friendly_name||t.replace(`${r}.`,"").replace(/_/g," "),n=e.attributes.unit_of_measurement||null,s=e.attributes.icon||null,o=e.attributes.device_class||null;return{entity_id:t,name:i,domain:r,icon:s,state:e.state,unit:n,device_class:o,area_name:a.name}}function Wt(t,e){const a=[];for(const[r,i]of Object.entries(t.states)){if(!jt(r.split(".")[0],e.hiddenDomains))continue;if(qt(t,r))continue;if(e.hideUnavailable&&bt(i.state))continue;if(e.hiddenDeviceTypes.includes(vt(r,i.attributes)))continue;const n=Rt(t,r)||Ct;if(e.hiddenAreas.includes(n))continue;const s=Ut(t,n);if(!s)continue;if(!Vt(t,r,s,e))continue;const o=Ht(r,i,s);a.push({...o,area_id:n,semantic_type:Yt(o,i),active:yt(o.state,o.domain)})}return a}function Vt(t,e,a,r){const i=r.visibleKeywords||[],n=r.hiddenKeywords||[];if(!i.length&&!n.length)return!0;const s=function(t,e,a){const r=t.states[e],i=t.entities?.[e],n=i?.device_id?t.devices?.[i.device_id]:void 0,s=[e,r?.attributes?.friendly_name,i?.name_by_user,i?.name,i?.original_name,n?.name_by_user,n?.name,a.name,vt(e,r?.attributes||{})];return s.filter(t=>"string"==typeof t&&t.length>0).join(" ").toLowerCase()}(t,e,a);return!(i.length&&!i.some(t=>s.includes(t)))&&!n.some(t=>s.includes(t))}function qt(t,e){const a=t.entities?.[e];return Boolean(a?.disabled_by||a?.hidden_by)}function Xt(t,e,a,r=[]){const i=[];for(const[r,n]of Object.entries(t.areas)){if(a.includes(r))continue;const s=e.get(r)||[];if(0===s.length)continue;const o=s.filter(t=>yt(t.state,t.domain)).length;let d=null,l=null;const c={};for(const e of s)if(c[e.domain]=(c[e.domain]||0)+1,"sensor"===e.domain){if(!d&&Jt(t,e)){const t=ft(e.state,e.unit);isNaN(t)||(d=gt(t))}if(!l){const a="humidity"===(t.states[e.entity_id]?.attributes||{}).device_class||"humidity"===e.device_class||"%"===e.unit&&(e.entity_id.includes("humidity")||e.entity_id.includes("humid")),r=parseFloat(e.state);a&&!isNaN(r)&&(l=`${e.state}%`)}}i.push({area_id:r,area_name:n.name,icon:Gt(n.name),entity_count:s.length,active_count:o,temp:d,humidity:l,domain_counts:c})}for(const[r,n]of e.entries()){if(t.areas[r]||a.includes(r))continue;const e=n.filter(t=>yt(t.state,t.domain)).length,s={};for(const t of n)s[t.domain]=(s[t.domain]||0)+1;i.push({area_id:r,area_name:r===Ct?Et:r,icon:"mdi:home-outline",entity_count:n.length,active_count:e,temp:null,humidity:null,domain_counts:s})}return function(t,e){if(!e.length)return t;const a=new Map(e.map((t,e)=>[t,e]));return t.map((t,e)=>({summary:t,index:e})).sort((t,e)=>{const r=a.get(t.summary.area_id),i=a.get(e.summary.area_id);return void 0!==r||void 0!==i?(r??Number.MAX_SAFE_INTEGER)-(i??Number.MAX_SAFE_INTEGER):t.index-e.index}).map(t=>t.summary)}(i,r)}function Jt(t,e){const a=t.states[e.entity_id]?.attributes||{};return mt(e.entity_id,a.device_class,e.unit,a.friendly_name||e.name)}function Gt(t){const e=t.toLowerCase();return/客厅|起居室|lounge|living/.test(e)?"mdi:sofa":/餐厅|饭厅|dining/.test(e)?"mdi:silverware-fork-knife":/厨房|kitchen/.test(e)?"mdi:chef-hat":/主卧|master/.test(e)?"mdi:bed-king":/卧室|bedroom|bed/.test(e)?"mdi:bed":/儿童|child|kid/.test(e)?"mdi:teddy-bear":/客卧|guest/.test(e)?"mdi:bed-empty":/书房|study|office/.test(e)?"mdi:desk":/浴室|卫生间|bath|toilet|wc/.test(e)?"mdi:shower":/玄关|门厅|entry|foyer|hall/.test(e)?"mdi:door":/车库|garage/.test(e)?"mdi:car":/阳台|balcony|terrace/.test(e)?"mdi:flower":/花园|garden|yard/.test(e)?"mdi:tree":/储物|储藏|storage/.test(e)?"mdi:package-variant":/洗衣|laundry/.test(e)?"mdi:washing-machine":/影院|影音|media|theater|theatre/.test(e)?"mdi:movie":/游戏|game|play/.test(e)?"mdi:gamepad-variant":/楼梯|stair/.test(e)?"mdi:stairs":/走廊|corridor|hallway/.test(e)?"mdi:foot-print":/阁楼|attic/.test(e)?"mdi:home-roof":/地下|basement/.test(e)?"mdi:elevator-passenger":"mdi:home-outline"}function Kt(t,e){const a=new Set;for(const r of e){const e=t.entities?.[r.entity_id]?.device_id;e&&a.add(e)}return a.size}function Yt(t,e){const a=e?.attributes?.device_class;switch(t.domain){case"light":return"lighting";case"climate":case"fan":return"climate";case"cover":return"opening";case"lock":case"alarm_control_panel":return"security";case"media_player":case"camera":return"media";case"vacuum":return"cleaning";case"button":case"switch":case"input_boolean":return"control";case"binary_sensor":return["door","window","garage_door","opening"].includes(a||"")?"opening":["motion","occupancy","presence"].includes(a||"")?"presence":["smoke","gas","moisture","safety"].includes(a||"")?"security":"sensor";case"sensor":return["temperature","humidity","illuminance","aqi","pm25","carbon_dioxide"].includes(a||"")?"environment":["power","energy","current","voltage"].includes(a||"")||"W"===t.unit||"kW"===t.unit?"power":"sensor";default:return"other"}}function Qt(t){switch(t){case"home":return"在家";case"not_home":return"不在家";default:return t}}function Zt(t,e){let a=0,r=0,i=0,n=0;const s=e?Wt(t,Nt(e)).filter(t=>"sensor"===t.domain):Object.entries(t.states).filter(([t])=>t.startsWith("sensor.")).map(([t,e])=>({entity_id:t,state:e.state,attributes:e.attributes}));for(const e of s){const s=e.entity_id,o="attributes"in e?e.attributes:t.states[s]?.attributes||{},d="state"in e?e.state:t.states[s]?.state,l=o.unit_of_measurement,c=o.device_class;if(null==d||""===String(d).trim())continue;const p=Number(d);if(!Number.isFinite(p))continue;const h=s.toLowerCase();if(mt(s,c,l,o.friendly_name)){if(h.includes("outdoor")||h.includes("weather")||h.includes("external"))continue;const t=ft(p,l);if(isNaN(t))continue;a+=t,r++}else if("%"===l&&("humidity"===o.device_class||s.includes("humidity"))){if(s.includes("outdoor")||s.includes("weather"))continue;i+=p,n++}}return 0===r&&0===n?{avg_temp:"--",avg_humidity:"--",temp_sensors:0,humidity_sensors:0,has_data:!1}:{avg_temp:r>0?`${(a/r).toFixed(1)}°C`:"--",avg_humidity:n>0?`${Math.round(i/n)}%`:"--",temp_sensors:r,humidity_sensors:n,has_data:!0}}function te(t,e){const a=t.entities?.[e];return!a?.disabled_by&&!a?.hidden_by}function ee(t){return Object.keys(t.states).filter(e=>e.startsWith("automation.")&&te(t,e)).length}function ae(t,e){const a=e||function(t){for(const e of Object.keys(t.states))if(e.startsWith("weather.")&&te(t,e))return e;return null}(t);if(!a)return{temp:"--",condition:"",condition_display:"--",icon_svg:"",has_data:!1};const r=t.states[a];if(!r||!te(t,a))return{temp:"--",condition:"",condition_display:"--",icon_svg:"",has_data:!1};const i=null!=r.attributes.temperature?gt(ft(r.attributes.temperature,r.attributes.temperature_unit||r.attributes.unit_of_measurement||r.attributes.unit)):"--",n=r.state;return{entity_id:a,temp:i,condition:n,condition_display:re(n),icon_svg:se(n),has_data:!0}}function re(t){return{"clear-night":"晴夜",cloudy:"多云",fog:"雾",hail:"冰雹",lightning:"雷电","lightning-rainy":"雷阵雨",partlycloudy:"局部多云",pouring:"大雨",rainy:"雨",snowy:"雪","snowy-rainy":"雨夹雪",sunny:"晴",windy:"大风","windy-variant":"大风",exceptional:"异常"}[t]||t}function ie(t){return bt(t)?{state:t,display:"不可用",badge:"离线",badge_class:"info",has_alarm:!0}:"armed_away"===t||"armed_home"===t||"armed_night"===t||"armed_vacation"===t||"armed_custom_bypass"===t?{state:t,display:"已布防",badge:"安全",badge_class:"ok",has_alarm:!0}:"triggered"===t?{state:t,display:"报警中",badge:"警报",badge_class:"danger",has_alarm:!0}:"arming"===t||"pending"===t?{state:t,display:"布防中",badge:"等待",badge_class:"warn",has_alarm:!0}:{state:t,display:"已撤防",badge:"未布防",badge_class:"info",has_alarm:!0}}function ne(t){const e="currentColor";return{light:`<svg viewBox="0 0 24 24" fill="${e}"><path d="M12 2C8.13 2 5 5.13 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.87-3.13-7-7-7z"/></svg>`,switch:`<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2"><rect x="1" y="5" width="22" height="14" rx="7"/><circle cx="16" cy="12" r="3" fill="${e}" opacity="0.4"/></svg>`,fan:`<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>`,cover:`<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="12" x2="21" y2="12"/><path d="M3 7h18M3 17h18" opacity="0.4"/></svg>`,lock:`<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,climate:`<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2"><path d="M15 13V5a3 3 0 0 0-6 0v8a5 5 0 1 0 6 0z"/></svg>`,media:`<svg viewBox="0 0 24 24" fill="${e}"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>`,vacuum:`<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="${e}"/></svg>`,camera:`<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2"><path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>`,window:`<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="12" y1="3" x2="12" y2="21"/><line x1="3" y1="12" x2="21" y2="12"/></svg>`,door:`<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2"><path d="M5 2h14a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z"/><circle cx="15" cy="12" r="1" fill="${e}"/></svg>`,motion:`<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2"><circle cx="12" cy="5" r="2"/><path d="M9 22l3-9 3 9M12 13V8"/><path d="M7 12l5-4 5 4"/></svg>`,smoke:`<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2"><path d="M12 2C8 2 5 5 5 9c0 3 2 5 4 6v3h6v-3c2-1 4-3 4-6 0-4-3-7-7-7z"/><path d="M9 22h6" opacity="0.5"/></svg>`,moisture:`<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2"><path d="M12 2C8 8 4 12 4 16a8 8 0 0 0 16 0c0-4-4-8-8-14z"/></svg>`}[t]||`<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2"><circle cx="12" cy="12" r="9"/></svg>`}function se(t){const e="currentColor";switch(t){case"sunny":case"clear-night":return`<svg viewBox="0 0 24 24" fill="${e}"><circle cx="12" cy="12" r="5"/><g stroke="${e}" stroke-width="2"><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/></g></svg>`;case"cloudy":case"partlycloudy":return`<svg viewBox="0 0 24 24" fill="${e}"><path d="M19 15h1c1.1 0 2-.9 2-2s-.9-2-2-2h-.5C19 8.8 16.8 7 14 7c-2 0-3.7 1-4.7 2.5C8.5 9.2 7.8 9 7 9 4.8 9 3 10.8 3 13s1.8 4 4 4h12c1.1 0 2-.9 2-2s-.9-2-2-2z" opacity="0.7"/></svg>`;case"rainy":case"pouring":case"lightning-rainy":return`<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2"><path d="M16 13V7a4 4 0 0 0-8 0v6"/><path d="M8 17l-2 4M12 17l-2 4M16 17l-2 4"/></svg>`;case"snowy":case"snowy-rainy":return`<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2"><path d="M16 13V7a4 4 0 0 0-8 0v6"/><circle cx="8" cy="19" r="1" fill="${e}"/><circle cx="12" cy="21" r="1" fill="${e}"/><circle cx="16" cy="19" r="1" fill="${e}"/></svg>`;default:return`<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M8 12h8"/></svg>`}}const oe={...Object.fromEntries(Object.entries(dt).map(([t,e])=>[t,e.label])),binary_sensor:"二进制传感器",number:"数字",update:"系统更新",notify:"通知",weather:"天气",person:"人员",sun:"太阳",zone:"地理围栏",script:"脚本",tts:"语音合成",stt:"语音识别",conversation:"对话助手",assist_satellite:"语音卫星",todo:"待办清单",group:"分组",schedule:"日程计划",tag:"标签",date:"日期",time:"时间",datetime:"日期时间",image:"图像",backup:"备份",ai_task:"AI 任务","binary_sensor.window":"窗户","binary_sensor.door":"门","binary_sensor.motion":"人体感应","binary_sensor.smoke":"烟雾","binary_sensor.moisture":"漏水"},de={on:"开启",off:"关闭",unavailable:"不可用",unknown:"未知",open:"已打开",opening:"打开中",closed:"已关闭",closing:"关闭中",stopped:"已停止",locked:"已上锁",unlocked:"未上锁",locking:"上锁中",unlocking:"解锁中",jammed:"卡住",home:"在家",not_home:"不在家",heat:"制热",cool:"制冷",heat_cool:"冷暖自动",auto:"自动",dry:"除湿",fan_only:"送风",playing:"播放中",paused:"已暂停",idle:"空闲",buffering:"缓冲中",standby:"待机",cleaning:"清扫中",docked:"已回充",returning:"回充中",error:"故障",armed_home:"在家布防",armed_away:"离家布防",armed_night:"夜间布防",armed_vacation:"度假布防",armed_custom_bypass:"自定义布防",disarmed:"已撤防",arming:"布防中",pending:"等待中",triggered:"报警中",recording:"录制中",streaming:"推流中",above_horizon:"昼间",below_horizon:"夜间",active:"运行中",inactive:"未运行",ok:"正常",problem:"异常",normal:"正常",Normal:"正常",clear:"正常",detected:"检测到",wet:"潮湿",connected:"已连接",disconnected:"已断开",pressed:"已触发",sunny:"晴","clear-night":"晴夜",cloudy:"多云",partlycloudy:"局部多云",rainy:"雨",pouring:"大雨","lightning-rainy":"雷阵雨",lightning:"雷电",snowy:"雪","snowy-rainy":"雨夹雪",fog:"雾",hail:"冰雹",windy:"大风","windy-variant":"大风",exceptional:"异常"};function le(t,e="其他设备"){return oe[t]||dt[t]?.label||e}function ce(t,e,a){const r=e/100,i=a/100,n=(1-Math.abs(2*i-1))*r,s=n*(1-Math.abs(t/60%2-1)),o=i-n/2;let d=0,l=0,c=0;t<60?(d=n,l=s,c=0):t<120?(d=s,l=n,c=0):t<180?(d=0,l=n,c=s):t<240?(d=0,l=s,c=n):t<300?(d=s,l=0,c=n):(d=n,l=0,c=s);const p=t=>Math.round(255*(t+o)).toString(16).padStart(2,"0");return`#${p(d)}${p(l)}${p(c)}`}function pe(t,e,a,r){const i=e/100,n=a/100,s=(1-Math.abs(2*n-1))*i,o=s*(1-Math.abs(t/60%2-1)),d=n-s/2;let l=0,c=0,p=0;t<60?(l=s,c=o,p=0):t<120?(l=o,c=s,p=0):t<180?(l=0,c=s,p=o):t<240?(l=0,c=o,p=s):t<300?(l=o,c=0,p=s):(l=s,c=0,p=o);const h=t=>Math.round(255*(t+d));return`rgba(${h(l)}, ${h(c)}, ${h(p)}, ${r})`}function he(t,e){const{h:a,s:r,l:i}=function(t){let e=t.replace("#","");3===e.length&&(e=e[0]+e[0]+e[1]+e[1]+e[2]+e[2]);const a=parseInt(e.substring(0,2),16)/255,r=parseInt(e.substring(2,4),16)/255,i=parseInt(e.substring(4,6),16)/255,n=Math.max(a,r,i),s=Math.min(a,r,i),o=n-s,d=(n+s)/2;let l=0,c=0;if(0!==o){switch(c=o/(1-Math.abs(2*d-1)),n){case a:l=(r-i)/o%6;break;case r:l=(i-a)/o+2;break;case i:l=(a-r)/o+4}l*=60,l<0&&(l+=360)}return{h:Math.round(l),s:Math.round(100*c),l:Math.round(100*d)}}(t),n=Math.max(r,40),s=Math.max(30,Math.min(i,70)),o=ce(a,n,s),d=ce((a+150)%360,n,s);if("light"===e){const e=ce(a,Math.min(.15*n,12),96),r=ce(a,Math.min(.08*n,8),99),i=ce(a,Math.min(.3*n,20),15),l=ce(a,Math.min(.2*n,15),45),c=ce(a,Math.min(.15*n,12),62),p=pe(a,n,s,.06),h=ce(142,Math.max(.7*n,50),45),u=ce(38,Math.max(.8*n,60),50),m=ce(0,Math.max(.8*n,60),50),f=ce(210,Math.max(.7*n,55),50),g=pe(a,n,s,.1),b=`linear-gradient(135deg, ${o} 0%, ${ce((a+30)%360,n,s)} 100%)`,v=pe(a,n,s,.04),y=pe(a,n,s,.08);return{primary:o,accent:d,page_bg:e,card_bg:r,text_primary:i,text_secondary:l,text_muted:c,border:p,success:h,success_light:pe(142,70,45,.12),warning:u,warning_light:pe(38,80,50,.12),danger:m,danger_light:pe(0,70,50,.12),info:f,info_light:pe(210,70,50,.12),primary_light:g,gradient_primary:b,shadow_card:`0 1px 3px ${v}, 0 4px 12px ${v}`,shadow_elevated:`0 4px 24px ${y}`,mode:"light",seed:t}}{const e=ce(a,Math.min(.2*n,15),7),r=ce(a,Math.min(.15*n,12),12),i=ce(a,Math.min(.15*n,10),95),l=ce(a,Math.min(.12*n,10),65),c=ce(a,Math.min(.1*n,8),48),p=pe(a,Math.min(.35*n,28),76,.12),h=ce(142,Math.max(.7*n,50),55),u=ce(38,Math.max(.8*n,60),58),m=ce(0,Math.max(.8*n,60),58),f=ce(210,Math.max(.7*n,55),58),g=pe(a,n,s,.16),b=`linear-gradient(135deg, ${o} 0%, ${ce((a+30)%360,n,s)} 100%)`,v="rgba(0, 0, 0, 0.34)",y="rgba(0, 0, 0, 0.44)";return{primary:o,accent:d,page_bg:e,card_bg:r,text_primary:i,text_secondary:l,text_muted:c,border:p,success:h,success_light:pe(142,70,55,.15),warning:u,warning_light:pe(38,80,58,.15),danger:m,danger_light:pe(0,70,58,.15),info:f,info_light:pe(210,70,58,.15),primary_light:g,gradient_primary:b,shadow_card:`0 1px 3px ${v}, 0 4px 12px ${v}`,shadow_elevated:`0 4px 24px ${y}`,mode:"dark",seed:t}}}const ue=[{id:"coral",name:"晨曦",name_en:"Coral",seed:"#FF6B6B",hue_shift:20,lightness_mode:"light",radius:16,shadow_style:"soft",card_skin:"glass",icon:"🌅"},{id:"abyss",name:"深海",name_en:"Abyss",seed:"#1A73E8",hue_shift:0,lightness_mode:"dark",radius:12,shadow_style:"deep",card_skin:"aurora",icon:"🌊"},{id:"forest",name:"森境",name_en:"Forest",seed:"#2D7A4F",hue_shift:10,lightness_mode:"medium",radius:14,shadow_style:"natural",card_skin:"classic",icon:"🌿"},{id:"amber",name:"暮金",name_en:"Amber",seed:"#C2702E",hue_shift:-15,lightness_mode:"medium",radius:18,shadow_style:"warm",card_skin:"gradient",icon:"🌇"},{id:"mono",name:"极简",name_en:"Mono",seed:"#6366F1",hue_shift:0,lightness_mode:"light",radius:8,shadow_style:"none",card_skin:"classic",icon:"⚪"},{id:"neon",name:"霓虹",name_en:"Neon",seed:"#8B5CF6",hue_shift:40,lightness_mode:"dark",radius:20,shadow_style:"glow",card_skin:"neon",icon:"💜"}],me=[{id:"indigo",name:"极夜靛蓝",primary:"#6366F1",theme:"dark",cardStyle:"glass",radius:20,density:"standard"},{id:"emerald",name:"森林翡翠",primary:"#10B981",theme:"dark",cardStyle:"aurora",radius:20,density:"standard"},{id:"sky",name:"海雾天蓝",primary:"#0EA5E9",theme:"light",cardStyle:"soft-data",radius:18,density:"standard"},{id:"warm",name:"晨曦暖橙",primary:"#F59E0B",theme:"light",cardStyle:"soft",radius:22,density:"spacious"},{id:"rose",name:"玫瑰晚霞",primary:"#F43F5E",theme:"dark",cardStyle:"gradient",radius:22,density:"standard"},{id:"cyber",name:"霓虹极客",primary:"#22D3EE",theme:"dark",cardStyle:"neon",radius:14,density:"compact"}],fe=[{id:"glass",label:"毛玻璃"},{id:"classic",label:"经典"},{id:"aurora",label:"极光"},{id:"gradient",label:"渐变"},{id:"soft",label:"柔和"},{id:"neon",label:"霓虹"},{id:"soft-data",label:"数据"}];function ge(t,e,a){const r=e/100,i=a/100,n=(1-Math.abs(2*i-1))*r,s=n*(1-Math.abs(t/60%2-1)),o=i-n/2;let d=0,l=0,c=0;[d,l,c]=t<60?[n,s,0]:t<120?[s,n,0]:t<180?[0,n,s]:t<240?[0,s,n]:t<300?[s,0,n]:[n,0,s];const p=t=>Math.round(255*(t+o)).toString(16).padStart(2,"0");return`#${p(d)}${p(l)}${p(c)}`}function be(t){const e=String(t?.hdp_config?.visual?.card_style||t?.visual?.card_style||"glass");return new Set(["classic","glass","gradient","aurora","soft","neon","soft-data"]).has(e)?e:"glass"}function ve(t){const e=String(t?.hdp_config?.visual?.layout_density||t?.visual?.layout_density||"standard");return"compact"===e||"spacious"===e?e:"standard"}const ye=n`
  :host {
    box-sizing: border-box;
    font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', Inter, sans-serif;
    -webkit-font-smoothing: antialiased;
    color: var(--hdp-text, #F8FAFC);
    --hdp-ease: cubic-bezier(0.22, 1, 0.36, 1);
  }

  *, *::before, *::after {
    box-sizing: border-box;
  }

  .card {
    position: relative;
    border-radius: var(--hdp-radius, 20px);
    background: var(--hdp-surface-card);
    border: 1px solid var(--hdp-border);
    box-shadow: var(--hdp-shadow-card);
    backdrop-filter: blur(22px) saturate(160%);
    -webkit-backdrop-filter: blur(22px) saturate(160%);
    transition: transform 0.28s var(--hdp-ease), box-shadow 0.28s var(--hdp-ease), border-color 0.22s ease;
  }

  .card:hover {
    border-color: var(--hdp-border-strong);
  }

  .tabular {
    font-variant-numeric: tabular-nums;
  }

  .section-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 14px;
  }

  .section-title {
    margin: 0;
    font-size: 13px;
    font-weight: 650;
    letter-spacing: 0.01em;
    color: var(--hdp-text-secondary);
    display: inline-flex;
    align-items: center;
    gap: 7px;
  }

  .icon-svg {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 18px;
    height: 18px;
    flex-shrink: 0;
  }

  .icon-svg svg {
    width: 100%;
    height: 100%;
    display: block;
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      transition-duration: 0.01ms !important;
      animation-duration: 0.01ms !important;
    }
  }
`;function _e(t){if("string"!=typeof t)return null;const e=t.trim();return e&&(e.startsWith("https://")||e.startsWith("http://")||e.startsWith("/")||e.startsWith("data:image/"))?e:null}function xe(t){const e=(t||"家").trim();if(!e)return"家";if(/^[\u4e00-\u9fa5]/.test(e))return e.slice(0,2);const a=e.split(/\s+/).filter(Boolean);return a.length>=2?(a[0][0]+a[1][0]).toUpperCase():e.slice(0,2).toUpperCase()}function we(t,e){e&&t.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0}))}function $e(t,e){const a=t;if(!a?.callService||!e)return;const r=e.split(".")[0];if("button"!==r&&"input_button"!==r)if("scene"!==r&&"script"!==r){if("lock"===r){const t="locked"===a.states[e]?.state;return void a.callService("lock",t?"unlock":"lock",{entity_id:e})}if("cover"===r){const t=a.states[e]?.state,r="open"===t||"opening"===t?"close_cover":"open_cover";return void a.callService("cover",r,{entity_id:e})}a.callService(r,"toggle",{entity_id:e})}else a.callService(r,"turn_on",{entity_id:e});else a.callService(r,"press",{entity_id:e})}function ke(t){if(!t||"string"!=typeof t)return{isHtmlProCard:!1,html:"",cardType:null};const e=t.match(/^\s*type\s*:\s*['"]?([^\r\n'"]+)['"]?/m),a=e?e[1].trim():null;if(!("custom:html-pro-card"===a||"custom:hdp-ai-card"===a))return{isHtmlProCard:!1,html:"",cardType:a};const r=t.split(/\r?\n/),i=r.findIndex(t=>/^\s*content\s*:\s*(\|[-+]?|>[-+]?)/.test(t));if(i<0)return{isHtmlProCard:!0,html:"",cardType:a};const n=r[i].match(/^(\s*)/)?.[1].length??0;let s=null;const o=[];for(let t=i+1;t<r.length;t++){const e=r[t];if(""===e.trim()){o.push("");continue}const a=e.match(/^(\s*)/)?.[1].length??0;if(null===s){if(a<=n)break;s=a}else if(a<s)break;o.push(e.slice(s))}return{isHtmlProCard:!0,html:o.join("\n").trim(),cardType:a}}function Ae(t){return t?t.replace(/<script\b[\s\S]*?<\/script>/gi,"").replace(/<script\b[^>]*\/?>/gi,"").replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi,""):""}function Me(t){if(!t)return!1;const e=Array.from(t.matchAll(/width\s*:\s*(\d+)px/gi)).map(t=>Number(t[1])).filter(t=>Number.isFinite(t));return!!e.some(t=>t>=300)||(!!/grid-template-columns\s*:\s*repeat\(\s*[3-9]/i.test(t)||!!/viewBox\s*=\s*["']0\s+0\s+([3-9]\d\d|\d{4,})/i.test(t))}function Se(t){switch(t){case"light":case"binary_sensor.motion":return"#FBBF24";case"switch":case"input_boolean":return"#60A5FA";case"climate":return"#38BDF8";case"cover":return"#A78BFA";case"fan":return"#34D399";case"media_player":return"#F472B6";case"lock":case"binary_sensor.smoke":case"binary_sensor.moisture":return"#FB7185";case"vacuum":return"#2DD4BF";case"camera":return"#818CF8";default:return"#94A3B8"}}class Fe extends st{constructor(){super(...arguments),this.areas=[],this.activeView="home",this.activeAreaId="",this.themeMode="auto",this.fullscreen=!1,this._avatarFailed=!1,this._lastAvatarUrl=null}_emitView(t){this.dispatchEvent(new CustomEvent("hdp-nav",{detail:{view:t},bubbles:!0,composed:!0}))}_emitArea(t){this.dispatchEvent(new CustomEvent("hdp-open-area",{detail:{areaId:t},bubbles:!0,composed:!0}))}_emitTheme(t){this.dispatchEvent(new CustomEvent("hdp-theme-mode",{detail:{mode:t},bubbles:!0,composed:!0}))}_emitFullscreen(){this.dispatchEvent(new CustomEvent("hdp-toggle-fullscreen",{bubbles:!0,composed:!0}))}render(){const t=this.config?.hdp_config?.dashboard?.name||this.config?.title||"我的家",e=_e(this.config?.hdp_config?.dashboard?.avatar_url);return e!==this._lastAvatarUrl&&(this._lastAvatarUrl=e,this._avatarFailed=!1),U`
      <aside class="aside" aria-label="主导航">
        <div
          class="brand"
          title="${this.fullscreen?"双击或点击按钮退出全屏":"双击此处或点击按钮切换全屏"}"
          @dblclick=${this._emitFullscreen}
        >
          <div class="avatar">
            ${e&&!this._avatarFailed?U`<img src="${e}" alt="${t}" @error=${()=>{this._avatarFailed=!0}} />`:U`<span>${xe(t)}</span>`}
          </div>
          <div class="brand-meta">
            <span class="brand-name">${t}</span>
            <span class="brand-sub">${this.fullscreen?"全屏模式 · 双击退出":"智能家居 · 双击全屏"}</span>
          </div>
          <button
            type="button"
            class="fs-btn"
            data-active="${this.fullscreen?"true":"false"}"
            aria-label="${this.fullscreen?"退出全屏":"切换全屏"}"
            title="${this.fullscreen?"退出全屏 (Esc)":"切换全屏仪表盘"}"
            @click=${t=>{t.stopPropagation(),this._emitFullscreen()}}
          >
            <span class="icon-svg" style="width:15px;height:15px;">
              ${this.fullscreen?U`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg>`:U`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>`}
            </span>
          </button>
        </div>

        <nav class="nav-group">
          <button type="button" class="nav-item" data-active="${"home"===this.activeView?"true":"false"}" @click=${()=>this._emitView("home")}>
            <span class="nav-left">
              <span class="icon-svg" style="width:17px;height:17px;">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>
              </span>
              <span>首页</span>
            </span>
          </button>
          <button type="button" class="nav-item" data-active="${"devices"===this.activeView?"true":"false"}" @click=${()=>this._emitView("devices")}>
            <span class="nav-left">
              <span class="icon-svg" style="width:17px;height:17px;">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
              </span>
              <span>设备</span>
            </span>
          </button>
          <button
            type="button"
            class="nav-item"
            @click=${()=>this.dispatchEvent(new CustomEvent("hdp-open-studio",{bubbles:!0,composed:!0}))}
          >
            <span class="nav-left">
              <span class="icon-svg" style="width:17px;height:17px;color:var(--hdp-primary);">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/></svg>
              </span>
              <span>AI 卡片工坊</span>
            </span>
          </button>
          <button
            type="button"
            class="nav-item"
            @click=${()=>this.dispatchEvent(new CustomEvent("hdp-open-settings",{bubbles:!0,composed:!0}))}
          >
            <span class="nav-left">
              <span class="icon-svg" style="width:17px;height:17px;">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
              </span>
              <span>设置</span>
            </span>
          </button>
        </nav>

        <div class="nav-label">区域 (${this.areas.length})</div>
        <div class="areas-scroll">
          ${this.areas.map(t=>U`
            <button
              type="button"
              class="nav-item"
              data-active="${this.activeAreaId===t.area_id?"true":"false"}"
              @click=${()=>this._emitArea(t.area_id)}
            >
              <span class="area-text">
                <span class="area-name">${t.area_name}</span>
                <span class="area-sub tabular">${t.entity_count} 实体</span>
              </span>
              <span class="area-right">
                ${t.active_count>0?U`<span class="badge tabular">${t.active_count} 开</span>`:null}
                ${t.temp?U`<span class="temp tabular">${t.temp}</span>`:null}
              </span>
            </button>
          `)}
        </div>

        <div class="footer">
          <div class="theme-seg" role="group" aria-label="外观模式">
            <button type="button" class="theme-btn" data-active="${"light"===this.themeMode?"true":"false"}" @click=${()=>this._emitTheme("light")}>浅色</button>
            <button type="button" class="theme-btn" data-active="${"dark"===this.themeMode?"true":"false"}" @click=${()=>this._emitTheme("dark")}>深色</button>
            <button type="button" class="theme-btn" data-active="${"auto"===this.themeMode?"true":"false"}" @click=${()=>this._emitTheme("auto")}>自动</button>
          </div>
        </div>
      </aside>

      <nav class="mobile-bar" aria-label="底部导航">
        <button type="button" class="m-btn" data-active="${"home"===this.activeView?"true":"false"}" @click=${()=>this._emitView("home")}>首页</button>
        <button type="button" class="m-btn" data-active="${"devices"===this.activeView?"true":"false"}" @click=${()=>this._emitView("devices")}>设备</button>
        <button type="button" class="m-btn" @click=${()=>this.dispatchEvent(new CustomEvent("hdp-open-studio",{bubbles:!0,composed:!0}))}>AI</button>
        <button type="button" class="m-btn" @click=${()=>this.dispatchEvent(new CustomEvent("hdp-open-settings",{bubbles:!0,composed:!0}))}>设置</button>
      </nav>
    `}}Fe.properties={config:{attribute:!1},areas:{attribute:!1},activeView:{type:String},activeAreaId:{type:String},themeMode:{type:String},fullscreen:{type:Boolean},_avatarFailed:{state:!0}},Fe.styles=[ye,n`
      :host {
        display: block;
        width: 248px;
        flex-shrink: 0;
        align-self: stretch;
      }

      .aside {
        position: sticky;
        top: 0;
        height: calc(100vh - 56px);
        max-height: none;
        border-radius: 0;
        background: var(--hdp-surface-sidebar);
        border: none;
        border-right: 1px solid var(--hdp-border);
        box-shadow: 4px 0 24px rgba(0, 0, 0, 0.14);
        backdrop-filter: blur(26px) saturate(160%);
        -webkit-backdrop-filter: blur(26px) saturate(160%);
        padding: 16px 12px;
        display: flex;
        flex-direction: column;
        gap: 12px;
        overflow: hidden;
      }

      :host([fullscreen]) .aside {
        height: 100vh;
      }

      .brand {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 6px 8px 12px;
        border-bottom: 1px solid var(--hdp-border);
        cursor: pointer;
        user-select: none;
      }

      .fs-btn {
        appearance: none;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
        color: var(--hdp-text-secondary);
        width: 28px;
        height: 28px;
        border-radius: 9px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        flex-shrink: 0;
        margin-left: auto;
        transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease;
      }

      .fs-btn:hover {
        background: var(--hdp-surface-tile-hover);
        color: var(--hdp-text);
        border-color: var(--hdp-border-strong);
      }

      .fs-btn[data-active="true"] {
        background: color-mix(in srgb, var(--hdp-primary) 22%, transparent);
        border-color: var(--hdp-primary);
        color: var(--hdp-primary);
      }

      .avatar {
        width: 38px;
        height: 38px;
        border-radius: 12px;
        overflow: hidden;
        flex-shrink: 0;
        background: linear-gradient(135deg, var(--hdp-primary), var(--hdp-accent, var(--hdp-violet)));
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: #FFFFFF;
        font-size: 12.5px;
        font-weight: 700;
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.18);
      }

      .avatar img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }

      .brand-meta {
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }

      .brand-name {
        font-size: 14.5px;
        font-weight: 700;
        color: var(--hdp-text);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .brand-sub {
        font-size: 11px;
        color: var(--hdp-text-muted);
      }

      .nav-group {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .nav-label {
        padding: 4px 10px 2px;
        font-size: 10.5px;
        font-weight: 650;
        letter-spacing: 0.06em;
        color: var(--hdp-text-muted);
      }

      .areas-scroll {
        flex: 1 1 auto;
        min-height: 0;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 3px;
        padding-right: 2px;
        padding-bottom: 16px;
        -webkit-mask-image: linear-gradient(to bottom, #000 0%, #000 90%, transparent 100%);
        mask-image: linear-gradient(to bottom, #000 0%, #000 90%, transparent 100%);
      }

      .areas-scroll::-webkit-scrollbar {
        width: 4px;
      }
      .areas-scroll::-webkit-scrollbar-thumb {
        border-radius: 999px;
        background: var(--hdp-border-strong);
      }

      .nav-item {
        appearance: none;
        width: 100%;
        border: 1px solid transparent;
        background: transparent;
        color: var(--hdp-text-secondary);
        font: inherit;
        font-size: 13px;
        font-weight: 560;
        border-radius: 12px;
        padding: 9px 11px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        cursor: pointer;
        text-align: left;
        transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease;
      }

      .nav-item:hover {
        background: var(--hdp-surface-tile-hover);
        color: var(--hdp-text);
      }

      .nav-item[data-active="true"] {
        background: color-mix(in srgb, var(--hdp-primary) 16%, transparent);
        border-color: color-mix(in srgb, var(--hdp-primary) 34%, transparent);
        color: var(--hdp-text);
      }

      .nav-left {
        display: inline-flex;
        align-items: center;
        gap: 9px;
        min-width: 0;
        flex: 1 1 auto;
      }

      .area-text {
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 1px;
      }

      .area-name {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .area-sub {
        font-size: 10.5px;
        color: var(--hdp-text-muted);
      }

      .area-right {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        flex-shrink: 0;
      }

      .badge {
        padding: 2px 6px;
        border-radius: 999px;
        font-size: 10.5px;
        font-weight: 700;
        background: rgba(52, 211, 153, 0.16);
        color: var(--hdp-emerald);
      }

      .temp {
        font-size: 11px;
        color: var(--hdp-text-muted);
      }

      .footer {
        padding-top: 10px;
        border-top: 1px solid var(--hdp-border);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }

      .theme-seg {
        display: inline-flex;
        padding: 3px;
        border-radius: 999px;
        background: var(--hdp-surface-tile);
        border: 1px solid var(--hdp-border);
        width: 100%;
      }

      .theme-btn {
        appearance: none;
        flex: 1 1 0;
        border: none;
        background: transparent;
        color: var(--hdp-text-muted);
        font: inherit;
        font-size: 11px;
        font-weight: 600;
        padding: 5px 6px;
        border-radius: 999px;
        cursor: pointer;
        transition: background 0.16s ease, color 0.16s ease;
      }

      .theme-btn[data-active="true"] {
        background: var(--hdp-surface-card-strong);
        color: var(--hdp-text);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.14);
      }

      .mobile-bar {
        display: none;
      }

      @media (max-width: 980px) {
        :host {
          width: 100%;
          position: fixed;
          left: 0;
          right: 0;
          bottom: 12px;
          z-index: 40;
          padding: 0 14px;
          pointer-events: none;
        }
        .aside {
          display: none;
        }
        .mobile-bar {
          pointer-events: auto;
          display: flex;
          align-items: center;
          justify-content: space-around;
          gap: 6px;
          padding: 8px 10px;
          border-radius: 999px;
          background: var(--hdp-surface-card-strong);
          border: 1px solid var(--hdp-border-strong);
          box-shadow: 0 14px 36px rgba(0, 0, 0, 0.36);
          backdrop-filter: blur(22px) saturate(170%);
          -webkit-backdrop-filter: blur(22px) saturate(170%);
          max-width: 420px;
          margin: 0 auto;
        }
        .m-btn {
          appearance: none;
          border: none;
          background: transparent;
          color: var(--hdp-text-secondary);
          font: inherit;
          font-size: 12px;
          font-weight: 650;
          padding: 8px 14px;
          border-radius: 999px;
          cursor: pointer;
        }
        .m-btn[data-active="true"] {
          background: var(--hdp-primary);
          color: #FFFFFF;
        }
      }
    `],customElements.get("hdp-sidebar")||customElements.define("hdp-sidebar",Fe);const Ce=2;class Ee{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,a){this._$Ct=t,this._$AM=e,this._$Ci=a}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}}class Ne extends Ee{constructor(t){if(super(t),this.it=W,t.type!==Ce)throw Error(this.constructor.directiveName+"() can only be used in child bindings")}render(t){if(t===W||null==t)return this._t=void 0,this.it=t;if(t===H)return t;if("string"!=typeof t)throw Error(this.constructor.directiveName+"() called with a non-string value");if(t===this.it)return this._t;this.it=t;const e=[t];return e.raw=e,this._t={_$litType$:this.constructor.resultType,strings:e,values:[]}}}Ne.directiveName="unsafeHTML",Ne.resultType=1;const Be=(t=>(...e)=>({_$litDirective$:t,values:e}))(Ne);function Te(t,e){const a=new Map,r=Wt(t,Nt(e||{}));for(const e of r){if("sensor"!==e.domain)continue;const r=t.states[e.entity_id]?.attributes||{},i=r.device_class,n=r.unit_of_measurement;if(!("power"===i||"W"===n||"kW"===n))continue;if(""===e.state.trim())continue;const s=Number(e.state);if(!Number.isFinite(s)||s<0)continue;const o="kW"===n?1e3*s:s;if(!Number.isFinite(o))continue;const d=e.area_id||r.area_id||"unknown",l=e.area_name||t.areas[d]?.name||d;a.has(d)||a.set(d,{watts:0,count:0,name:l});const c=a.get(d);c.watts+=o,c.count+=1}if(0===a.size)return{total_watts:0,total_display:"-- W",rooms:[],has_data:!1};let i=0;for(const[,t]of a)i+=t.watts;const n=[];for(const[t,e]of a){const a=i>0?Math.round(e.watts/i*100):0;n.push({area_id:t,area_name:e.name,watts:e.watts,display:ze(e.watts),percent:a,entity_count:e.count})}return n.sort((t,e)=>e.watts-t.watts),{total_watts:i,total_display:ze(i),rooms:n,has_data:!0}}function ze(t){return t>=1e3?`${(t/1e3).toFixed(1)} kW`:`${Math.round(t)} W`}class Le extends st{constructor(){super(...arguments),this.themeMode="dark",this._nowMs=Date.now(),this._avatarFailed=!1,this._lastAvatarUrl=null,this._clockTimer=null}connectedCallback(){super.connectedCallback(),this._nowMs=Date.now(),this._clockTimer=window.setInterval(()=>{this._nowMs=Date.now()},3e4)}disconnectedCallback(){super.disconnectedCallback(),null!==this._clockTimer&&(window.clearInterval(this._clockTimer),this._clockTimer=null)}setConfig(t){this.config=t}getCardSize(){return 3}_turnOffAllLights(){const t=this.hass;t?.callService&&t.callService("light","turn_off",{entity_id:"all"})}render(){const t=new Date(this._nowMs),e=this.config?.hdp_config?.dashboard?.name||this.config?.title||"我的家",a=_e(this.config?.hdp_config?.dashboard?.avatar_url);a!==this._lastAvatarUrl&&(this._lastAvatarUrl=a,this._avatarFailed=!1);const r=this.config?.hdp_config?.header?.weather_entity||"",i=this.hass?ae(this.hass,r):null,n=this.hass?Zt(this.hass,this.config):null,s=this.hass?Te(this.hass,this.config):null,o=this.hass?Wt(this.hass,Nt(this.config||{})).filter(t=>"light"===t.domain&&"on"===t.state).length:0;return U`
      <section
        class="hero"
        data-theme="${this.themeMode}"
        title="双击切换全屏仪表盘"
        @dblclick=${()=>this.dispatchEvent(new CustomEvent("hdp-toggle-fullscreen",{bubbles:!0,composed:!0}))}
      >
        <div class="inner">
          <div class="left">
            <div class="date-row">
              <span>${function(t=new Date){return`${t.getMonth()+1}月${t.getDate()}日 ${["周日","周一","周二","周三","周四","周五","周六"][t.getDay()]}`}(t)}</span>
              ${n?.has_data?U`<span class="dot-sep"></span><span class="tabular">室内 ${n.avg_temp} · ${n.avg_humidity}</span>`:null}
            </div>
            <h1 class="greeting">
              ${function(t=new Date){const e=t.getHours();return e<5?"夜深了":e<9?"早上好":e<12?"上午好":e<14?"中午好":e<18?"下午好":e<22?"晚上好":"夜深了"}(t)}<span>，${e}</span>
            </h1>
            <div class="chips">
              ${i?.has_data?U`
                    <span class="pill tabular">
                      <span class="icon-svg" style="width:15px;height:15px;">${Be(i.icon_svg)}</span>
                      <span>${i.temp}</span>
                      <span style="opacity:.82;">${i.condition_display}</span>
                    </span>
                  `:null}
              ${s?.has_data?U`
                    <span class="pill tabular">
                      <span style="color:#FBBF24;">⚡</span>
                      <span>实时 ${s.total_display}</span>
                    </span>
                  `:null}
              ${o>0?U`
                    <button
                      type="button"
                      class="pill pill-btn tabular"
                      @click=${this._turnOffAllLights}
                      title="关闭全部已开启灯光"
                    >
                      <span class="pill-dot"></span>
                      <span>${o} 盏灯开启 · 一键全关</span>
                    </button>
                  `:U`<span class="pill" style="opacity:.8;">全屋灯光已关闭</span>`}
            </div>
          </div>

          <div class="right">
            <div class="hero-top-right">
              <div class="clock tabular">${function(t=new Date){return`${String(t.getHours()).padStart(2,"0")}:${String(t.getMinutes()).padStart(2,"0")}`}(t)}</div>
              <div class="avatar-wrap" aria-label="${e}">
                ${a&&!this._avatarFailed?U`<img src="${a}" alt="${e}" @error=${()=>{this._avatarFailed=!0}} />`:U`<span>${xe(e)}</span>`}
              </div>
            </div>
          </div>
        </div>
      </section>
    `}}Le.properties={hass:{attribute:!1},config:{attribute:!1},themeMode:{type:String},_nowMs:{state:!0},_avatarFailed:{state:!0}},Le.styles=[ye,n`
      :host {
        display: block;
        width: 100%;
        min-width: 0;
      }

      .hero {
        position: relative;
        overflow: hidden;
        padding: 26px 28px;
        border-radius: calc(var(--hdp-radius, 20px) + 4px);
        color: #F8FAFC;
        border: 1px solid rgba(255, 255, 255, 0.14);
        background:
          radial-gradient(520px 260px at 8% -10%, color-mix(in srgb, var(--hdp-primary, #6366F1) 34%, transparent), transparent 72%),
          radial-gradient(480px 260px at 94% 110%, color-mix(in srgb, var(--hdp-accent, #38BDF8) 26%, transparent), transparent 72%),
          linear-gradient(135deg, color-mix(in srgb, var(--hdp-primary, #6366F1) 20%, #101624) 0%, #131A29 55%, color-mix(in srgb, var(--hdp-accent, #38BDF8) 12%, #0F1522) 100%);
        box-shadow: var(--hdp-shadow-card);
        backdrop-filter: blur(22px) saturate(160%);
        -webkit-backdrop-filter: blur(22px) saturate(160%);
      }

      .hero[data-theme="light"] {
        color: var(--hdp-text, #0F172A);
        border: 1px solid color-mix(in srgb, var(--hdp-primary, #6366F1) 18%, var(--hdp-border, rgba(15, 23, 42, 0.08)));
        background:
          radial-gradient(560px 280px at 6% -12%, color-mix(in srgb, var(--hdp-primary, #6366F1) 20%, transparent), transparent 70%),
          radial-gradient(520px 280px at 96% 112%, color-mix(in srgb, var(--hdp-accent, #38BDF8) 18%, transparent), transparent 72%),
          var(--hdp-surface-card-strong, rgba(255, 255, 255, 0.92));
      }

      .hero::before,
      .hero::after {
        content: '';
        position: absolute;
        border-radius: 999px;
        filter: blur(42px);
        pointer-events: none;
        opacity: 0.40;
      }

      .hero::before {
        width: 280px;
        height: 280px;
        right: -70px;
        top: -90px;
        background: radial-gradient(circle, color-mix(in srgb, var(--hdp-primary, #6366F1) 58%, transparent), transparent 70%);
      }

      .hero::after {
        width: 240px;
        height: 240px;
        left: 18%;
        bottom: -120px;
        background: radial-gradient(circle, color-mix(in srgb, var(--hdp-accent, #38BDF8) 42%, transparent), transparent 72%);
      }

      .inner {
        position: relative;
        z-index: 1;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 20px;
      }

      .left {
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .date-row {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 12.5px;
        font-weight: 500;
        color: rgba(241, 245, 249, 0.78);
        letter-spacing: 0.02em;
      }

      .hero[data-theme="light"] .date-row {
        color: var(--hdp-text-secondary);
      }

      .dot-sep {
        width: 3px;
        height: 3px;
        border-radius: 999px;
        background: currentColor;
        opacity: 0.45;
      }

      .greeting {
        margin: 0;
        font-size: clamp(24px, 3vw, 34px);
        font-weight: 700;
        line-height: 1.15;
        letter-spacing: -0.025em;
        color: inherit;
      }

      .greeting span {
        font-weight: 450;
        opacity: 0.86;
      }

      .chips {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
        margin-top: 2px;
      }

      .pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 12px;
        border-radius: 999px;
        font-size: 12.5px;
        font-weight: 550;
        color: #F8FAFC;
        background: rgba(255, 255, 255, 0.11);
        border: 1px solid rgba(255, 255, 255, 0.16);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
      }

      .hero[data-theme="light"] .pill {
        color: var(--hdp-text);
        background: rgba(255, 255, 255, 0.74);
        border-color: var(--hdp-border-strong);
      }

      .pill-btn {
        appearance: none;
        cursor: pointer;
        font-family: inherit;
        transition: background 0.18s ease, transform 0.18s var(--hdp-ease), border-color 0.18s ease;
      }

      .pill-btn:hover {
        background: color-mix(in srgb, var(--hdp-primary) 26%, rgba(255, 255, 255, 0.16));
        border-color: color-mix(in srgb, var(--hdp-primary) 55%, transparent);
        transform: translateY(-1px);
      }

      .hero[data-theme="light"] .pill-btn:hover {
        background: color-mix(in srgb, var(--hdp-primary) 14%, #FFFFFF);
        border-color: color-mix(in srgb, var(--hdp-primary) 42%, transparent);
      }

      .pill-btn:active {
        transform: scale(0.97);
      }

      .pill-dot {
        width: 7px;
        height: 7px;
        border-radius: 999px;
        background: var(--hdp-amber, #FBBF24);
        box-shadow: 0 0 8px var(--hdp-amber, #FBBF24);
      }

      .right {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 10px;
        flex-shrink: 0;
      }

      .clock {
        font-size: clamp(32px, 4vw, 46px);
        font-weight: 650;
        line-height: 1;
        letter-spacing: -0.04em;
        color: inherit;
      }

      .avatar-wrap {
        width: 44px;
        height: 44px;
        border-radius: 999px;
        overflow: hidden;
        border: 1.5px solid rgba(255, 255, 255, 0.30);
        background: linear-gradient(135deg, var(--hdp-primary), var(--hdp-accent));
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 13px;
        font-weight: 700;
        color: #FFFFFF;
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.18);
      }

      .avatar-wrap img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }

      .hero-top-right {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      @media (max-width: 640px) {
        .hero {
          padding: 20px 20px;
        }
        .inner {
          flex-direction: column;
          align-items: flex-start;
        }
        .right {
          width: 100%;
          flex-direction: row;
          align-items: center;
          justify-content: space-between;
        }
      }
    `],customElements.get("hdp-welcome-card")||customElements.define("hdp-welcome-card",Le);class Ie extends st{constructor(){super(...arguments),this.activeDomain=""}setConfig(t){this.config=t}getCardSize(){return 1}_select(t){this.dispatchEvent(new CustomEvent("hdp-open-domain",{detail:{domain:t.domain,label:t.label},bubbles:!0,composed:!0}))}render(){if(!this.hass)return null;const t=function(t,e){const a=[],r=e?Wt(t,Nt(e)):null,i=[{domain:"light",label:"灯光",icon:"light",color:"warning"},{domain:"switch",label:"开关",icon:"switch",color:"accent"},{domain:"fan",label:"风扇",icon:"fan",color:"info"},{domain:"cover",label:"窗帘",icon:"cover",color:"accent"},{domain:"lock",label:"门锁",icon:"lock",color:"danger"},{domain:"climate",label:"空调",icon:"climate",color:"info"},{domain:"media_player",label:"媒体",icon:"media",color:"info"},{domain:"vacuum",label:"扫地机",icon:"vacuum",color:"success"},{domain:"camera",label:"摄像头",icon:"camera",color:"info"}];for(const e of i){let i=0,n=0;const s=r?r.filter(t=>t.domain===e.domain):Object.entries(t.states).filter(([t])=>t.startsWith(`${e.domain}.`)).map(([t,a])=>({entity_id:t,state:a.state,domain:e.domain}));for(const t of s)n++,yt(t.state,e.domain)&&i++;n>0&&a.push({domain:e.domain,label:e.label,active:i,total:n,icon_svg:ne(e.icon),color_class:e.color})}const n=[{cls:"window",label:"窗户",icon:"window",color:"info"},{cls:"door",label:"门",icon:"door",color:"info"},{cls:"motion",label:"人体感应",icon:"motion",color:"warning"},{cls:"smoke",label:"烟雾",icon:"smoke",color:"danger"},{cls:"moisture",label:"漏水",icon:"moisture",color:"info"}];for(const e of n){let i=0,n=0;const s=r?r.filter(t=>"binary_sensor"===t.domain):Object.entries(t.states).filter(([t])=>t.startsWith("binary_sensor.")).map(([t,e])=>({entity_id:t,state:e.state,attributes:e.attributes}));for(const a of s){const r=("attributes"in a?a.attributes:t.states[a.entity_id]?.attributes)?.device_class;r===e.cls&&(n++,"on"===a.state&&i++)}n>0&&a.push({domain:`binary_sensor.${e.cls}`,label:e.label,active:i,total:n,icon_svg:ne(e.icon),color_class:e.color})}return a}(this.hass,this.config);return t.length?U`
      <div class="strip" role="list" aria-label="设备域快捷状态">
        ${t.map(t=>{const e=t.active>0,a=Se(t.domain),r=this.activeDomain===t.domain;return U`
            <button
              type="button"
              class="pill"
              role="listitem"
              data-active="${e?"true":"false"}"
              data-selected="${r?"true":"false"}"
              title="点击打开 ${t.label} 快捷控制 (${t.active}/${t.total})"
              @click=${()=>this._select(t)}
            >
              <span
                class="icon-well"
                style="background:${e?`${a}28`:"var(--hdp-surface-tile)"};color:${e?a:"var(--hdp-text-muted)"};"
              >
                <span class="icon-svg" style="width:15px;height:15px;">${Be(t.icon_svg)}</span>
              </span>
              <span>${t.label}</span>
              <span
                class="count tabular"
                style="${e?`background:${a};color:#0B1120;`:""}"
              >${t.active}</span>
            </button>
          `})}
      </div>
    `:null}}Ie.properties={hass:{attribute:!1},config:{attribute:!1},activeDomain:{type:String}},Ie.styles=[ye,n`
      :host {
        display: block;
        width: 100%;
        min-width: 0;
      }

      .strip {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        align-items: center;
      }

      .pill {
        appearance: none;
        display: inline-flex;
        align-items: center;
        gap: 9px;
        padding: 9px 14px 9px 11px;
        border-radius: 999px;
        background: var(--hdp-surface-card);
        border: 1px solid var(--hdp-border);
        box-shadow: var(--hdp-shadow-card);
        backdrop-filter: blur(18px) saturate(150%);
        -webkit-backdrop-filter: blur(18px) saturate(150%);
        color: var(--hdp-text);
        font: inherit;
        font-size: 13px;
        font-weight: 560;
        cursor: pointer;
        white-space: nowrap;
        transition: transform 0.2s var(--hdp-ease), border-color 0.2s ease, background 0.2s ease;
      }

      .pill:hover {
        transform: translateY(-2px);
        border-color: var(--hdp-border-strong);
        background: var(--hdp-surface-card-strong);
      }

      .pill:active {
        transform: scale(0.97);
      }

      .pill[data-selected="true"] {
        border-color: var(--hdp-primary);
        box-shadow: 0 0 0 1px var(--hdp-primary), var(--hdp-shadow-card);
      }

      .pill[data-active="false"] {
        opacity: 0.72;
      }

      .icon-well {
        width: 26px;
        height: 26px;
        border-radius: 999px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        transition: background 0.2s ease;
      }

      .count {
        min-width: 22px;
        height: 20px;
        padding: 0 7px;
        border-radius: 999px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 11.5px;
        font-weight: 700;
        color: var(--hdp-text-secondary);
        background: var(--hdp-surface-tile);
      }

      .pill[data-active="true"] .count {
        color: #0F172A;
      }

      @media (max-width: 640px) {
        .strip {
          flex-wrap: nowrap;
          overflow-x: auto;
          scrollbar-width: none;
          padding-bottom: 4px;
        }
        .strip::-webkit-scrollbar {
          display: none;
        }
      }
    `],customElements.get("hdp-status-pills")||customElements.define("hdp-status-pills",Ie);class Pe extends st{setConfig(t){this.config=t}getCardSize(){return 2}render(){if(!this.hass)return null;const t=Zt(this.hass,this.config),e=this.config?.hdp_config?.header?.alarm_entity||"",a=function(t,e,a){const r=a?new Set(Wt(t,Nt(a)).map(t=>t.entity_id)):null;if(e&&t.states[e]&&(!r||r.has(e))){const a=t.states[e];if(e.startsWith("alarm_control_panel."))return{entity_id:e,...ie(a.state)};if(e.startsWith("lock.")){const t="locked"===a.state;return{entity_id:e,state:a.state,display:t?"1/1 已锁":"0/1 已锁",badge:t?"安全":"未锁定",badge_class:t?"ok":"warn",has_alarm:!0}}}for(const[e,a]of Object.entries(t.states))if(e.startsWith("alarm_control_panel.")&&(!r||r.has(e))&&(r||te(t,e)))return{entity_id:e,...ie(a.state)};let i=0,n=0;for(const[e,a]of Object.entries(t.states))e.startsWith("lock.")&&(r&&!r.has(e)||(r||te(t,e))&&(n++,"locked"===a.state&&i++));if(n>0){const t=i===n;return{state:t?"locked":"partial",display:`${i}/${n} 已锁`,badge:t?"安全":"部分锁定",badge_class:t?"ok":"warn",has_alarm:!0}}return{state:"none",display:"--",badge:"无设备",badge_class:"info",has_alarm:!1}}(this.hass,e,this.config),r=function(t){let e=0;for(const[a,r]of Object.entries(t.states))a.startsWith("automation.")&&"on"===r.state&&te(t,a)&&e++;return e}(this.hass),i="danger"===a.badge_class?"#FB7185":"warn"===a.badge_class?"#FBBF24":"ok"===a.badge_class?"#34D399":"#94A3B8",n=[{label:"室内温度",value:t.avg_temp,sub:t.temp_sensors>0?`${t.temp_sensors} 路均值`:"暂无温度计",color:"#FB7185",icon:U`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/></svg>`},{label:"室内湿度",value:t.avg_humidity,sub:t.humidity_sensors>0?`${t.humidity_sensors} 路均值`:"暂无湿度计",color:"#38BDF8",icon:U`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`},{label:"安防状态",value:a.display,sub:a.has_alarm?a.badge:"未接入安防",color:i,icon:U`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`},{label:"自动化运行",value:String(r),sub:r>0?"已启用":"未启用",color:"#A78BFA",icon:U`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>`}];return U`
      <div class="grid">
        ${n.map(t=>U`
          <article class="card kpi">
            <div class="well" style="background:${t.color}22;color:${t.color};">
              ${t.icon}
            </div>
            <div class="meta">
              <div class="lbl">${t.label}</div>
              <div class="val tabular">${t.value}</div>
              <div class="sub">${t.sub}</div>
            </div>
          </article>
        `)}
      </div>
    `}}Pe.properties={hass:{attribute:!1},config:{attribute:!1}},Pe.styles=[ye,n`
      :host {
        display: block;
        width: 100%;
        min-width: 0;
      }

      .grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 12px;
      }

      .kpi {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 18px 18px;
        min-width: 0;
      }

      .kpi:hover {
        transform: translateY(-2px);
        box-shadow: var(--hdp-shadow-hover);
      }

      .well {
        width: 44px;
        height: 44px;
        border-radius: 14px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .well svg {
        width: 21px;
        height: 21px;
      }

      .meta {
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 3px;
      }

      .val {
        font-size: 23px;
        font-weight: 700;
        line-height: 1.1;
        letter-spacing: -0.025em;
        color: var(--hdp-text);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .lbl {
        font-size: 12px;
        font-weight: 500;
        color: var(--hdp-text-secondary);
        white-space: nowrap;
      }

      .sub {
        font-size: 11px;
        color: var(--hdp-text-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      @media (max-width: 960px) {
        .grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
    `],customElements.get("hdp-env-card")||customElements.define("hdp-env-card",Pe);class De extends st{setConfig(t){this.config=t}getCardSize(){return 4}_openArea(t){t&&"unknown"!==t&&this.dispatchEvent(new CustomEvent("hdp-open-area",{detail:{areaId:t},bubbles:!0,composed:!0}))}render(){if(!this.hass)return null;const t=Te(this.hass,this.config),e=t.rooms.slice(0,6);return U`
      <section class="card wrap">
        <div class="head">
          <div class="title-wrap">
            <h2 class="title">全屋功率</h2>
            <span class="sub">
              ${t.has_data?`实时统计 ${t.rooms.length} 个区域 · 点击区域快速查看`:"暂未检测到功率传感器"}
            </span>
          </div>
          <span class="total-badge tabular">
            <span>⚡</span>
            <span>${t.total_display}</span>
          </span>
        </div>

        ${t.has_data?U`
              <div class="rooms">
                ${e.map(t=>U`
                  <button type="button" class="room" @click=${()=>this._openArea(t.area_id)}>
                    <div class="room-top">
                      <span class="room-name">${t.area_name}</span>
                      <span class="room-watts tabular">${t.display}</span>
                    </div>
                    <div class="bar-track">
                      <div class="bar-fill" style="width:${Math.max(t.watts>0?4:0,t.percent)}%;"></div>
                    </div>
                    <div class="room-pct tabular">占比 ${t.percent}%</div>
                  </button>
                `)}
              </div>
            `:U`<div class="empty">添加 W / kW 功率传感器后自动呈现分布</div>`}
      </section>
    `}}De.properties={hass:{attribute:!1},config:{attribute:!1}},De.styles=[ye,n`
      :host {
        display: block;
        width: 100%;
        min-width: 0;
        height: 100%;
      }

      .wrap {
        height: 100%;
        padding: 20px 22px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }

      .head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }

      .title-wrap {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }

      .title {
        margin: 0;
        font-size: 14px;
        font-weight: 650;
        color: var(--hdp-text);
      }

      .sub {
        font-size: 11.5px;
        color: var(--hdp-text-muted);
      }

      .total-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 7px 13px;
        border-radius: 999px;
        background: color-mix(in srgb, var(--hdp-primary) 15%, transparent);
        border: 1px solid color-mix(in srgb, var(--hdp-primary) 34%, transparent);
        color: var(--hdp-primary);
        font-size: 15px;
        font-weight: 700;
      }

      .rooms {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }

      .room {
        appearance: none;
        width: 100%;
        text-align: left;
        padding: 11px 12px;
        border-radius: 14px;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
        color: var(--hdp-text);
        font: inherit;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        gap: 8px;
        transition: background 0.18s ease, border-color 0.18s ease, transform 0.18s var(--hdp-ease);
      }

      .room:hover {
        background: var(--hdp-surface-tile-hover);
        border-color: var(--hdp-border-strong);
        transform: translateY(-1px);
      }

      .room-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }

      .room-name {
        font-size: 12.5px;
        font-weight: 600;
        color: var(--hdp-text);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .room-watts {
        font-size: 12.5px;
        font-weight: 700;
        color: var(--hdp-text-secondary);
        white-space: nowrap;
      }

      .bar-track {
        height: 6px;
        border-radius: 999px;
        background: var(--hdp-track);
        overflow: hidden;
      }

      .bar-fill {
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, var(--hdp-primary), var(--hdp-accent, var(--hdp-sky)));
        transition: width 0.55s var(--hdp-ease);
      }

      .room-pct {
        font-size: 11px;
        color: var(--hdp-text-muted);
      }

      .empty {
        padding: 20px 0;
        text-align: center;
        font-size: 13px;
        color: var(--hdp-text-muted);
      }

      @media (max-width: 560px) {
        .rooms {
          grid-template-columns: 1fr;
        }
      }
    `],customElements.get("hdp-power-card")||customElements.define("hdp-power-card",De);class Oe extends st{setConfig(t){this.config=t}getCardSize(){return 4}_navigate(t){this.dispatchEvent(new CustomEvent("hdp-summary-click",{detail:{target:t},bubbles:!0,composed:!0}))}render(){if(!this.hass)return null;const t=function(t,e){let a=0,r=0;const i=e?Wt(t,Nt(e)):null;for(const[e,a]of Object.entries(t.states))e.startsWith("update.")&&"on"===a.state&&te(t,e)&&r++;const n=["sensor.repairs","binary_sensor.repairs"].find(e=>t.states[e]&&te(t,e)),s=n?t.states[n]:void 0;return s&&(a="on"===s.state?1:parseInt(s.state,10)||0),{repairs_count:a,updates_count:r,automations_count:ee(t),total_entities:i?i.length:Object.keys(t.states).length,total_devices:i?Kt(t,i):Object.keys(t.devices||{}).length,total_areas:i?new Set(i.map(t=>t.area_id)).size:Object.keys(t.areas||{}).length,active_entities:i?i.filter(t=>yt(t.state,t.domain)).length:Object.entries(t.states).filter(([t,e])=>yt(e.state,t.split(".")[0])).length}}(this.hass,this.config),e=[{key:"entities",label:"实体",value:t.total_entities,color:"#60A5FA",target:"devices"},{key:"devices",label:"设备",value:t.total_devices,color:"#A78BFA",target:"devices"},{key:"areas",label:"区域",value:t.total_areas,color:"#38BDF8",target:"areas"},{key:"active",label:"运行中",value:t.active_entities,color:"#34D399",target:"active"},{key:"updates",label:"待更新",value:t.updates_count,color:t.updates_count>0?"#FBBF24":"#94A3B8",target:"updates"},{key:"automations",label:"自动化",value:t.automations_count,color:"#FB7185",target:"automations"}];return U`
      <section class="card wrap">
        <div class="head">
          <div style="display:flex;flex-direction:column;gap:2px;">
            <h2 class="title">系统概览</h2>
            <span class="sub">全屋规模与活跃状态一览</span>
          </div>
        </div>
        <div class="grid">
          ${e.map(t=>U`
            <button type="button" class="cell" @click=${()=>this._navigate(t.target)}>
              <span class="dot" style="background:${t.color};box-shadow:0 0 8px ${t.color}88;"></span>
              <span class="num tabular">${t.value}</span>
              <span class="lbl">${t.label}</span>
            </button>
          `)}
        </div>
      </section>
    `}}Oe.properties={hass:{attribute:!1},config:{attribute:!1}},Oe.styles=[ye,n`
      :host {
        display: block;
        width: 100%;
        min-width: 0;
        height: 100%;
      }

      .wrap {
        height: 100%;
        padding: 20px 22px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }

      .head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }

      .title {
        margin: 0;
        font-size: 14px;
        font-weight: 650;
        color: var(--hdp-text);
      }

      .sub {
        font-size: 11.5px;
        color: var(--hdp-text-muted);
      }

      .grid {
        flex: 1 1 auto;
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 10px;
      }

      .cell {
        appearance: none;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
        border-radius: 14px;
        padding: 14px 12px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 5px;
        color: var(--hdp-text);
        font: inherit;
        cursor: pointer;
        min-height: 82px;
        transition: background 0.18s ease, border-color 0.18s ease, transform 0.18s var(--hdp-ease);
      }

      .cell:hover {
        background: var(--hdp-surface-tile-hover);
        border-color: var(--hdp-border-strong);
        transform: translateY(-2px);
      }

      .dot {
        width: 7px;
        height: 7px;
        border-radius: 999px;
      }

      .num {
        font-size: 24px;
        font-weight: 700;
        line-height: 1.05;
        letter-spacing: -0.03em;
        color: var(--hdp-text);
      }

      .lbl {
        font-size: 11.5px;
        font-weight: 500;
        color: var(--hdp-text-secondary);
      }

      @media (max-width: 520px) {
        .grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
    `],customElements.get("hdp-summary-card")||customElements.define("hdp-summary-card",Oe);const je="currentColor";function Re(t,e=!1){switch(t){case"cover":return`<svg viewBox="0 0 24 24" fill="none" stroke="${je}" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9" opacity="0.5"/><line x1="3" y1="15" x2="21" y2="15" opacity="0.3"/><line x1="12" y1="3" x2="12" y2="21"/></svg>`;case"switch":case"input_boolean":return`<svg viewBox="0 0 24 24" fill="none" stroke="${je}" stroke-width="2"><rect x="1" y="5" width="22" height="14" rx="7"/><circle cx="${e?16:8}" cy="12" r="4" fill="${je}" opacity="0.5"/></svg>`;case"lock":return`<svg viewBox="0 0 24 24" fill="none" stroke="${je}" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/><circle cx="12" cy="16" r="1" fill="${je}"/></svg>`;case"sensor":case"binary_sensor":return`<svg viewBox="0 0 24 24" fill="none" stroke="${je}" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4" fill="${je}" opacity="0.4"/></svg>`;default:return function(t){switch(t){case"light":return`<svg viewBox="0 0 24 24" fill="${je}"><path d="M12 2C8.13 2 5 5.13 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.87-3.13-7-7-7z"/></svg>`;case"switch":case"input_boolean":return`<svg viewBox="0 0 24 24" fill="none" stroke="${je}" stroke-width="2"><rect x="1" y="5" width="22" height="14" rx="7"/><circle cx="16" cy="12" r="3" fill="${je}" opacity="0.4"/></svg>`;case"climate":return`<svg viewBox="0 0 24 24" fill="none" stroke="${je}" stroke-width="2"><path d="M15 13V5a3 3 0 0 0-6 0v8a5 5 0 1 0 6 0z"/></svg>`;case"cover":return`<svg viewBox="0 0 24 24" fill="none" stroke="${je}" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="12" x2="21" y2="12"/></svg>`;case"fan":return`<svg viewBox="0 0 24 24" fill="none" stroke="${je}" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>`;case"lock":return`<svg viewBox="0 0 24 24" fill="none" stroke="${je}" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;case"media_player":return`<svg viewBox="0 0 24 24" fill="${je}"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>`;case"vacuum":return`<svg viewBox="0 0 24 24" fill="none" stroke="${je}" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg>`;case"camera":return`<svg viewBox="0 0 24 24" fill="none" stroke="${je}" stroke-width="2"><path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>`;case"alarm_control_panel":return`<svg viewBox="0 0 24 24" fill="none" stroke="${je}" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;case"humidifier":case"water_heater":case"valve":return`<svg viewBox="0 0 24 24" fill="none" stroke="${je}" stroke-width="2"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`;case"timer":return`<svg viewBox="0 0 24 24" fill="none" stroke="${je}" stroke-width="2"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5"/><path d="M9 2h6"/></svg>`;case"sensor":case"binary_sensor":return`<svg viewBox="0 0 24 24" fill="none" stroke="${je}" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4" fill="${je}" opacity="0.3"/></svg>`;case"button":case"input_button":return`<svg viewBox="0 0 24 24" fill="none" stroke="${je}" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3" fill="${je}"/></svg>`;default:return`<svg viewBox="0 0 24 24" fill="none" stroke="${je}" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="12" cy="12" r="3" fill="${je}" opacity="0.3"/></svg>`}}(t)}}class Ue extends st{constructor(){super(...arguments),this.entityId="",this.areaName="",this._dragBrightness=null,this._dragPosition=null,this._dragFanPct=null,this._dragVolume=null}setConfig(t){this.entityId=t.entity||"",this.areaName=t.area_name||""}getCardSize(){return 1}_isToggleable(t){return["light","switch","input_boolean","fan","cover","lock","media_player","button","input_button","scene","script"].includes(t)}_onIconClick(t,e){t.stopPropagation(),this._isToggleable(e)?$e(this.hass,this.entityId):we(this,this.entityId)}_onRowClick(){we(this,this.entityId)}_onLightBrightnessCommit(t){const e=this.hass;this._dragBrightness=null,e?.callService&&(t<=0?e.callService("light","turn_off",{entity_id:this.entityId}):e.callService("light","turn_on",{entity_id:this.entityId,brightness_pct:t}))}_onCoverPositionCommit(t){const e=this.hass;this._dragPosition=null,e?.callService&&e.callService("cover","set_cover_position",{entity_id:this.entityId,position:t})}_onFanPctCommit(t){const e=this.hass;this._dragFanPct=null,e?.callService&&(t<=0?e.callService("fan","turn_off",{entity_id:this.entityId}):e.callService("fan","set_percentage",{entity_id:this.entityId,percentage:t}))}_onVolumeCommit(t){const e=this.hass;this._dragVolume=null,e?.callService&&e.callService("media_player","volume_set",{entity_id:this.entityId,volume_level:Math.max(0,Math.min(1,t/100))})}_stepClimateTemp(t){const e=this.hass,a=e?.states[this.entityId];if(!e?.callService||!a)return;const r=Number(a.attributes.temperature??24);if(!Number.isFinite(r))return;const i=Number(a.attributes.min_temp??16),n=Number(a.attributes.max_temp??30),s=Number(a.attributes.target_temp_step??.5)||.5,o=Math.max(i,Math.min(n,Math.round(2*(r+t*s))/2));e.callService("climate","set_temperature",{entity_id:this.entityId,temperature:o})}render(){if(!this.hass||!this.entityId)return null;const t=this.hass.states[this.entityId];if(!t)return null;const e=this.entityId.split(".")[0],a=t.attributes||{},r=String(a.friendly_name||this.entityId),i=bt(t.state),n=!i&&yt(t.state,e),s=Se(e),o="string"==typeof a.unit_of_measurement?a.unit_of_measurement:"",d=i?"不可用":o?`${t.state} ${o}`:function(t,e){if(!t)return"未知";if("binary_sensor"===e){if("on"===t)return"触发";if("off"===t)return"正常"}if("person"===e){if("home"===t)return"在家";if("not_home"===t)return"不在家"}return de[t]||de[t.toLowerCase()]||t}(t.state,e),l="light"===e&&("number"==typeof a.brightness||Array.isArray(a.supported_color_modes)&&a.supported_color_modes.some(t=>["brightness","color_temp","hs","rgb","rgbw","rgbww","xy"].includes(String(t)))),c=null!==this._dragBrightness?this._dragBrightness:n&&"number"==typeof a.brightness?Math.round(a.brightness/255*100):0,p="cover"===e&&"number"==typeof a.current_position,h=null!==this._dragPosition?this._dragPosition:p?Math.round(Number(a.current_position)):0,u="climate"===e&&"number"==typeof a.temperature,m="fan"===e&&"number"==typeof a.percentage,f=null!==this._dragFanPct?this._dragFanPct:Math.round(Number(a.percentage)||0),g="media_player"===e&&"number"==typeof a.volume_level,b=null!==this._dragVolume?this._dragVolume:Math.round(100*(Number(a.volume_level)||0));return U`
      <article
        class="tile"
        style="--tile-accent:${s};"
        data-active="${n?"true":"false"}"
        data-unavailable="${i?"true":"false"}"
      >
        <div class="top" @click=${this._onRowClick}>
          <button
            type="button"
            class="icon-btn"
            aria-label="${this._isToggleable(e)?"切换":"详情"} ${r}"
            @click=${t=>this._onIconClick(t,e)}
          >
            <span class="icon-svg" style="width:19px;height:19px;">${Be(Re(e,n))}</span>
          </button>
          <div class="info">
            <span class="name" title="${r}">${r}</span>
            <span class="meta">${this.areaName||le(e,e)}</span>
          </div>
          <span class="state-pill tabular">${d}</span>
        </div>

        ${l&&!i?U`
              <div class="slider-wrap">
                <input
                  type="range"
                  class="slider"
                  style="--pct:${c}%;"
                  min="0"
                  max="100"
                  .value=${String(c)}
                  aria-label="${r} 亮度"
                  @input=${t=>{this._dragBrightness=Number(t.target.value)}}
                  @change=${t=>this._onLightBrightnessCommit(Number(t.target.value))}
                />
                <span class="slider-val tabular">${c}%</span>
              </div>
            `:null}

        ${p&&!i?U`
              <div class="slider-wrap">
                <input
                  type="range"
                  class="slider"
                  style="--pct:${h}%;"
                  min="0"
                  max="100"
                  .value=${String(h)}
                  aria-label="${r} 开合度"
                  @input=${t=>{this._dragPosition=Number(t.target.value)}}
                  @change=${t=>this._onCoverPositionCommit(Number(t.target.value))}
                />
                <span class="slider-val tabular">${h}%</span>
              </div>
            `:null}

        ${u&&!i?U`
              <div class="climate-ctrl">
                <button type="button" class="step-btn" aria-label="降低温度" @click=${()=>this._stepClimateTemp(-1)}>−</button>
                <span class="target-temp tabular">目标 ${Number(a.temperature).toFixed(1)}°C</span>
                <button type="button" class="step-btn" aria-label="升高温度" @click=${()=>this._stepClimateTemp(1)}>+</button>
              </div>
            `:null}

        ${m&&!i?U`
              <div class="slider-wrap">
                <input
                  type="range"
                  class="slider"
                  style="--pct:${f}%;"
                  min="0"
                  max="100"
                  .value=${String(f)}
                  aria-label="${r} 风速"
                  @input=${t=>{this._dragFanPct=Number(t.target.value)}}
                  @change=${t=>this._onFanPctCommit(Number(t.target.value))}
                />
                <span class="slider-val tabular">${f}%</span>
              </div>
            `:null}

        ${g&&!i?U`
              <div class="slider-wrap">
                <input
                  type="range"
                  class="slider"
                  style="--pct:${b}%;"
                  min="0"
                  max="100"
                  .value=${String(b)}
                  aria-label="${r} 音量"
                  @input=${t=>{this._dragVolume=Number(t.target.value)}}
                  @change=${t=>this._onVolumeCommit(Number(t.target.value))}
                />
                <span class="slider-val tabular">${b}%</span>
              </div>
            `:null}
      </article>
    `}}function He(t,e,a){return Math.max(e,Math.min(a,t))}function We(t,e,a){return t+(e-t)*He(a,0,1)}function Ve(t,e,a){const r=He(a,0,1);return[We(t[0],e[0],r),We(t[1],e[1],r),We(t[2],e[2],r)]}function qe(t){const e=t=>He(Math.round(255*t),0,255).toString(16).padStart(2,"0");return`#${e(t[0])}${e(t[1])}${e(t[2])}`}function Xe(t){const e=He(t,1800,1e4)/100;let a,r,i;return e<=66?(a=255,r=99.4708025861*Math.log(e)-161.1195681661,i=e<=19?0:138.5177312231*Math.log(e-10)-305.0447927307):(a=329.698727446*Math.pow(e-60,-.1332047592),r=288.1221695283*Math.pow(e-60,-.0755148492),i=255),[He(a,0,255)/255,He(r,0,255)/255,He(i,0,255)/255]}function Je(t){if(!t)return Xe(3200);const e=t.rgb_color;if(Array.isArray(e)&&e.length>=3){const t=Number(e[0]),a=Number(e[1]),r=Number(e[2]);if(Number.isFinite(t)&&Number.isFinite(a)&&Number.isFinite(r))return[He(t,0,255)/255,He(a,0,255)/255,He(r,0,255)/255]}const a=t.hs_color;if(Array.isArray(a)&&a.length>=2){const t=Number(a[0]),e=Number(a[1]);if(Number.isFinite(t)&&Number.isFinite(e))return function(t,e){const a=(t%360+360)%360,r=He(e,0,100)/100,i=r*(1-Math.abs(a/60%2-1)),n=1-r;let s=0,o=0,d=0;return[s,o,d]=a<60?[r,i,0]:a<120?[i,r,0]:a<180?[0,r,i]:a<240?[0,i,r]:a<300?[i,0,r]:[r,0,i],[s+n,o+n,d+n]}(t,e)}const r=Number(t.color_temp_kelvin);if(Number.isFinite(r)&&r>0)return Xe(r);const i=Number(t.color_temp);return Number.isFinite(i)&&i>0?Xe(Math.round(1e6/i)):Xe(3200)}function Ge(t){const e=(t%24+24)%24,a=(e-12.5)/12*Math.PI,r=56*Math.cos(a)+6,i=((e-.5)/24*360+360)%360;return{azimuth:Math.round(10*i)/10,elevation:Math.round(10*He(r,-55,72))/10}}function Ke(t){const e="number"==typeof t.simulatedHour&&Number.isFinite(t.simulatedHour),a=e?Ge(t.simulatedHour):{azimuth:t.sun.azimuth,elevation:t.sun.elevation},r=e?(t.simulatedHour%24+24)%24:function(t,e,a=new Date){return Number.isFinite(t)?e<-12?a.getHours()+a.getMinutes()/60:He((t/360*24+.5)%24,0,23.95):a.getHours()+a.getMinutes()/60}(a.azimuth,a.elevation),i=function(t){const e=String(t||"").toLowerCase();return e&&"sunny"!==e&&"clear-night"!==e?"partlycloudy"===e||"windy"===e||"windy-variant"===e?.82:"cloudy"===e?.58:"fog"===e?.48:"rainy"===e||"snowy"===e||"snowy-rainy"===e?.42:"pouring"===e||"lightning"===e||"lightning-rainy"===e||"hail"===e?.34:.85:1}(t.weatherCondition||""),n=Number.isFinite(t.northAngle)?t.northAngle:0,s=((a.azimuth-n)%360+360)%360*Math.PI/180,o=a.elevation,d=o>=-3?He(o,4,80):He(28+.35*Math.abs(o),22,54),l=o>=-3?s:s+Math.PI,c=d*Math.PI/180,p=Math.cos(c),h=Math.sin(l)*p,u=Math.sin(c),m=-Math.cos(l)*p,f=Math.hypot(h,u,m)||1,g=[h/f,u/f,m/f],b=a.azimuth<180,v=He((o+6)/28,0,1);let y,_;o<-8?(y="night",_="夜晚 · 静谧月光"):o<2?(y=b?"dawn":"twilight",_=b?"黎明 · 晨曦微露":"暮光 · 蓝调时刻"):o<16?(y=b?"dawn":"sunset",_=b?"清晨 · 暖金斜阳":"黄昏 · 日落余晖"):o<44?(y=b?"morning":"afternoon",_=b?"上午 · 明媚日光":"午后 · 暖阳斜射"):(y="noon",_="正午 · 朗朗晴空");const x=[.46,.58,.88],w=[1,.68,.38],$=[1,.97,.91];let k,A;if(o<-3)k=x,A=.24*We(.85,1,i);else if(o<18){const t=He((o+3)/21,0,1);k=Ve(x,w,He(1.4*t,0,1)),A=We(.28,1.08,t)*i}else{const t=He((o-18)/36,0,1);k=Ve(w,$,t),A=We(1.08,1.32,t)*i}const M=[.58,.52,.62],S=[.36,.29,.26],F=He((o+6)/18,0,1),C=He((o-12)/30,0,1),E=o<12?Ve([.13,.17,.28],M,F):Ve(M,[.74,.83,.96],C),N=o<12?Ve([.08,.1,.16],S,F):Ve(S,[.44,.43,.41],C),B=t.darkMode?[.19,.18,.3]:[.34,.46,.68],T=t.darkMode?[.42,.26,.24]:[.95,.72,.56],z=t.darkMode?[.13,.22,.34]:[.56,.76,.96],L=t.darkMode?[.18,.27,.37]:[.89,.94,.99],I=o<12?Ve([.06,.09,.17],B,F):Ve(B,z,C),P=o<12?Ve([.11,.16,.27],T,F):Ve(T,L,C),D=(I[0]+I[1]+I[2])/3,O=(P[0]+P[1]+P[2])/3,j=He(.75*(1-i),0,.55),R=Ve(I,[.92*D,.94*D,.98*D],j),U=Ve(P,[.92*O,.94*O,.97*O],j),H=o>2?He((o-2)/14,0,1)*i:0;return{azimuth:a.azimuth,elevation:o,hour:r,simulated:e,lightDir:g,sunColor:k,sunIntensity:A,ambientTop:E,ambientBottom:N,skyTop:qe(R),skyBottom:qe(U),dayFactor:v,beamStrength:H,weatherFactor:i,phase:y,phaseLabel:_}}function Ye(t,e,a,r,i=1.55,n=.25,s=1.38){const o=He(r,0,1);if(o<=.03||a[1]<=.05)return null;let d=0,l=0;"south"===e?l=1:"north"===e?l=-1:d="east"===e?1:-1;const c=a[0]*d+a[2]*l;if(c<=.06)return null;const p=(1-.32)*o,h=.5-p/2,u=.5+p/2;let m=0,f=0,g=0,b=0;"south"===e?(m=t.x+t.w*h,g=t.x+t.w*u,f=b=t.y+t.h-.08):"north"===e?(m=t.x+t.w*h,g=t.x+t.w*u,f=b=t.y+.08):"east"===e?(m=g=t.x+t.w-.08,f=t.y+t.h*h,b=t.y+t.h*u):(m=g=t.x+.08,f=t.y+t.h*h,b=t.y+t.h*u);const v=Math.max(.24,a[1]),y=n/v,_=Math.min(s/v,1.15*Math.max(t.w,t.h)),x=-a[0],w=-a[2],$=.1,k=t.x+$,A=t.x+t.w-$,M=t.y+$,S=t.y+t.h-$,F=(t,e)=>[He(t,k,A),He(e,M,S)],C=F(m+x*y,f+w*y),E=F(g+x*y,b+w*y),N=F(g+x*_,b+w*_),B=F(m+x*_,f+w*_);if(.5*Math.abs(C[0]*E[1]-E[0]*C[1]+(E[0]*N[1]-N[0]*E[1])+(N[0]*B[1]-B[0]*N[1])+(B[0]*C[1]-C[0]*B[1]))<.02||i<=0)return null;return{points:[C,E,N,B],intensity:He(1.15*c*o,.05,1)}}function Qe(t){const e=(t%24+24)%24,a=Math.round(60*e)%1440,r=Math.floor(a/60),i=a%60;return`${String(r).padStart(2,"0")}:${String(i).padStart(2,"0")}`}Ue.properties={hass:{attribute:!1},entityId:{type:String},areaName:{type:String},_dragBrightness:{state:!0},_dragPosition:{state:!0},_dragFanPct:{state:!0},_dragVolume:{state:!0}},Ue.styles=[ye,n`
      :host {
        display: block;
        width: 100%;
        min-width: 0;
      }

      .tile {
        position: relative;
        overflow: hidden;
        padding: 13px 14px;
        border-radius: 16px;
        background: var(--hdp-surface-tile);
        border: 1px solid var(--hdp-border);
        display: flex;
        flex-direction: column;
        gap: 10px;
        transition: background 0.2s ease, border-color 0.2s ease, transform 0.2s var(--hdp-ease), box-shadow 0.2s ease;
      }

      .tile:hover {
        background: var(--hdp-surface-tile-hover);
        border-color: var(--hdp-border-strong);
      }

      .tile[data-active="true"] {
        border-color: color-mix(in srgb, var(--tile-accent, var(--hdp-primary)) 45%, transparent);
        background: color-mix(in srgb, var(--tile-accent, var(--hdp-primary)) 12%, var(--hdp-surface-card));
        box-shadow: 0 8px 24px color-mix(in srgb, var(--tile-accent, var(--hdp-primary)) 14%, transparent);
      }

      .tile[data-unavailable="true"] {
        opacity: 0.56;
      }

      .top {
        display: flex;
        align-items: center;
        gap: 11px;
        min-width: 0;
        cursor: pointer;
      }

      .icon-btn {
        appearance: none;
        border: none;
        width: 38px;
        height: 38px;
        border-radius: 12px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        cursor: pointer;
        background: var(--hdp-surface-tile-hover);
        color: var(--hdp-text-secondary);
        transition: transform 0.16s var(--hdp-ease), background 0.2s ease, color 0.2s ease;
      }

      .icon-btn:active {
        transform: scale(0.92);
      }

      .tile[data-active="true"] .icon-btn {
        background: var(--tile-accent, var(--hdp-primary));
        color: #0B1120;
        box-shadow: 0 4px 14px color-mix(in srgb, var(--tile-accent, var(--hdp-primary)) 45%, transparent);
      }

      .info {
        min-width: 0;
        flex: 1 1 auto;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }

      .name {
        font-size: 13px;
        font-weight: 600;
        color: var(--hdp-text);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .meta {
        font-size: 11.5px;
        color: var(--hdp-text-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .state-pill {
        font-size: 11.5px;
        font-weight: 650;
        color: var(--hdp-text-secondary);
        white-space: nowrap;
        flex-shrink: 0;
      }

      .tile[data-active="true"] .state-pill {
        color: var(--tile-accent, var(--hdp-primary));
      }

      .slider-wrap {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .slider {
        -webkit-appearance: none;
        appearance: none;
        flex: 1 1 auto;
        height: 8px;
        border-radius: 999px;
        background: linear-gradient(
          90deg,
          var(--tile-accent, var(--hdp-primary)) 0%,
          var(--tile-accent, var(--hdp-primary)) var(--pct, 0%),
          var(--hdp-track) var(--pct, 0%),
          var(--hdp-track) 100%
        );
        outline: none;
        cursor: pointer;
      }

      .slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 14px;
        height: 14px;
        border-radius: 999px;
        background: #FFFFFF;
        border: 2px solid var(--tile-accent, var(--hdp-primary));
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.28);
      }

      .slider-val {
        min-width: 34px;
        text-align: right;
        font-size: 11px;
        font-weight: 650;
        color: var(--hdp-text-secondary);
      }

      .climate-ctrl {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }

      .step-btn {
        appearance: none;
        width: 30px;
        height: 28px;
        border-radius: 9px;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-card);
        color: var(--hdp-text);
        font: inherit;
        font-size: 16px;
        line-height: 1;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .step-btn:hover {
        border-color: var(--hdp-border-strong);
      }

      .target-temp {
        font-size: 13.5px;
        font-weight: 700;
        color: var(--hdp-text);
      }
    `],customElements.get("hdp-entity-tile")||customElements.define("hdp-entity-tile",Ue);const Ze=["architectural","nordic_warm","midnight_glass","blueprint_cad"],ta=["iso","top","low"],ea=["living","bedroom","study","kitchen","bathroom","balcony","hallway"],aa=["north","south","east","west"],ra=999,ia=/(机柜|弱电|强电|配电|服务器|存储|nas|云端|虚拟|系统|测试|公共|默认|未分配|网关|路由|rack|server|storage|cloud|virtual|system|test|network|cluster|homelab|docker|vm)/i;function na(t,e=""){return ia.test(`${t} ${e}`)}function sa(t){const e=String(t||"").trim();if(!e)return!1;if(e.startsWith("/"))return!e.startsWith("//");if(e.startsWith("blob:"))return!0;if(e.startsWith("data:model/gltf-binary")||e.startsWith("data:application/octet-stream"))return!0;try{const t=new URL(e);return"http:"===t.protocol||"https:"===t.protocol}catch{return!1}}function oa(t,e){const a="string"==typeof e?e.trim():"";return a||(t<=-2?`B${Math.abs(t)} 地库`:-1===t?"B1 地下室":0===t?"G 夹层":1===t?"1F 一楼":2===t?"2F 二楼":3===t?"3F 三楼":`${t}F`)}function da(t,e="",a){if("number"==typeof a&&Number.isFinite(a))return Math.round(a);const r=`${t} ${e}`.toLowerCase();return/负二|地下二|b2|basement\s*2|sub\s*2/.test(r)?-2:/负一|地下一|地下室|地库|车库|储藏室|影音室.*地下|b1|basement|garage|cellar/.test(r)?-1:/三楼|三层|3f|3楼|顶层|阁楼|露台.*顶|attic|loft/.test(r)?3:/二楼|二层|2f|2楼|复式上|跃层|second\s*floor/.test(r)?2:/四楼|四层|4f|4楼/.test(r)?4:1}function la(t){return"string"==typeof t&&ta.includes(t)?t:"iso"}function ca(t,e="living"){return"string"==typeof t&&ea.includes(t)?t:e}function pa(t){const e=Number(t?.north_angle),a=Array.isArray(t?.hidden_areas)?Array.from(new Set(t.hidden_areas.filter(t=>"string"==typeof t&&t.trim().length>0).map(t=>t.trim()))):void 0,r=Array.isArray(t?.rooms)?t.rooms.filter(t=>Boolean(t&&"object"==typeof t&&"string"==typeof t.area_id&&t.area_id.trim())).map(t=>({area_id:t.area_id.trim(),label:"string"==typeof t.label&&t.label.trim()?t.label.trim().slice(0,32):void 0,room_type:t.room_type?ca(t.room_type):void 0,floor:Number.isFinite(Number(t.floor))?Math.max(-5,Math.min(20,Math.round(Number(t.floor)))):void 0,x:Number.isFinite(Number(t.x))?Math.max(0,Math.min(24,Math.round(10*Number(t.x))/10)):0,y:Number.isFinite(Number(t.y))?Math.max(0,Math.min(24,Math.round(10*Number(t.y))/10)):0,w:Number.isFinite(Number(t.w))?Math.max(1.5,Math.min(10,Math.round(10*Number(t.w))/10)):2,h:Number.isFinite(Number(t.h))?Math.max(1.5,Math.min(10,Math.round(10*Number(t.h))/10)):2,windows:Array.isArray(t.windows)?Array.from(new Set(t.windows.filter(t=>aa.includes(t)))):void 0,light_entities:Array.isArray(t.light_entities)?t.light_entities.filter(t=>"string"==typeof t&&t.startsWith("light.")):void 0,cover_entities:Array.isArray(t.cover_entities)?t.cover_entities.filter(t=>"string"==typeof t&&t.startsWith("cover.")):void 0,climate_entities:Array.isArray(t.climate_entities)?t.climate_entities.filter(t=>"string"==typeof t&&t.startsWith("climate.")):void 0,fan_entities:Array.isArray(t.fan_entities)?t.fan_entities.filter(t=>"string"==typeof t&&t.startsWith("fan.")):void 0})):void 0,i="string"==typeof t?.custom_model_url?t.custom_model_url.trim():"";return{style:(n=t?.style,"string"==typeof n&&Ze.includes(n)?n:"architectural"),north_angle:Number.isFinite(e)?(Math.round(e)%360+360)%360:0,camera_preset:la(t?.camera_preset),show_labels:!1!==t?.show_labels,show_time_scrubber:!1!==t?.show_time_scrubber,hidden_areas:a&&a.length?a:void 0,rooms:r&&r.length?r:void 0,custom_model_url:i&&sa(i)?i:void 0};var n}function ha(t,e=""){const a=`${t} ${e}`.toLowerCase();return/客厅|起居|会客|大厅|living|lounge|salon|family/.test(a)?"living":/主卧|次卧|卧室|儿童房|客房|睡房|bed|master|guest/.test(a)?"bedroom":/书房|办公|工作|电竞|电脑|study|office|desk|work/.test(a)?"study":/厨房|餐厅|饭厅|餐厨|kitchen|dining|pantry/.test(a)?"kitchen":/卫|浴|洗|厕|bath|toilet|wash|restroom|shower/.test(a)?"bathroom":/阳台|露台|花园|庭院|院子|balcony|patio|terrace|garden/.test(a)?"balcony":/玄关|走廊|过道|门厅|入户|hall|entry|corridor|foyer/.test(a)?"hallway":"living"}function ua(t){switch(t){case"living":return{w:3.4,h:2.6};case"bedroom":return{w:2.6,h:2.4};case"kitchen":return{w:2.5,h:2.2};case"study":return{w:2.4,h:2.2};case"bathroom":return{w:2,h:2};case"balcony":return{w:3,h:1.5};case"hallway":return{w:2,h:1.8}}}function ma(t){if(!t.length)return[];if(1===t.length){const e=ua(t[0].room_type);return[{...t[0],x:0,y:0,w:Math.max(3.6,e.w),h:Math.max(2.8,e.h)}]}const e=t=>"balcony"===t?4:"living"===t?3:"bedroom"===t?2:"study"===t?1:0,a=[...t].sort((t,a)=>e(t.room_type)-e(a.room_type)),r=a.length<=2?1:a.length<=7?2:3,i=Array.from({length:r},()=>[]),n=Math.ceil(a.length/r);a.forEach((t,e)=>{const a=Math.min(r-1,Math.floor(e/n));i[a].push(t)});const s=i.map(t=>t.map(t=>{const e=ua(t.room_type);return{...t,w:e.w,h:e.h}})),o=Math.max(...s.map(t=>t.reduce((t,e)=>t+e.w,0)),3.6),d=[];let l=0;for(const t of s){if(!t.length)continue;const e=t.reduce((t,e)=>t+e.w,0),a=e>0?o/e:1,r=Math.round(2*Math.max(...t.map(t=>t.h)))/2;let i=0;for(let e=0;e<t.length;e++){const n=t[e],s=e===t.length-1?Math.max(1.5,Math.round(2*(o-i))/2):Math.max(1.5,Math.round(n.w*a*2)/2);d.push({area_id:n.area_id,room_type:n.room_type,hasCovers:n.hasCovers,x:Math.round(2*i)/2,y:Math.round(2*l)/2,w:s,h:r}),i+=s}l+=r}return d}function fa(t,e){const a=.08,r=r=>{for(const i of e){if(i.area_id===t.area_id)continue;const e=Math.min(t.x+t.w,i.x+i.w)-Math.max(t.x,i.x),n=Math.min(t.y+t.h,i.y+i.h)-Math.max(t.y,i.y);if("south"===r&&Math.abs(t.y+t.h-i.y)<=a&&e>.3)return!0;if("north"===r&&Math.abs(t.y-(i.y+i.h))<=a&&e>.3)return!0;if("east"===r&&Math.abs(t.x+t.w-i.x)<=a&&n>.3)return!0;if("west"===r&&Math.abs(t.x-(i.x+i.w))<=a&&n>.3)return!0}return!1},i=[];for(const t of["south","east","west","north"])r(t)||i.push(t);return i.length?"balcony"===t.room_type?i.slice(0,3):"living"===t.room_type||t.hasCovers?i.slice(0,2):"hallway"===t.room_type&&i.includes("north")?[]:i.slice(0,1):[]}function ga(t,e){const a=e.attributes||{},r="on"===e.state,i=Number(a.brightness),n=Number.isFinite(i)?Math.max(.05,Math.min(1,i/255)):r?.85:0,s=Array.isArray(a.supported_color_modes)?a.supported_color_modes.map(String):[],o=Number.isFinite(i)||s.some(t=>"onoff"!==t&&"unknown"!==t),d=Number(a.min_color_temp_kelvin),l=Number(a.max_color_temp_kelvin),c=Number(a.color_temp_kelvin)||(Number(a.color_temp)?Math.round(1e6/Number(a.color_temp)):void 0),p=Boolean(c)||s.includes("color_temp");return{entity_id:t,name:String(a.friendly_name||t.replace(/^light\./,"").replace(/_/g," ")),on:r,brightness:r?n:0,rgb:Je(a),kelvin:c,min_kelvin:Number.isFinite(d)?d:2700,max_kelvin:Number.isFinite(l)?l:6500,supports_brightness:o,supports_color_temp:p}}function ba(t,e){const a=e.attributes||{},r=Number(a.current_position);let i;return i=Number.isFinite(r)?Math.max(0,Math.min(100,Math.round(r))):"closed"===e.state?0:"closing"===e.state?30:100,{entity_id:t,name:String(a.friendly_name||t.replace(/^cover\./,"").replace(/_/g," ")),position:i,state:String(e.state||"open")}}const va=/(?:^|[\s._-])(indicator[_-]?light|indicator|status[_-]?light|status[_-]?led|led[_-]?indicator|power[_-]?led|wifi[_-]?led|network[_-]?led|lcd[_-]?backlight|screen[_-]?backlight|backlight|panel[_-]?light|button[_-]?light|key[_-]?light)(?:$|[\s._-])|(指示灯|状态灯|屏幕背光|背光灯|背光|面板灯|按键灯|电源灯|信号灯|网络灯|wifi灯|呼吸灯)/i;function ya(t,e){const a=String(e?.attributes?.friendly_name||"");return va.test(`${t} ${a}`)}const _a=/(?:^|[\s._-])(fridge|refrigerator|storage[_-]?zone|freezing[_-]?zone|freezer|flex[_-]?zone|towel|blanket|water[_-]?heater|heater[_-]?pad)(?:$|[\s._-])|(冰箱|冷藏|冷冻|变温|毛巾架|电热毯|水暖毯|浴霸|热水器)/i;function xa(t,e){const a=String(e.attributes?.friendly_name||"");return!_a.test(`${t} ${a}`)}function wa(t,e){const a=e.attributes||{},r=String(e.state||"off").toLowerCase(),i=!["off","unavailable","unknown","idle"].includes(r),n=a.current_temperature,s=a.temperature,o="number"==typeof n||"string"==typeof n&&""!==n.trim()?Number(n):NaN,d="number"==typeof s||"string"==typeof s&&""!==s.trim()?Number(s):NaN;return{entity_id:t,name:String(a.friendly_name||t.replace(/^climate\./,"").replace(/_/g," ")),mode:r,active:i,current_temp:Number.isFinite(o)?o:void 0,target_temp:Number.isFinite(d)?d:void 0}}function $a(t,e){const a=e.attributes||{},r="on"===e.state,i=Number(a.percentage);return{entity_id:t,name:String(a.friendly_name||t.replace(/^fan\./,"").replace(/_/g," ")),on:r,percentage:Number.isFinite(i)?Math.max(0,Math.min(100,Math.round(i))):r?60:0}}function ka(t,e,a){const r=Mt(e),i=pa(r?.home?.scene_3d),n=Nt(e),s=new Set(Bt(e)),o=Pt(e),d=Wt(t,n),l=new Map,c=new Map,p=new Map,h=new Map,u=new Map,m=(t,e,a)=>{const r=t.get(e)||[];r.push(a),t.set(e,r)};for(const e of d){const a=Rt(t,e.entity_id)||"_default",r=t.states[e.entity_id];if(r)if("light"===e.domain)ya(e.entity_id,r)||m(l,a,ga(e.entity_id,r));else if("cover"===e.domain)m(c,a,ba(e.entity_id,r));else if("climate"===e.domain)xa(e.entity_id,r)&&m(p,a,wa(e.entity_id,r));else if("fan"===e.domain)m(h,a,$a(e.entity_id,r));else if("sensor"===e.domain&&!u.has(a)){const t=r.attributes||{},i=r.state,n="string"==typeof i&&""!==i.trim()?Number(i):NaN;if(Number.isFinite(n)&&mt(e.entity_id,t.device_class,t.unit_of_measurement,t.friendly_name)){const e=ft(n,t.unit_of_measurement);u.set(a,gt(e))}}}const f=Object.values(t.areas||{}).filter(t=>t&&t.area_id&&!s.has(t.area_id)),g=new Map;o.forEach((t,e)=>g.set(t,e)),f.sort((t,e)=>{const a=g.has(t.area_id)?g.get(t.area_id):9999,r=g.has(e.area_id)?g.get(e.area_id):9999;return a!==r?a-r:t.name.localeCompare(e.name)});const b=f.length>0?f:[{area_id:"_default",name:"全屋空间",picture:null,floor_id:null}],v=new Map;for(const t of i.rooms||[])v.set(t.area_id,t);const y=new Set(i.hidden_areas||[]),_=b.map(e=>{const a=e.floor_id?t.floors?.[e.floor_id]:void 0,r=v.get(e.area_id),i=r?.floor??da(e.name,e.area_id,a?.level);return{area_id:e.area_id,name:r?.label||e.name,floor:i,hidden:y.has(e.area_id),virtual_hint:na(e.name,e.area_id)}}),x=b.filter(t=>!y.has(t.area_id)),w=x.length>0?x:b,$=new Map,k=new Map;for(const e of w){const a=e.floor_id?t.floors?.[e.floor_id]:void 0,r=v.get(e.area_id),i="number"==typeof a?.level&&Number.isFinite(a.level)?a.level:void 0,n=r?.floor??da(e.name,e.area_id,i),s=oa(n,a?.name&&(void 0===i||Math.round(i)===n)?a.name:void 0);$.has(n)||$.set(n,s);const o=k.get(n)||[];o.push(e),k.set(n,o)}const A=[],M=Array.from(k.keys()).sort((t,e)=>t-e);for(const e of M){const a=k.get(e)||[],r=$.get(e)||oa(e),i=ma(a.map(t=>{const e=v.get(t.area_id),a=e?.room_type||ha(t.name,t.area_id),r=(c.get(t.area_id)||[]).length>0;return{area_id:t.area_id,room_type:a,hasCovers:r}})).map(t=>{const e=v.get(t.area_id);return e?{...t,room_type:e.room_type||t.room_type,x:e.x,y:e.y,w:e.w,h:e.h}:t});for(const n of i){const s=a.find(t=>t.area_id===n.area_id),o=v.get(n.area_id),d=(e,a,r)=>{if(!e||!e.length)return r;const i=[];for(const r of e){const e=t.states[r];e&&i.push(a(r,e))}return i},m=d(o?.light_entities,ga,l.get(n.area_id)||[]),f=d(o?.cover_entities,ba,c.get(n.area_id)||[]),g=d(o?.climate_entities,wa,p.get(n.area_id)||[]),b=d(o?.fan_entities,$a,h.get(n.area_id)||[]),y=void 0!==o?.windows?o.windows:fa(n,i);A.push({area_id:n.area_id,name:o?.label||s?.name||n.area_id,room_type:n.room_type,floor:o?.floor??e,floor_name:r,x:n.x,y:n.y,w:n.w,h:n.h,windows:y,temp:u.get(n.area_id)||null,lights:m,covers:f,climates:g,fans:b})}}let S=1/0,F=1/0,C=-1/0,E=-1/0;for(const t of A)S=Math.min(S,t.x),F=Math.min(F,t.y),C=Math.max(C,t.x+t.w),E=Math.max(E,t.y+t.h);Number.isFinite(S)||(S=0,F=0,C=4,E=3);const N=ae(t,r?.header?.weather_entity),B=function(t,e=new Date){const a=t?.states?.["sun.sun"];if(a){const t=Number(a.attributes?.azimuth),e=Number(a.attributes?.elevation);if(Number.isFinite(t)&&Number.isFinite(e))return{source:"sun.sun",azimuth:(t%360+360)%360,elevation:He(e,-90,90),state:e>=0||"above_horizon"===a.state?"above_horizon":"below_horizon",next_rising:"string"==typeof a.attributes?.next_rising?a.attributes.next_rising:void 0,next_setting:"string"==typeof a.attributes?.next_setting?a.attributes.next_setting:void 0}}const r=Ge(e.getHours()+e.getMinutes()/60);return{source:"clock",azimuth:r.azimuth,elevation:r.elevation,state:r.elevation>=0?"above_horizon":"below_horizon"}}(t),T=M.map(t=>({level:t,name:$.get(t)||oa(t)}));return{config:i,sun:B,weather_condition:N.has_data?N.condition:"",floors:T,rooms:A,all_areas:_,bounds:{minX:S,minY:F,maxX:C,maxY:E,width:Math.max(2,C-S),depth:Math.max(2,E-F)},dark_mode:Boolean(a?.darkMode??t.themes?.darkMode),can_customize:!1!==a?.canCustomize}}const Aa={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function Ma(t){return String(t??"").replace(/[&<>"']/g,t=>Aa[t])}function Sa(t){return Ma(t)}function Fa(t){if("string"!=typeof t)return"";const e=String(t??"").trim();if(!e)return"";if(/[\r\n)"'\\]/.test(e))return"";try{const t="undefined"==typeof window?"http://localhost":window.location.origin,a=new URL(e,t);return["http:","https:","data:"].includes(a.protocol)&&("data:"!==a.protocol||/^data:image\//i.test(e))?/^(https?:|data:image\/)/i.test(e)||e.startsWith("/")?e:/^(?:\.{1,2}\/|\/)/.test(e)||!/^[a-z0-9][a-z0-9._/ -]*$/i.test(e)||e.includes("//")||e.split("/").some(t=>"."===t||".."===t)?"":`/local/${e}`:""}catch{return""}}function Ca(t,e){const a=function(t){const e=String(t||"").trim();if(!e)return"";const a=e.match(/```(?:json)?\s*([\s\S]*?)```/i);if(a&&a[1])return a[1].trim();const r=e.indexOf("{"),i=e.indexOf("[");if(-1!==r&&(-1===i||r<i)){const t=e.lastIndexOf("}");if(t>r)return e.slice(r,t+1)}if(-1!==i){const t=e.lastIndexOf("]");if(t>i)return e.slice(i,t+1)}return e}(t);if(!a)return{ok:!1,matchedCount:0,totalCount:0,unmatchedIds:[],error:"请先粘贴 AI 生成或导出的户型 JSON。"};let r,i;try{r=JSON.parse(a)}catch(t){return{ok:!1,matchedCount:0,totalCount:0,unmatchedIds:[],error:`JSON 解析失败：${t instanceof Error?t.message:"JSON 格式错误"}`}}if(Array.isArray(r))i={rooms:r};else{if(!r||"object"!=typeof r)return{ok:!1,matchedCount:0,totalCount:0,unmatchedIds:[],error:"JSON 必须是包含 rooms 的对象，或房间数组。"};i=r}if(!Array.isArray(i.rooms)||0===i.rooms.length)return{ok:!1,matchedCount:0,totalCount:0,unmatchedIds:[],error:"未在 JSON 中找到有效的 rooms 房间列表。"};const n=pa(i),s=n.rooms||[];if(!s.length)return{ok:!1,matchedCount:0,totalCount:0,unmatchedIds:[],error:"rooms 中缺少有效的 area_id 字段。"};const o=e?new Set(e):null,d=[];let l=0;if(o)for(const t of s)o.has(t.area_id)?l++:d.push(t.area_id);else l=s.length;return{ok:!0,config:n,matchedCount:l,totalCount:s.length,unmatchedIds:d}}async function Ea(t){return await new Promise(e=>{const a=new Image;a.crossOrigin="anonymous",a.onload=()=>{try{const t=160,r=Math.min(1,t/Math.max(a.naturalWidth||1,a.naturalHeight||1)),i=Math.max(16,Math.round((a.naturalWidth||t)*r)),n=Math.max(16,Math.round((a.naturalHeight||t)*r)),s=document.createElement("canvas");s.width=i,s.height=n;const o=s.getContext("2d");if(!o)return void e({rooms:[],widthMeters:12,heightMeters:8,error:"当前浏览器无法创建图像处理画布。"});o.fillStyle="#ffffff",o.fillRect(0,0,i,n),o.drawImage(a,0,0,i,n);const d=o.getImageData(0,0,i,n);e(function(t,e,a,r=12){const i=e*a;if(e<12||a<12||t.length<4*i)return{rooms:[],widthMeters:r,heightMeters:8,error:"图片分辨率过低，请使用清晰的户型图。"};const n=new Uint8Array(i);let s=0,o=0;for(let r=0;r<a;r++)for(let i=0;i<e;i++){const d=r*e+i,l=4*d,c=t[l+3]<64?255:Math.round(.299*t[l]+.587*t[l+1]+.114*t[l+2]);n[d]=c,0!==i&&0!==r&&i!==e-1&&r!==a-1||(s+=c,o++)}const d=(o?s/o:245)<110;let l=255,c=0;for(let t=0;t<i;t++)n[t]<l&&(l=n[t]),n[t]>c&&(c=n[t]);const p=c-l;if(p<28)return{rooms:[],widthMeters:r,heightMeters:8,error:"未能识别明显的墙体线条（对比度过低）。"};const h=d?Math.round(l+.45*p):Math.round(l+.52*p),u=new Uint8Array(i);let m=e,f=a,g=0,b=0;for(let t=0;t<a;t++)for(let a=0;a<e;a++){const r=t*e+a;(d?n[r]>=h:n[r]<=h)&&(u[r]=1,a<m&&(m=a),t<f&&(f=t),a>g&&(g=a),t>b&&(b=t))}const v=g-m+1,y=b-f+1;if(v<10||y<10)return{rooms:[],widthMeters:r,heightMeters:8,error:"未检测到有效外墙轮廓。"};const _=new Uint8Array(u);for(let t=f+1;t<b;t++)for(let a=m+1;a<g;a++){const r=t*e+a;u[r]||(u[r-1]&&u[r+1]||u[r-e]&&u[r+e])&&(_[r]=1)}const x=new Uint8Array(i),w=new Int32Array(i);let $=0,k=0;const A=t=>{x[t]||_[t]||(x[t]=1,w[k++]=t)};for(let t=0;t<e;t++)A(t),A((a-1)*e+t);for(let t=1;t<a-1;t++)A(t*e),A(t*e+(e-1));for(;$<k;){const t=w[$++],r=t%e,i=(t-r)/e;r>0&&A(t-1),r+1<e&&A(t+1),i>0&&A(t-e),i+1<a&&A(t+e)}const M=Math.max(24,Math.round(v*y*.018)),S=[];for(let t=f;t<=b;t++)for(let r=m;r<=g;r++){const i=t*e+r;if(x[i]||_[i])continue;$=0,k=0,x[i]=1,w[k++]=i;let n=r,s=r,o=t,d=t;for(;$<k;){const t=w[$++],r=t%e,i=(t-r)/e;r<n&&(n=r),r>s&&(s=r),i<o&&(o=i),i>d&&(d=i),r>0&&!x[t-1]&&!_[t-1]&&(x[t-1]=1,w[k++]=t-1),r+1<e&&!x[t+1]&&!_[t+1]&&(x[t+1]=1,w[k++]=t+1),i>0&&!x[t-e]&&!_[t-e]&&(x[t-e]=1,w[k++]=t-e),i+1<a&&!x[t+e]&&!_[t+e]&&(x[t+e]=1,w[k++]=t+e)}const l=k,c=s-n+1,p=d-o+1;l<M||c<4||p<4||(l/(c*p)<.35||S.push({nx:(n-m)/v,ny:(o-f)/y,nw:c/v,nh:p/y,areaRatio:l/(v*y)}))}S.sort((t,e)=>e.areaRatio-t.areaRatio);const F=S.slice(0,16),C=v/Math.max(1,y),E=C>=1?r:Math.max(4,Math.round(r*C*2)/2),N=C>=1?Math.max(4,Math.round(r/C*2)/2):r;return F.length?{rooms:F,widthMeters:E,heightMeters:N}:{rooms:[],widthMeters:E,heightMeters:N,error:"未找到封闭房间区域。可确认户型图外墙闭合无大缺口，或直接在画布手动调整房间位置。"}}(d.data,i,n))}catch{e({rooms:[],widthMeters:12,heightMeters:8,error:"图片跨域受限，无法读取像素；请先将户型图保存到本地后点击「导入本地户型图」。"})}},a.onerror=()=>{e({rooms:[],widthMeters:12,heightMeters:8,error:"图片加载失败，请检查链接或改用本地文件。"})},a.src=t})}function Na(t){return Math.round(2*t)/2}const Ba={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};function Ta(){const t=new Float32Array(16);return t[0]=t[5]=t[10]=t[15]=1,t}function za(t,e,a,r){return[t[0]*e+t[4]*a+t[8]*r+t[12],t[1]*e+t[5]*a+t[9]*r+t[13],t[2]*e+t[6]*a+t[10]*r+t[14]]}function La(t,e,a,r){const i=t[0]*e+t[4]*a+t[8]*r,n=t[1]*e+t[5]*a+t[9]*r,s=t[2]*e+t[6]*a+t[10]*r,o=Math.hypot(i,n,s)||1;return[i/o,n/o,s/o]}function Ia(t,e,a){const r=t.accessors?.[a];if(!r||void 0===r.bufferView)return null;const i=t.bufferViews?.[r.bufferView];if(!i)return null;const n=Ba[r.type]||1,s=(i.byteOffset||0)+(r.byteOffset||0),o=5126===r.componentType||5125===r.componentType?4:5123===r.componentType||5122===r.componentType?2:1,d=i.byteStride||n*o,l=new Array(r.count*n);for(let t=0;t<r.count;t++){const a=s+t*d;for(let i=0;i<n;i++){const s=a+i*o;if(s+o>e.byteLength)return null;let d=0;switch(r.componentType){case 5126:d=e.getFloat32(s,!0);break;case 5125:d=e.getUint32(s,!0);break;case 5123:d=e.getUint16(s,!0);break;case 5122:d=e.getInt16(s,!0);break;case 5121:d=e.getUint8(s);break;case 5120:d=e.getInt8(s);break;default:d=0}l[t*n+i]=d}}return{values:l,numComponents:n,count:r.count}}function Pa(t,e=8e4){if(t.byteLength<20)throw new Error("GLB 文件过小或已损坏");const a=new DataView(t),r=a.getUint32(0,!0),i=a.getUint32(4,!0);if(1179937895!==r||2!==i)throw new Error("仅支持 glTF 2.0 二进制格式（.glb）");let n=12,s=null,o=null;for(;n+8<=t.byteLength;){const e=a.getUint32(n,!0),r=a.getUint32(n+4,!0);if(n+=8,n+e>t.byteLength)break;if(1313821514===r){const a=new TextDecoder("utf-8").decode(new Uint8Array(t,n,e));s=JSON.parse(a)}else 5130562===r&&(o=t.slice(n,n+e));n+=e}if(!s||!o)throw new Error("GLB 缺少 JSON 或 BIN 数据块");const d=new DataView(o),l=[];let c=0,p=1/0,h=1/0,u=1/0,m=-1/0,f=-1/0,g=-1/0;const b=(t,a)=>{const r=s.nodes?.[t];if(!r)return;const i=function(t,e){const a=new Float32Array(16);for(let r=0;r<4;r++){const i=e[4*r],n=e[4*r+1],s=e[4*r+2],o=e[4*r+3];a[4*r]=t[0]*i+t[4]*n+t[8]*s+t[12]*o,a[4*r+1]=t[1]*i+t[5]*n+t[9]*s+t[13]*o,a[4*r+2]=t[2]*i+t[6]*n+t[10]*s+t[14]*o,a[4*r+3]=t[3]*i+t[7]*n+t[11]*s+t[15]*o}return a}(a,function(t){if(Array.isArray(t.matrix)&&16===t.matrix.length)return new Float32Array(t.matrix);const[e,a,r]=t.translation||[0,0,0],[i,n,s,o]=t.rotation||[0,0,0,1],[d,l,c]=t.scale||[1,1,1],p=i+i,h=n+n,u=s+s,m=i*p,f=i*h,g=i*u,b=n*h,v=n*u,y=s*u,_=o*p,x=o*h,w=o*u,$=Ta();return $[0]=(1-(b+y))*d,$[1]=(f+w)*d,$[2]=(g-x)*d,$[4]=(f-w)*l,$[5]=(1-(m+y))*l,$[6]=(v+_)*l,$[8]=(g+x)*c,$[9]=(v-_)*c,$[10]=(1-(m+b))*c,$[12]=e,$[13]=a,$[14]=r,$}(r));if(void 0!==r.mesh&&c<e){const t=s.meshes?.[r.mesh];for(const a of t?.primitives||[]){if(void 0!==a.mode&&4!==a.mode)continue;const t=a.attributes?.POSITION;if(void 0===t)continue;const r=Ia(s,d,t);if(!r||r.numComponents<3)continue;const n=void 0!==a.attributes?.NORMAL?Ia(s,d,a.attributes.NORMAL):null,o=void 0!==a.attributes?.COLOR_0?Ia(s,d,a.attributes.COLOR_0):null,b=void 0!==a.indices?Ia(s,d,a.indices):null,v=void 0!==a.material?s.materials?.[a.material]?.pbrMetallicRoughness?.baseColorFactor:void 0,y=v?v[0]:.88,_=v?v[1]:.87,x=v?v[2]:.84,w=b?b.count:r.count;for(let t=0;t+2<w&&c<e;t+=3){const e=b?b.values[t]:t,a=b?b.values[t+1]:t+1,s=b?b.values[t+2]:t+2,d=za(i,r.values[3*e],r.values[3*e+1],r.values[3*e+2]),v=za(i,r.values[3*a],r.values[3*a+1],r.values[3*a+2]),w=za(i,r.values[3*s],r.values[3*s+1],r.values[3*s+2]),$=v[0]-d[0],k=v[1]-d[1],A=v[2]-d[2],M=w[0]-d[0],S=w[1]-d[1],F=w[2]-d[2];let C=k*F-A*S,E=A*M-$*F,N=$*S-k*M;const B=Math.hypot(C,E,N)||1;C/=B,E/=B,N/=B;const T=[d,v,w],z=[e,a,s];for(let t=0;t<3;t++){const e=T[t],a=z[t];e[0]<p&&(p=e[0]),e[0]>m&&(m=e[0]),e[1]<h&&(h=e[1]),e[1]>f&&(f=e[1]),e[2]<u&&(u=e[2]),e[2]>g&&(g=e[2]);let r=[C,E,N];n&&n.numComponents>=3&&a<n.count&&(r=La(i,n.values[3*a],n.values[3*a+1],n.values[3*a+2]));let s=y,d=_,c=x;if(o&&o.numComponents>=3&&a<o.count){const t=o.numComponents,e=o.values[a*t]>1.5||o.values[a*t+1]>1.5?255:1;s=o.values[a*t]/e,d=o.values[a*t+1]/e,c=o.values[a*t+2]/e}l.push(e[0],e[1],e[2],r[0],r[1],r[2],s,d,c,0)}c++}}}for(const t of r.children||[])b(t,i)},v=s.scene??0,y=s.scenes?.[v]?.nodes||s.nodes?.map((t,e)=>e)||[],_=Ta();for(const t of y)b(t,_);if(0===c)throw new Error("GLB 文件中未找到可渲染的三角网格");return{vertices:new Float32Array(l),triangleCount:c,bounds:{minX:p,minY:h,minZ:u,maxX:m,maxY:f,maxZ:g}}}function Da(t,e){const a=t.bounds,r=Math.max(.001,a.maxX-a.minX),i=Math.max(.001,a.maxZ-a.minZ),n=(a.minX+a.maxX)/2,s=(a.minZ+a.maxZ)/2,o=Math.max(3,e.width),d=Math.max(3,e.depth),l=(e.minX+e.maxX)/2,c=(e.minY+e.maxY)/2,p=.96*Math.min(o/r,d/i),h=new Float32Array(t.vertices);for(let t=0;t<h.length;t+=10)h[t]=l+(h[t]-n)*p,h[t+1]=.04+(h[t+1]-a.minY)*p,h[t+2]=c+(h[t+2]-s)*p;return h}const Oa=[-2,-1,0,1,2,3,4],ja=[{id:"architectural",name:"极简白模",desc:"苹果建筑沙盘质感",swatch:"linear-gradient(135deg,#F7F6F2 0%,#DEDBD2 55%,#4F6EF7 100%)"},{id:"nordic_warm",name:"原木暖居",desc:"奶油墙面与暖橡木",swatch:"linear-gradient(135deg,#F8F0E5 0%,#C8A47B 55%,#D1783D 100%)"},{id:"midnight_glass",name:"暗夜玻璃",desc:"深邃暗调霓虹灯光",swatch:"linear-gradient(135deg,#0F172A 0%,#28354E 55%,#60A5FA 100%)"},{id:"blueprint_cad",name:"蓝图极客",desc:"建筑工程线框网格",swatch:"linear-gradient(135deg,#091933 0%,#1E497A 55%,#5CD9FF 100%)"}],Ra=[{id:"living",label:"客厅"},{id:"bedroom",label:"卧室"},{id:"study",label:"书房"},{id:"kitchen",label:"餐厨"},{id:"bathroom",label:"卫浴"},{id:"balcony",label:"阳台"},{id:"hallway",label:"玄关"}],Ua=[{id:"north",label:"北窗"},{id:"south",label:"南窗"},{id:"east",label:"东窗"},{id:"west",label:"西窗"}],Ha="hdp-scene3d-customizer-modal",Wa="hdp_s3d_underlay";function Va(t){const e=String(t||"").trim();if(!e)return!1;if(e.startsWith("/"))return!e.startsWith("//");if(e.startsWith("data:image/"))return!0;try{const t=new URL(e);return"http:"===t.protocol||"https:"===t.protocol}catch{return!1}}function qa(t){try{return t.url||t.community?(localStorage.setItem(Wa,JSON.stringify(t)),!0):(localStorage.removeItem(Wa),!0)}catch{return!1}}function Xa(t){const e=document.getElementById(Ha);e&&e.remove();const a=new Set(t.initialConfig.hidden_areas||[]),r=new Map(t.currentRooms.map(t=>[t.area_id,t])),i=t.allAreas&&t.allAreas.length>0?t.allAreas.map(t=>({...t,hidden:a.has(t.area_id)||t.hidden})):t.currentRooms.map(t=>({area_id:t.area_id,name:t.name,floor:t.floor,hidden:a.has(t.area_id),virtual_hint:na(t.name,t.area_id)})),n={style:t.initialConfig.style||"architectural",north_angle:Number(t.initialConfig.north_angle||0),camera_preset:t.initialConfig.camera_preset||"iso",show_labels:!1!==t.initialConfig.show_labels,show_time_scrubber:!1!==t.initialConfig.show_time_scrubber,hidden_areas:Array.from(a),custom_model_url:t.initialConfig.custom_model_url||"",rooms:i.map(t=>{const e=r.get(t.area_id);return e?{area_id:e.area_id,label:e.name,room_type:e.room_type,floor:e.floor,x:e.x,y:e.y,w:e.w,h:e.h,windows:[...e.windows]}:{area_id:t.area_id,label:t.name,room_type:"living",floor:t.floor,x:0,y:0,w:2.5,h:2,windows:["south"]}})},s=(()=>{const e=t.currentRooms,a=Array.from(new Set(e.map(t=>t.floor))).sort((t,e)=>t-e);if(a.includes(1))return 1;const r=new Map;for(const t of e)r.set(t.floor,(r.get(t.floor)||0)+1);let i=a[0]??1,n=-1;for(const t of a){const e=r.get(t)||0;e>n&&(n=e,i=t)}return i})();let o=s,d=t.currentRooms.find(t=>t.floor===s)?.area_id||t.currentRooms[0]?.area_id||n.rooms?.[0]?.area_id||"";const l=function(){try{const t=localStorage.getItem(Wa);if(!t)return{url:"",opacity:45,community:""};const e=JSON.parse(t),a="string"==typeof e.url&&Va(e.url)?e.url:"";return{url:a,opacity:Math.max(0,Math.min(90,Number.isFinite(Number(e.opacity))?Number(e.opacity):45)),community:"string"==typeof e.community?e.community:""}}catch{return{url:"",opacity:45,community:""}}}();let c="",p="",h="",u="",m=!1;const f=document.createElement("div");f.id=Ha,f.setAttribute("role","dialog"),f.setAttribute("aria-modal","true"),f.setAttribute("aria-label","定制 3D 光影户型");const g=function(){const t="function"==typeof window.hdpGetRoot?window.hdpGetRoot():null;if(t)return t;const e=document.querySelector("hdp-v6-app");return e?.shadowRoot?e.shadowRoot.querySelector(".app")||e:document.documentElement}();if(g&&"function"==typeof getComputedStyle){const t=getComputedStyle(g);for(const e of["--hdp-modal-bg","--hdp-card-bg","--hdp-surface-card","--hdp-surface-muted","--hdp-control-bg","--hdp-text","--hdp-text-secondary","--hdp-text-muted","--hdp-border","--hdp-primary","--hdp-primary-light","--hdp-font"]){const a=t.getPropertyValue(e).trim();a&&f.style.setProperty(e,a)}}const b=e=>{document.removeEventListener("keydown",v,!0),f.remove(),e&&t.onCancel()},v=t=>{"Escape"===t.key&&(t.preventDefault(),b(!0))},y=()=>{t.onPreview({...n,rooms:n.rooms?.map(t=>({...t,windows:t.windows?[...t.windows]:[]}))})},_=()=>{const t=new Set(n.hidden_areas||[]),e=(n.rooms||[]).filter(e=>!t.has(e.area_id)),a=Array.from(new Set(e.map(t=>t.floor??1))).sort((t,e)=>t-e);a.includes(o)||(o=a[0]??1);const r=e.filter(t=>(t.floor??1)===o),s=r.find(t=>t.area_id===d)||r[0]||e[0];s&&(d=s.area_id);let g=4,b=3;for(const t of r)g=Math.max(g,t.x+t.w),b=Math.max(b,t.y+t.h);const v=88/Math.max(4,g),y=88/Math.max(3,b),_=r.map(t=>{const e=6+t.x*v,a=6+t.y*y,r=Math.max(10,t.w*v),i=Math.max(12,t.h*y),n=(t.windows||[]).length;return`<button type="button" class="s3c-room-block" data-s3c-room="${Sa(t.area_id)}" data-selected="${t.area_id===d?"true":"false"}" style="left:${e.toFixed(1)}%;top:${a.toFixed(1)}%;width:${r.toFixed(1)}%;height:${i.toFixed(1)}%;">\n        <span>${Ma(t.label||t.area_id)}</span>\n        <small>${t.w}×${t.h}m · ${n}窗</small>\n      </button>`}).join(""),x=ja.map(t=>`\n      <button type="button" class="s3c-style-btn" data-s3c-style="${t.id}" data-active="${n.style===t.id?"true":"false"}">\n        <div class="s3c-swatch" style="background:${t.swatch}"></div>\n        <span class="s3c-style-name">${t.name}</span>\n        <span class="s3c-style-desc">${t.desc}</span>\n      </button>\n    `).join(""),w=a.length>0?`<div class="s3c-row" style="margin-bottom:8px;">\n          <span style="font-size:11px;font-weight:700;color:var(--hdp-text-secondary,#4B5563);">当前编辑楼层：</span>\n          ${a.map(t=>`<button type="button" class="s3c-pill" data-s3c-edit-floor="${t}" data-active="${o===t?"true":"false"}">${Ma(oa(t))}</button>`).join("")}\n        </div>`:"",$=i.map(e=>{const a=t.has(e.area_id),r=e.virtual_hint?"<small>· 虚拟</small>":"";return`<button type="button" class="s3c-area-chip" data-s3c-toggle-area="${Sa(e.area_id)}" data-hidden="${a?"true":"false"}" title="点击切换该空间是否在 3D 户型中显示">\n        <span>${a?"✕":"✓"} ${Ma(e.name)}</span>${r}\n      </button>`}).join(""),k=Number(n.north_angle||0),A=Array.from(new Set([...Oa,...a||[]])).sort((t,e)=>t-e),M=s?`\n        <div style="font-size:13px;font-weight:800;">选中房间：${Ma(s.label||s.area_id)}</div>\n        <div class="s3c-num-grid">\n          <div class="s3c-field">\n            <span>房间类型（家具）</span>\n            <select data-s3c-room-type>\n              ${Ra.map(t=>`<option value="${t.id}"${s.room_type===t.id?" selected":""}>${t.label}</option>`).join("")}\n            </select>\n          </div>\n          <div class="s3c-field">\n            <span>所属楼层</span>\n            <select data-s3c-room-floor>\n              ${A.map(t=>`<option value="${t}"${(s.floor??1)===t?" selected":""}>${Ma(oa(t))}</option>`).join("")}\n            </select>\n          </div>\n        </div>\n        <div class="s3c-num-grid">\n          <label class="s3c-field"><span>位置 X (m)</span><input type="number" step="0.1" min="0" max="24" value="${s.x}" data-s3c-dim="x"></label>\n          <label class="s3c-field"><span>位置 Y (m)</span><input type="number" step="0.1" min="0" max="24" value="${s.y}" data-s3c-dim="y"></label>\n          <label class="s3c-field"><span>宽度 W (m)</span><input type="number" step="0.1" min="1.5" max="10" value="${s.w}" data-s3c-dim="w"></label>\n          <label class="s3c-field"><span>进深 H (m)</span><input type="number" step="0.1" min="1.5" max="10" value="${s.h}" data-s3c-dim="h"></label>\n        </div>\n        <div>\n          <div style="font-size:11px;font-weight:600;color:var(--hdp-text-secondary,#4B5563);margin-bottom:6px;">开窗墙面（影响阳光射入与窗帘）</div>\n          <div class="s3c-row">\n            ${Ua.map(t=>{const e=(s.windows||[]).includes(t.id);return`<button type="button" class="s3c-pill" data-s3c-wall="${t.id}" data-active="${e?"true":"false"}">${t.label}</button>`}).join("")}\n          </div>\n        </div>\n      `:'<div style="font-size:12px;color:var(--hdp-text-muted)">暂无可编辑房间</div>';f.innerHTML=`\n      <style>\n    #${Ha} {\n      position: fixed;\n      inset: 0;\n      z-index: 10002;\n      background: rgba(10, 15, 28, 0.56);\n      backdrop-filter: blur(10px);\n      -webkit-backdrop-filter: blur(10px);\n      display: flex;\n      align-items: center;\n      justify-content: center;\n      padding: 16px;\n      font-family: var(--hdp-font, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);\n    }\n    #${Ha} * { box-sizing: border-box; }\n    #${Ha} .s3c-dialog {\n      width: min(860px, 96vw);\n      max-height: min(86dvh, 760px);\n      display: flex;\n      flex-direction: column;\n      border-radius: 18px;\n      background: var(--hdp-modal-bg, var(--hdp-card-bg, #ffffff));\n      color: var(--hdp-text, #1A1D26);\n      border: 1px solid var(--hdp-border, rgba(0, 0, 0, 0.1));\n      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.34);\n      overflow: hidden;\n    }\n    #${Ha} .s3c-head {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 12px;\n      padding: 16px 20px;\n      border-bottom: 1px solid var(--hdp-border, rgba(0, 0, 0, 0.08));\n    }\n    #${Ha} .s3c-title {\n      font-size: 16px;\n      font-weight: 800;\n      letter-spacing: -0.02em;\n    }\n    #${Ha} .s3c-sub {\n      font-size: 12px;\n      color: var(--hdp-text-muted, #6B7280);\n      margin-top: 2px;\n    }\n    #${Ha} .s3c-close {\n      appearance: none;\n      width: 34px;\n      height: 34px;\n      border-radius: 50%;\n      border: 1px solid var(--hdp-border, rgba(0,0,0,0.1));\n      background: var(--hdp-control-bg, rgba(127,127,127,0.08));\n      color: inherit;\n      font-size: 18px;\n      cursor: pointer;\n    }\n    #${Ha} .s3c-body {\n      padding: 18px 20px;\n      overflow: auto;\n      display: grid;\n      gap: 18px;\n    }\n    #${Ha} .s3c-section-title {\n      font-size: 12px;\n      font-weight: 800;\n      text-transform: uppercase;\n      letter-spacing: 0.04em;\n      color: var(--hdp-text-secondary, #4B5563);\n      margin-bottom: 8px;\n    }\n    #${Ha} .s3c-styles {\n      display: grid;\n      grid-template-columns: repeat(4, minmax(0, 1fr));\n      gap: 10px;\n    }\n    @media (max-width: 640px) {\n      #${Ha} .s3c-styles { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n    }\n    #${Ha} .s3c-style-btn {\n      appearance: none;\n      text-align: left;\n      padding: 10px;\n      border-radius: 12px;\n      border: 1.5px solid var(--hdp-border, rgba(0,0,0,0.1));\n      background: var(--hdp-surface-card, var(--hdp-card-bg, #fff));\n      color: inherit;\n      cursor: pointer;\n      transition: all 0.16s ease;\n    }\n    #${Ha} .s3c-style-btn[data-active="true"] {\n      border-color: var(--hdp-primary, #4F6EF7);\n      box-shadow: 0 0 0 3px var(--hdp-primary-light, rgba(79,110,247,0.16));\n    }\n    #${Ha} .s3c-swatch {\n      height: 28px;\n      border-radius: 8px;\n      margin-bottom: 8px;\n      border: 1px solid rgba(127,127,127,0.18);\n    }\n    #${Ha} .s3c-style-name { font-size: 13px; font-weight: 700; display: block; }\n    #${Ha} .s3c-style-desc { font-size: 11px; color: var(--hdp-text-muted, #6B7280); display: block; margin-top: 2px; }\n    #${Ha} .s3c-row {\n      display: flex;\n      flex-wrap: wrap;\n      align-items: center;\n      gap: 10px;\n    }\n    #${Ha} .s3c-compass-box {\n      display: flex;\n      flex-wrap: wrap;\n      align-items: center;\n      gap: 12px;\n      padding: 12px 14px;\n      border-radius: 12px;\n      border: 1px solid var(--hdp-border, rgba(0,0,0,0.1));\n      background: var(--hdp-surface-muted, rgba(127,127,127,0.06));\n    }\n    #${Ha} .s3c-compass-dial {\n      width: 44px;\n      height: 44px;\n      border-radius: 50%;\n      border: 1.5px solid var(--hdp-primary, #4F6EF7);\n      position: relative;\n      display: flex;\n      align-items: center;\n      justify-content: center;\n      font-size: 10px;\n      font-weight: 800;\n      color: var(--hdp-primary, #4F6EF7);\n      flex-shrink: 0;\n    }\n    #${Ha} .s3c-compass-needle {\n      position: absolute;\n      inset: 4px;\n      display: flex;\n      justify-content: center;\n      pointer-events: none;\n    }\n    #${Ha} .s3c-compass-needle::before {\n      content: 'N';\n      font-size: 9px;\n      line-height: 1;\n      color: #EF4444;\n      font-weight: 900;\n    }\n    #${Ha} .s3c-pill {\n      appearance: none;\n      padding: 6px 11px;\n      border-radius: 999px;\n      border: 1px solid var(--hdp-border, rgba(0,0,0,0.12));\n      background: var(--hdp-surface-card, var(--hdp-card-bg, #fff));\n      color: inherit;\n      font: inherit;\n      font-size: 12px;\n      font-weight: 600;\n      cursor: pointer;\n    }\n    #${Ha} .s3c-pill[data-active="true"] {\n      background: var(--hdp-primary, #4F6EF7);\n      border-color: var(--hdp-primary, #4F6EF7);\n      color: #fff;\n    }\n    #${Ha} .s3c-editor-grid {\n      display: grid;\n      grid-template-columns: minmax(0, 1.25fr) minmax(240px, 1fr);\n      gap: 14px;\n    }\n    @media (max-width: 720px) {\n      #${Ha} .s3c-editor-grid { grid-template-columns: 1fr; }\n    }\n    #${Ha} .s3c-underlay-panel {\n      display: grid;\n      gap: 8px;\n      padding: 10px 12px;\n      margin-bottom: 10px;\n      border-radius: 12px;\n      border: 1px solid var(--hdp-border, rgba(0,0,0,0.1));\n      background: var(--hdp-surface-muted, rgba(127,127,127,0.05));\n    }\n    #${Ha} .s3c-underlay-row {\n      display: flex;\n      flex-wrap: wrap;\n      align-items: center;\n      gap: 8px;\n    }\n    #${Ha} .s3c-input {\n      flex: 1 1 200px;\n      min-width: 0;\n      padding: 7px 10px;\n      border-radius: 9px;\n      border: 1px solid var(--hdp-border, rgba(0,0,0,0.15));\n      background: var(--hdp-surface-card, var(--hdp-card-bg, #fff));\n      color: inherit;\n      font: inherit;\n      font-size: 12px;\n    }\n    #${Ha} .s3c-file-label {\n      display: inline-flex;\n      align-items: center;\n      justify-content: center;\n      gap: 4px;\n      padding: 6px 11px;\n      border-radius: 999px;\n      border: 1px solid var(--hdp-border, rgba(0,0,0,0.14));\n      background: var(--hdp-surface-card, var(--hdp-card-bg, #fff));\n      color: inherit;\n      font-size: 12px;\n      font-weight: 600;\n      cursor: pointer;\n      white-space: nowrap;\n    }\n    #${Ha} .s3c-file-label input[type="file"] {\n      display: none;\n    }\n    #${Ha} .s3c-underlay-note {\n      font-size: 11px;\n      line-height: 1.45;\n      color: var(--hdp-text-muted, #6B7280);\n    }\n    #${Ha} .s3c-pill--accent {\n      background: color-mix(in srgb, var(--hdp-primary, #4F6EF7) 14%, transparent);\n      border-color: color-mix(in srgb, var(--hdp-primary, #4F6EF7) 42%, transparent);\n      color: var(--hdp-primary, #4F6EF7);\n    }\n    #${Ha} .s3c-json-area {\n      width: 100%;\n      min-height: 92px;\n      padding: 8px 10px;\n      border-radius: 9px;\n      border: 1px solid var(--hdp-border, rgba(0,0,0,0.15));\n      background: var(--hdp-surface-card, var(--hdp-card-bg, #fff));\n      color: inherit;\n      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;\n      font-size: 11px;\n      line-height: 1.45;\n      resize: vertical;\n    }\n    #${Ha} .s3c-area-grid {\n      display: flex;\n      flex-wrap: wrap;\n      gap: 6px;\n    }\n    #${Ha} .s3c-area-chip {\n      appearance: none;\n      display: inline-flex;\n      align-items: center;\n      gap: 5px;\n      padding: 5px 10px;\n      border-radius: 999px;\n      border: 1px solid var(--hdp-border, rgba(0,0,0,0.14));\n      background: var(--hdp-surface-card, var(--hdp-card-bg, #fff));\n      color: inherit;\n      font: inherit;\n      font-size: 11.5px;\n      font-weight: 600;\n      cursor: pointer;\n    }\n    #${Ha} .s3c-area-chip[data-hidden="true"] {\n      opacity: 0.48;\n      text-decoration: line-through;\n      border-style: dashed;\n    }\n    #${Ha} .s3c-area-chip small {\n      font-size: 10px;\n      color: var(--hdp-text-muted, #6B7280);\n    }\n    #${Ha} .s3c-underlay-img {\n      position: absolute;\n      inset: 0;\n      width: 100%;\n      height: 100%;\n      object-fit: contain;\n      pointer-events: none;\n      z-index: 0;\n    }\n    #${Ha} .s3c-plan-canvas {\n      position: relative;\n      min-height: 260px;\n      border-radius: 12px;\n      border: 1px solid var(--hdp-border, rgba(0,0,0,0.1));\n      background:\n        linear-gradient(to right, rgba(127,127,127,0.08) 1px, transparent 1px),\n        linear-gradient(to bottom, rgba(127,127,127,0.08) 1px, transparent 1px),\n        var(--hdp-surface-muted, rgba(127,127,127,0.05));\n      background-size: 24px 24px;\n      overflow: hidden;\n      padding: 12px;\n    }\n    #${Ha} .s3c-room-block {\n      position: absolute;\n      z-index: 1;\n      border-radius: 8px;\n      border: 1.5px solid var(--hdp-border, rgba(79,110,247,0.28));\n      background: var(--hdp-surface-card, rgba(255,255,255,0.9));\n      color: inherit;\n      font: inherit;\n      font-size: 11px;\n      font-weight: 700;\n      display: flex;\n      flex-direction: column;\n      align-items: center;\n      justify-content: center;\n      cursor: pointer;\n      padding: 4px;\n      text-align: center;\n      transition: border-color 0.14s ease, box-shadow 0.14s ease, background 0.14s ease;\n    }\n    #${Ha} .s3c-plan-canvas[data-has-underlay="true"] .s3c-room-block {\n      background: color-mix(in srgb, var(--hdp-surface-card, #ffffff) 62%, transparent);\n      border-color: color-mix(in srgb, var(--hdp-primary, #4F6EF7) 68%, transparent);\n      backdrop-filter: blur(2px);\n    }\n    #${Ha} .s3c-room-block[data-selected="true"] {\n      border-color: var(--hdp-primary, #4F6EF7);\n      box-shadow: 0 0 0 3px var(--hdp-primary-light, rgba(79,110,247,0.2));\n      z-index: 2;\n    }\n    #${Ha} .s3c-room-block small {\n      font-size: 10px;\n      font-weight: 500;\n      color: var(--hdp-text-muted, #6B7280);\n    }\n    #${Ha} .s3c-inspector {\n      padding: 12px;\n      border-radius: 12px;\n      border: 1px solid var(--hdp-border, rgba(0,0,0,0.1));\n      background: var(--hdp-surface-muted, rgba(127,127,127,0.05));\n      display: grid;\n      gap: 10px;\n      align-content: start;\n    }\n    #${Ha} .s3c-num-grid {\n      display: grid;\n      grid-template-columns: repeat(2, minmax(0, 1fr));\n      gap: 8px;\n    }\n    #${Ha} .s3c-field {\n      display: flex;\n      flex-direction: column;\n      gap: 4px;\n      font-size: 11px;\n      font-weight: 600;\n      color: var(--hdp-text-secondary, #4B5563);\n    }\n    #${Ha} .s3c-field input,\n    #${Ha} .s3c-field select {\n      width: 100%;\n      padding: 6px 8px;\n      border-radius: 8px;\n      border: 1px solid var(--hdp-border, rgba(0,0,0,0.15));\n      background: var(--hdp-surface-card, var(--hdp-card-bg, #fff));\n      color: inherit;\n      font: inherit;\n      font-size: 12px;\n    }\n    #${Ha} .s3c-foot {\n      display: flex;\n      flex-wrap: wrap;\n      align-items: center;\n      justify-content: space-between;\n      gap: 10px;\n      padding: 14px 20px;\n      border-top: 1px solid var(--hdp-border, rgba(0,0,0,0.08));\n    }\n    #${Ha} .s3c-btn {\n      appearance: none;\n      padding: 9px 16px;\n      border-radius: 10px;\n      border: 1px solid var(--hdp-border, rgba(0,0,0,0.14));\n      background: var(--hdp-control-bg, transparent);\n      color: inherit;\n      font: inherit;\n      font-size: 13px;\n      font-weight: 700;\n      cursor: pointer;\n    }\n    #${Ha} .s3c-btn--primary {\n      background: var(--hdp-primary, #4F6EF7);\n      border-color: var(--hdp-primary, #4F6EF7);\n      color: #fff;\n    }\n  </style>\n      <div class="s3c-dialog">\n        <div class="s3c-head">\n          <div>\n            <div class="s3c-title">千人千面 · 定制 3D 光影户型</div>\n            <div class="s3c-sub">实时预览风格、罗盘朝向与房间开窗，保存后同步至 Lovelace 与分享码</div>\n          </div>\n          <button type="button" class="s3c-close" data-s3c-action="cancel" aria-label="关闭定制窗口">×</button>\n        </div>\n        <div class="s3c-body">\n          <div>\n            <div class="s3c-section-title">1. 美术风格</div>\n            <div class="s3c-styles">${x}</div>\n          </div>\n          <div>\n            <div class="s3c-section-title">2. 房屋朝向罗盘（校准真实太阳入射角）</div>\n            <div class="s3c-compass-box">\n              <div class="s3c-compass-dial">\n                <span class="s3c-compass-needle" style="transform:rotate(${k}deg)"></span>\n                <span>${k}°</span>\n              </div>\n              <input type="range" min="0" max="355" step="5" value="${k}" data-s3c-north style="flex:1;min-width:140px;accent-color:var(--hdp-primary,#4F6EF7);">\n              <div class="s3c-row">\n                ${[{deg:0,label:"坐北朝南"},{deg:90,label:"坐西朝东"},{deg:180,label:"坐南朝北"},{deg:270,label:"坐东朝西"}].map(t=>`<button type="button" class="s3c-pill" data-s3c-north-preset="${t.deg}" data-active="${k===t.deg?"true":"false"}">${t.label}</button>`).join("")}\n              </div>\n            </div>\n          </div>\n          <div>\n            <div class="s3c-section-title">3. 可视化户型编排（支持小区搜索、底图描图、自动识别生成布局与多楼层）</div>\n            <div class="s3c-underlay-panel">\n              <div class="s3c-underlay-row">\n                <input\n                  type="search"\n                  class="s3c-input"\n                  data-s3c-community\n                  placeholder="输入小区名/户型，如：万科翡翠公园 3室2厅"\n                  value="${Sa(l.community)}"\n                >\n                <button type="button" class="s3c-pill" data-s3c-search="baidu">百度图片</button>\n                <button type="button" class="s3c-pill" data-s3c-search="bing">必应图片</button>\n                <button type="button" class="s3c-pill" data-s3c-search="ke">贝壳找房</button>\n              </div>\n              <div class="s3c-underlay-row">\n                <label class="s3c-file-label">\n                  导入本地户型图\n                  <input type="file" accept="image/*" data-s3c-underlay-file>\n                </label>\n                <input\n                  type="url"\n                  class="s3c-input"\n                  data-s3c-underlay-url\n                  placeholder="或粘贴图片链接（https:// 或 /local/...）"\n                  value="${Sa(l.url.startsWith("data:")?"":l.url)}"\n                >\n                <label class="s3c-underlay-row" style="gap:6px;font-size:11px;font-weight:600;color:var(--hdp-text-secondary,#4B5563);">\n                  <span>透明度</span>\n                  <input type="range" min="0" max="90" step="5" value="${l.opacity}" data-s3c-underlay-opacity style="width:76px;accent-color:var(--hdp-primary,#4F6EF7);">\n                  <span data-s3c-underlay-opacity-val style="min-width:28px;font-variant-numeric:tabular-nums;">${l.opacity}%</span>\n                </label>\n                ${l.url?`<button type="button" class="s3c-pill s3c-pill--accent" data-s3c-detect-rooms${m?" disabled":""}>${m?"识别中…":"✦ 从底图生成布局"}</button>`:""}\n                ${l.url?'<button type="button" class="s3c-pill" data-s3c-underlay-clear>清除底图</button>':""}\n              </div>\n              ${c?`<div class="s3c-underlay-note">${Ma(c)}</div>`:""}\n            </div>\n            ${w}\n            <div class="s3c-editor-grid">\n              <div class="s3c-plan-canvas" data-has-underlay="${l.url?"true":"false"}">\n                ${l.url?`<img class="s3c-underlay-img" src="${Sa(l.url)}" alt="户型底图" style="opacity:${(l.opacity/100).toFixed(2)};">`:""}\n                ${_}\n              </div>\n              <div class="s3c-inspector">${M}</div>\n            </div>\n            <div class="s3c-underlay-panel" style="margin-top:10px;margin-bottom:0;">\n              <div class="s3c-underlay-row" style="justify-content:space-between;">\n                <span style="font-size:12px;font-weight:700;">AI 读图生成精确户型 / JSON 导入导出</span>\n                <div class="s3c-underlay-row" style="gap:6px;">\n                  <button type="button" class="s3c-pill s3c-pill--accent" data-s3c-copy-ai-prompt>✦ 复制 AI 读图提示词</button>\n                  <button type="button" class="s3c-pill" data-s3c-export-json>导出当前 JSON</button>\n                  <button type="button" class="s3c-pill" data-s3c-import-json>导入并预览</button>\n                </div>\n              </div>\n              <textarea\n                class="s3c-json-area"\n                data-s3c-json-input\n                placeholder="将 AI 识别户型图返回的 JSON（支持直接粘贴 json 代码块）粘贴到此，点击「导入并预览」即可 1:1 还原比例与朝向…"\n              >${Ma(u)}</textarea>\n              <div class="s3c-underlay-note">${Ma(h||"推荐：复制提示词后与 CAD / 贝壳户型图一并发给 Gemini、ChatGPT 或豆包，无需裁剪修图即可生成精确房间比例。")}</div>\n            </div>\n          </div>\n          <div>\n            <div class="s3c-row" style="justify-content:space-between;margin-bottom:8px;">\n              <div class="s3c-section-title" style="margin-bottom:0;">4. 空间显示（可隐藏机柜/弱电等虚拟空间）</div>\n              <button type="button" class="s3c-pill" data-s3c-auto-hide-virtual>一键隐藏虚拟空间</button>\n            </div>\n            <div class="s3c-area-grid">${$}</div>\n          </div>\n          <div>\n            <div class="s3c-section-title">5. 第三方 3D 户型模型（可选，支持 .glb 二进制格式）</div>\n            <div class="s3c-underlay-panel" style="margin-bottom:0;">\n              <div class="s3c-underlay-row">\n                <label class="s3c-file-label">\n                  本地预览 .glb\n                  <input type="file" accept=".glb,model/gltf-binary" data-s3c-glb-file>\n                </label>\n                <input\n                  type="url"\n                  class="s3c-input"\n                  data-s3c-glb-url\n                  placeholder="填写持久化模型路径（如 /local/home.glb 或 https://...）"\n                  value="${Sa(n.custom_model_url||"")}"\n                >\n                ${n.custom_model_url?'<button type="button" class="s3c-pill" data-s3c-glb-clear>恢复程序户型</button>':""}\n              </div>\n              <div class="s3c-underlay-note">${Ma(p||"支持 Sweet Home 3D / Blender / 酷家乐导出的 glTF 2.0 (.glb) 文件；加载后自动接收实时太阳光影与房间灯光。")}</div>\n            </div>\n          </div>\n          <div>\n            <div class="s3c-section-title">6. 默认视角与显示项</div>\n            <div class="s3c-row">\n              ${[{id:"iso",label:"斜45° 沙盘"},{id:"top",label:"俯视平面"},{id:"low",label:"低角沉浸"}].map(t=>`<button type="button" class="s3c-pill" data-s3c-cam="${t.id}" data-active="${n.camera_preset===t.id?"true":"false"}">${t.label}</button>`).join("")}\n              <button type="button" class="s3c-pill" data-s3c-toggle="show_labels" data-active="${!1!==n.show_labels?"true":"false"}">房间浮动标签</button>\n              <button type="button" class="s3c-pill" data-s3c-toggle="show_time_scrubber" data-active="${!1!==n.show_time_scrubber?"true":"false"}">24h 光影时间轴</button>\n            </div>\n          </div>\n        </div>\n        <div class="s3c-foot">\n          <button type="button" class="s3c-btn" data-s3c-action="reset">恢复自动户型</button>\n          <div class="s3c-row">\n            <button type="button" class="s3c-btn" data-s3c-action="cancel">取消</button>\n            <button type="button" class="s3c-btn s3c-btn--primary" data-s3c-action="save">保存并应用</button>\n          </div>\n        </div>\n      </div>\n    `};f.addEventListener("click",e=>{const a=e.target;if(!a)return;if(a===f)return void b(!0);const r=a.closest("[data-s3c-action]");if(r){const e=r.getAttribute("data-s3c-action");if("cancel"===e)b(!0);else if("save"===e)t.onSave({...n,rooms:n.rooms?.map(t=>({...t,windows:t.windows?[...t.windows]:[]}))}),b(!1);else if("reset"===e){const e=t.onResetAuto();n.style=e.style||"architectural",n.north_angle=e.north_angle||0,n.camera_preset=e.camera_preset||"iso",n.show_labels=!1!==e.show_labels,n.show_time_scrubber=!1!==e.show_time_scrubber,n.hidden_areas=[],n.custom_model_url="",n.rooms=e.rooms?e.rooms.map(t=>({...t,windows:t.windows?[...t.windows]:[]})):void 0,p="",_(),y()}return}const s=a.closest("[data-s3c-edit-floor]");if(s){o=Number(s.getAttribute("data-s3c-edit-floor")||1);const t=(n.rooms||[]).find(t=>!(n.hidden_areas||[]).includes(t.area_id)&&(t.floor??1)===o);return t&&(d=t.area_id),void _()}const g=a.closest("[data-s3c-toggle-area]");if(g){const t=g.getAttribute("data-s3c-toggle-area")||"",e=new Set(n.hidden_areas||[]);return e.has(t)?e.delete(t):e.size<i.length-1&&e.add(t),n.hidden_areas=Array.from(e),_(),void y()}if(a.closest("[data-s3c-auto-hide-virtual]")){const t=new Set(n.hidden_areas||[]);for(const e of i)(e.virtual_hint||na(e.name,e.area_id))&&t.size<i.length-1&&t.add(e.area_id);return n.hidden_areas=Array.from(t),_(),void y()}if(a.closest("[data-s3c-detect-rooms]")&&l.url&&!m)return m=!0,c="正在分析户型图墙体与封闭空间…",_(),void Ea(l.url).then(t=>{if(m=!1,t.error||!t.rooms.length)return c=t.error||"未能从该图片识别出封闭房间。",void _();const e=function(t,e,a){if(!e.rooms.length)return{nextRooms:t,matchedCount:0,detectedCount:0};const r=t=>"living"===t?6:"bedroom"===t?5:"kitchen"===t?4:"study"===t?3:"balcony"===t?2:"hallway"===t?1:0,i=t.map((t,e)=>({r:t,idx:e})).filter(({r:t})=>void 0===a||(t.floor??1)===a).sort((t,e)=>r(e.r.room_type)-r(t.r.room_type)),n=t.map(t=>({...t,windows:t.windows?[...t.windows]:[]})),s=Math.min(i.length,e.rooms.length);for(let t=0;t<s;t++){const a=e.rooms[t],r=i[t].idx,s=Math.max(0,Math.min(20,Na(a.nx*e.widthMeters))),o=Math.max(0,Math.min(20,Na(a.ny*e.heightMeters))),d=Math.max(1.5,Math.min(10,Na(a.nw*e.widthMeters))),l=Math.max(1.5,Math.min(10,Na(a.nh*e.heightMeters))),c=[];a.ny+a.nh>.86&&c.push("south"),a.ny<.14&&c.push("north"),a.nx+a.nw>.86&&c.push("east"),a.nx<.14&&c.push("west"),n[r]={...n[r],x:s,y:o,w:d,h:l,windows:c.length?c:n[r].windows}}return{nextRooms:n,matchedCount:s,detectedCount:e.rooms.length}}(n.rooms||[],t,o);n.rooms=e.nextRooms,c=`已识别 ${e.detectedCount} 个空间，并自动对齐当前楼层 ${e.matchedCount} 个房间（可继续手动微调位置与窗户）。`,_(),y()});if(a.closest("[data-s3c-glb-clear]"))return n.custom_model_url="",p="已恢复为程序化 3D 光影户型。",t.onCustomModelParsed?.(null,""),_(),void y();if(a.closest("[data-s3c-copy-ai-prompt]")){const t=function(t,e){const a=t.map(t=>{const e=oa(t.floor),a=t.virtual_hint?"（疑似虚拟空间，如不在户型图内可放入 hidden_areas）":"";return`- \`${t.area_id}\` — ${t.name}（默认楼层: ${t.floor} / ${e}）${a}`});return["请根据我上传的户型图，为 Home Assistant 的 **Hass Dashboard Pro 3D 光影户型** 生成精确比例的 JSON 布局配置。","","## 我家 HA 里的真实区域清单（请只使用下列 `area_id`）",...a,"","## 坐标与输出规则","1. **直接读取图中的真实毫米/米尺寸**（如 `13440 × 11520 mm` 即 `13.4 × 11.5 m`），单位统一换算为 **米（保留 1 位小数）**。","2. **坐标系**：左上角为原点 `(x=0, y=0)`，`x` 向右递增，`y` 向下递增；相邻房间边界尽量首尾相接、不要重叠。","3. **只输出一段合法的纯 JSON**（不要写解释文字，也不要加注释）。格式如下：","```json","{",'  "north_angle": 0,','  "hidden_areas": ["可选：不在户型图中的虚拟区域 area_id，例如机柜"],','  "rooms": [',"    {",'      "area_id": "真实 area_id",','      "label": "房间中文名",','      "room_type": "living | bedroom | study | kitchen | bathroom | balcony | hallway",','      "floor": 1,','      "x": 0,','      "y": 0,','      "w": 3.4,','      "h": 2.6,','      "windows": ["north", "south", "east", "west"]',"    }","  ]","}","```","4. "+(void 0!==e?`当前优先还原楼层 \`${e}\`（${oa(e)}）；如图片包含其他楼层，请同时标注对应 \`floor\` 数值（地下室填 \`-1\`/\`-2\`，二楼填 \`2\`）。`:"单层户型 `floor` 填 `1`；地下室/地库填 `-1`/`-2`，复式二楼填 `2`，三楼/阁楼填 `3`。"),"5. `windows` 只填真正面向室外/采光面的墙（`north` 上、`south` 下、`west` 左、`east` 右），内部共用墙不要加窗。","6. `north_angle`：`0` 表示图上方为北（坐北朝南），`180` 表示图上方为南，可根据图中指北针填写（默认 `0`）。","7. 若某个 HA 区域在图片中是合并大空间（例如客餐厅一体），请合理按比例拆分为相邻的两个矩形。"].join("\n")}(i,o);return h="提示词已生成：请连同户型图发给多模态 AI（Gemini / ChatGPT / 豆包等），再把返回的 JSON 粘贴到上方并点击「导入并预览」。",navigator.clipboard&&"function"==typeof navigator.clipboard.writeText?navigator.clipboard.writeText(t).then(()=>{h="已复制 AI 读图提示词！请连同户型图发给多模态 AI，再把返回的 JSON 粘贴到上方点击「导入并预览」。";const t=f.querySelector("[data-s3c-json-input]")?.nextElementSibling;t&&(t.textContent=h)}).catch(()=>{u=t,h="当前环境无法自动写入剪贴板，已填入文本框，请全选复制（Ctrl+C）。",_()}):(u=t,h="已将提示词填入文本框，请全选复制（Ctrl+C）。"),void _()}if(a.closest("[data-s3c-export-json]"))return u=function(t){const e={style:t.style||"architectural",north_angle:Number(t.north_angle||0),hidden_areas:t.hidden_areas||[],rooms:(t.rooms||[]).map(t=>({area_id:t.area_id,label:t.label,room_type:t.room_type,floor:t.floor??1,x:t.x,y:t.y,w:t.w,h:t.h,windows:t.windows||[]}))};return JSON.stringify(e,null,2)}(n),h="已导出当前户型配置 JSON（含朝向、隐藏空间与全部房间坐标）。",navigator.clipboard&&"function"==typeof navigator.clipboard.writeText&&navigator.clipboard.writeText(u).then(()=>{h="已导出并复制当前户型 JSON 到剪贴板，可用于备份或分享。";const t=f.querySelector("[data-s3c-json-input]")?.nextElementSibling;t&&(t.textContent=h)}).catch(()=>{}),void _();if(a.closest("[data-s3c-import-json]")){const t=f.querySelector("[data-s3c-json-input]");u=t?.value??u;const e=Ca(u,i.map(t=>t.area_id));if(!e.ok||!e.config)return h=e.error||"导入失败，请检查 JSON 格式。",void _();const a=e.config;if(a.style&&(n.style=a.style),void 0!==a.north_angle&&(n.north_angle=a.north_angle),void 0!==a.hidden_areas){const t=new Set(i.map(t=>t.area_id));n.hidden_areas=a.hidden_areas.filter(e=>t.has(e))}if(a.rooms&&a.rooms.length){const t=new Map(a.rooms.map(t=>[t.area_id,t]));n.rooms=(n.rooms||[]).map(e=>{const a=t.get(e.area_id);return a?{...e,label:a.label||e.label,room_type:a.room_type||e.room_type,floor:void 0!==a.floor?a.floor:e.floor,x:a.x,y:a.y,w:a.w,h:a.h,windows:void 0!==a.windows?[...a.windows]:e.windows}:e})}const r=e.unmatchedIds.length?`（已忽略 ${e.unmatchedIds.length} 个未匹配区域：${e.unmatchedIds.slice(0,3).join(", ")}）`:"";return h=`已导入并实时预览 ${e.matchedCount} 个房间${r}。确认无误后点击右下角「保存并应用」。`,_(),void y()}const v=a.closest("[data-s3c-style]");if(v)return n.style=v.getAttribute("data-s3c-style"),_(),void y();const x=a.closest("[data-s3c-north-preset]");if(x)return n.north_angle=Number(x.getAttribute("data-s3c-north-preset")||0),_(),void y();const w=a.closest("[data-s3c-cam]");if(w)return n.camera_preset=w.getAttribute("data-s3c-cam"),_(),void y();const $=a.closest("[data-s3c-toggle]");if($){const t=$.getAttribute("data-s3c-toggle");return n[t]=!1===n[t],_(),void y()}const k=a.closest("[data-s3c-room]");if(k)return d=k.getAttribute("data-s3c-room")||"",void _();const A=a.closest("[data-s3c-search]");if(A){const t=A.getAttribute("data-s3c-search"),e=f.querySelector("[data-s3c-community]");l.community=(e?.value||l.community).trim(),qa(l);const a=function(t,e){const a=String(e||"").trim(),r=a?`${a} 户型图`:"小区 户型图";return"baidu"===t?`https://image.baidu.com/search/index?tn=baiduimage&word=${encodeURIComponent(r)}`:"bing"===t?`https://www.bing.com/images/search?q=${encodeURIComponent(r)}`:`https://www.ke.com/xiaoqu/rs${encodeURIComponent(a||"户型")}/`}(t,l.community);return void window.open(a,"_blank","noopener,noreferrer")}if(a.closest("[data-s3c-underlay-clear]"))return l.url="",c="",qa(l),void _();const M=a.closest("[data-s3c-wall]");if(M){const t=M.getAttribute("data-s3c-wall"),e=(n.rooms||[]).find(t=>t.area_id===d);if(e){const a=new Set(e.windows||[]);a.has(t)?a.delete(t):a.add(t),e.windows=Array.from(a),_(),y()}}}),f.addEventListener("input",t=>{const e=t.target;if(e){if(e.hasAttribute("data-s3c-north")){n.north_angle=Number(e.value||0);const t=f.querySelector(".s3c-compass-dial span:last-child"),a=f.querySelector(".s3c-compass-needle");return t&&(t.textContent=`${n.north_angle}°`),a&&(a.style.transform=`rotate(${n.north_angle}deg)`),void y()}if(e.hasAttribute("data-s3c-underlay-opacity")){l.opacity=Math.max(0,Math.min(90,Number(e.value||45)));const t=f.querySelector("[data-s3c-underlay-opacity-val]");t&&(t.textContent=`${l.opacity}%`);const a=f.querySelector(".s3c-underlay-img");return a&&(a.style.opacity=(l.opacity/100).toFixed(2)),void qa(l)}e.hasAttribute("data-s3c-community")?l.community=e.value:e.hasAttribute("data-s3c-json-input")&&(u=e.value)}}),f.addEventListener("change",e=>{const a=e.target;if(!a)return;if(a.hasAttribute("data-s3c-community"))return l.community=a.value.trim(),void qa(l);if(a.hasAttribute("data-s3c-underlay-file")){const t=a.files?.[0];if(!t)return;if(!t.type.startsWith("image/"))return c="请选择图片格式的户型图（PNG / JPG / WebP 等）。",void _();const e=new FileReader;return e.onload=()=>{const a="string"==typeof e.result?e.result:"";if(!Va(a))return;l.url=a;const r=qa(l);c=r?`已加载本地底图：${t.name}（仅保存在当前浏览器 localStorage，不会增加 HA 存储负担）`:`已加载本地底图：${t.name}（图片较大，仅本次编辑有效；建议压缩或使用 /local/ 链接持久化）`,_()},void e.readAsDataURL(t)}if(a.hasAttribute("data-s3c-underlay-url")){const t=a.value.trim();return t?Va(t)?(l.url=t,c="已应用底图链接，调节透明度即可在上方对照调整房间位置与尺寸。",qa(l),void _()):(c="无效的图片链接：仅支持 https://、http:// 或 /local/... 路径。",void _()):(l.url="",c="",qa(l),void _())}if(a.hasAttribute("data-s3c-glb-file")){const e=a.files?.[0];if(!e)return;return void e.arrayBuffer().then(a=>{const r=Pa(a);t.onCustomModelParsed?.(r,e.name),p=`已预览本地模型：${e.name}（${r.triangleCount} 三角面）。如需持久保存，请上传到 HA /config/www/ 后在右侧填入 /local/... 链接。`,_()}).catch(t=>{p=`模型解析失败：${t.message}`,_()})}if(a.hasAttribute("data-s3c-glb-url")){const e=a.value.trim();return e?sa(e)?(n.custom_model_url=e,p=`已关联 3D 模型：${e}（保存后将在主卡片实时加载）。`,_(),void y()):(p="无效的模型路径：仅支持 /local/... 或 https://... / http://...",void _()):(n.custom_model_url="",p="",t.onCustomModelParsed?.(null,""),_(),void y())}const r=(n.rooms||[]).find(t=>t.area_id===d);if(!r)return;if(a.hasAttribute("data-s3c-room-type"))return r.room_type=a.value,_(),void y();if(a.hasAttribute("data-s3c-room-floor")){const t=Math.max(-5,Math.min(20,Math.round(Number(a.value))));return void(Number.isFinite(t)&&(r.floor=t,o=t,_(),y()))}const i=a.getAttribute("data-s3c-dim");if(i){const t=Number(a.value);Number.isFinite(t)&&(r[i]="w"===i||"h"===i?Math.max(1.5,Math.min(10,Math.round(10*t)/10)):Math.max(0,Math.min(24,Math.round(10*t)/10)),_(),y())}}),_(),document.body.appendChild(f),document.addEventListener("keydown",v,!0)}function Ja(){const t=new Float32Array(16);return t[0]=t[5]=t[10]=t[15]=1,t}function Ga(t,e){const a=new Float32Array(16);for(let r=0;r<4;r++){const i=e[4*r],n=e[4*r+1],s=e[4*r+2],o=e[4*r+3];a[4*r]=t[0]*i+t[4]*n+t[8]*s+t[12]*o,a[4*r+1]=t[1]*i+t[5]*n+t[9]*s+t[13]*o,a[4*r+2]=t[2]*i+t[6]*n+t[10]*s+t[14]*o,a[4*r+3]=t[3]*i+t[7]*n+t[11]*s+t[15]*o}return a}function Ka(t,e,a){let r=t[0]-e[0],i=t[1]-e[1],n=t[2]-e[2],s=Math.hypot(r,i,n)||1;r/=s,i/=s,n/=s;let o=a[1]*n-a[2]*i,d=a[2]*r-a[0]*n,l=a[0]*i-a[1]*r;s=Math.hypot(o,d,l),s<1e-5?(o=1,d=0,l=0):(o/=s,d/=s,l/=s);const c=i*l-n*d,p=n*o-r*l,h=r*d-i*o,u=Ja();return u[0]=o,u[1]=c,u[2]=r,u[3]=0,u[4]=d,u[5]=p,u[6]=i,u[7]=0,u[8]=l,u[9]=h,u[10]=n,u[11]=0,u[12]=-(o*t[0]+d*t[1]+l*t[2]),u[13]=-(c*t[0]+p*t[1]+h*t[2]),u[14]=-(r*t[0]+i*t[1]+n*t[2]),u[15]=1,u}function Ya(t,e,a,r,i,n){const s=r[0]*t+r[4]*e+r[8]*a+r[12],o=r[1]*t+r[5]*e+r[9]*a+r[13],d=r[2]*t+r[6]*e+r[10]*a+r[14],l=r[3]*t+r[7]*e+r[11]*a+r[15];if(l<=.001)return{x:-9999,y:-9999,visible:!1,ndcZ:2};const c=d/l;return{x:(.5*(s/l)+.5)*i,y:(.5-.5*(o/l))*n,visible:c>=-1&&c<=1,ndcZ:c}}const Qa={architectural:{plinth:[.8,.82,.86],floor:[.87,.84,.79],floorAlt:[.83,.85,.87],wall:[.95,.94,.92],wallCap:[.99,.99,.98],frame:[.32,.36,.42],curtain:[.92,.9,.86],sofa:[.4,.45,.54],wood:[.68,.55,.41],bedding:[.93,.94,.97],rug:[.78,.76,.73],accent:[.31,.43,.97],glass:[.62,.82,.98,.3]},nordic_warm:{plinth:[.78,.73,.66],floor:[.78,.65,.49],floorAlt:[.84,.8,.74],wall:[.96,.93,.88],wallCap:[.99,.97,.93],frame:[.46,.35,.26],curtain:[.95,.91,.84],sofa:[.74,.58,.48],wood:[.58,.42,.28],bedding:[.96,.92,.87],rug:[.86,.79,.7],accent:[.82,.47,.24],glass:[.72,.85,.94,.28]},midnight_glass:{plinth:[.11,.14,.2],floor:[.19,.22,.29],floorAlt:[.16,.2,.26],wall:[.27,.31,.4],wallCap:[.46,.55,.72],frame:[.14,.17,.24],curtain:[.38,.42,.52],sofa:[.32,.38,.5],wood:[.44,.34,.26],bedding:[.42,.47,.58],rug:[.24,.28,.37],accent:[.38,.65,.98],glass:[.35,.68,.98,.4],skyTint:["#090E1A","#172033"]},blueprint_cad:{plinth:[.06,.13,.27],floor:[.09,.2,.38],floorAlt:[.08,.17,.33],wall:[.15,.33,.58],wallCap:[.46,.86,1],frame:[.35,.78,.98],curtain:[.24,.54,.82],sofa:[.19,.42,.68],wood:[.22,.48,.76],bedding:[.28,.58,.86],rug:[.12,.27,.48],accent:[.36,.9,1],glass:[.4,.88,1,.38],skyTint:["#071326","#102A4C"]}};class Za{constructor(){this.data=[]}pushQuad(t,e,a,r,i,n,s=0){this.pushVert(t,i,n,s),this.pushVert(e,i,n,s),this.pushVert(a,i,n,s),this.pushVert(t,i,n,s),this.pushVert(a,i,n,s),this.pushVert(r,i,n,s)}pushVert(t,e,a,r){this.data.push(t[0],t[1],t[2],e[0],e[1],e[2],a[0],a[1],a[2],r)}pushBox(t,e,a,r,i,n,s,o=0,d){if(r<=t||i<=e||n<=a)return;const l=d||s;this.pushQuad([t,i,n],[r,i,n],[r,i,a],[t,i,a],[0,1,0],l,o),this.pushQuad([t,e,a],[r,e,a],[r,e,n],[t,e,n],[0,-1,0],s,o),this.pushQuad([t,e,n],[r,e,n],[r,i,n],[t,i,n],[0,0,1],s,o),this.pushQuad([r,e,a],[t,e,a],[t,i,a],[r,i,a],[0,0,-1],s,o),this.pushQuad([r,e,n],[r,e,a],[r,i,a],[r,i,n],[1,0,0],s,o),this.pushQuad([t,e,a],[t,e,n],[t,i,n],[t,i,a],[-1,0,0],s,o)}pushRotatedFlatBox(t,e,a,r,i,n,s,o,d=0){const l=Math.cos(s),c=Math.sin(s),p=r/2,h=i/2,u=n/2,m=(r,i,n)=>[t+r*l-i*c,e+n,a+r*c+i*l],f=m(-p,-h,u),g=m(p,-h,u),b=m(p,h,u),v=m(-p,h,u),y=m(-p,-h,-u),_=m(p,-h,-u),x=m(p,h,-u),w=m(-p,h,-u);this.pushQuad(v,b,g,f,[0,1,0],o,d),this.pushQuad(y,_,x,w,[0,-1,0],o,d),this.pushQuad(w,x,b,v,[-c,0,l],o,d),this.pushQuad(_,y,f,g,[c,0,-l],o,d),this.pushQuad(x,_,g,b,[l,0,c],o,d),this.pushQuad(y,w,v,f,[-l,0,-c],o,d)}get vertexCount(){return this.data.length/10}}const tr=12;function er(t,e){const a=Math.max(e.width,e.depth,3.6),r=(e.minX+e.maxX)/2,i=(e.minY+e.maxY)/2;return"top"===t?{yaw:.001,pitch:1.42,distance:1.5*a,targetX:r,targetZ:i}:"low"===t?{yaw:.56,pitch:.48,distance:1.38*a,targetX:r,targetZ:i-.1}:{yaw:.64,pitch:.78,distance:1.44*a,targetX:r,targetZ:i-.06}}class ar{constructor(t){this.gl=null,this.ctx2d=null,this.width=640,this.height=380,this.dpr=1,this.mainProg=null,this.shadowProg=null,this.shadowFbo=null,this.shadowTex=null,this.opaqueVao=null,this.opaqueVbo=null,this.transVao=null,this.transVbo=null,this.lastViewProj=Ja(),this.lastInvViewProj=null,this.canvas=t;const e=this.tryInitWebGL2(t);e?(this.gl=e,this.backend="webgl2"):(this.ctx2d=t.getContext("2d"),this.backend="canvas2d")}tryInitWebGL2(t){try{const e=t.getContext("webgl2",{antialias:!0,alpha:!0,powerPreference:"low-power",preserveDrawingBuffer:!1});if(!e)return null;const a=this.createProgram(e,"#version 300 es\nprecision highp float;\nlayout(location = 0) in vec3 aPos;\nlayout(location = 1) in vec3 aNormal;\nlayout(location = 2) in vec3 aColor;\nlayout(location = 3) in float aMeta;\n\nuniform mat4 uViewProj;\nuniform mat4 uLightVP;\n\nout vec3 vWorldPos;\nout vec3 vNormal;\nout vec3 vColor;\nout float vMeta;\nout vec4 vShadowCoord;\n\nvoid main() {\n  vWorldPos = aPos;\n  vNormal = aNormal;\n  vColor = aColor;\n  vMeta = aMeta;\n  vShadowCoord = uLightVP * vec4(aPos, 1.0);\n  gl_Position = uViewProj * vec4(aPos, 1.0);\n}","#version 300 es\nprecision highp float;\n\nin vec3 vWorldPos;\nin vec3 vNormal;\nin vec3 vColor;\nin float vMeta;\nin vec4 vShadowCoord;\n\nuniform vec3 uCameraPos;\nuniform vec3 uSunDir;\nuniform vec3 uSunColor;\nuniform float uSunIntensity;\nuniform vec3 uAmbientTop;\nuniform vec3 uAmbientBottom;\nuniform sampler2D uShadowMap;\nuniform float uShadowEnabled;\nuniform float uTransparentPass;\nuniform float uIsBlueprint;\nuniform int uLightCount;\nuniform vec4 uLightPosInt[12];\nuniform vec4 uLightColor[12];\nuniform vec4 uLightBounds[12];\n\nout vec4 fragColor;\n\nfloat computeShadow(vec4 sc, vec3 N, vec3 L) {\n  if (uShadowEnabled < 0.5) return 1.0;\n  vec3 proj = sc.xyz / max(sc.w, 0.0001);\n  proj = proj * 0.5 + 0.5;\n  if (proj.x < 0.01 || proj.x > 0.99 || proj.y < 0.01 || proj.y > 0.99 || proj.z > 0.995) {\n    return 1.0;\n  }\n  float ndotl = max(dot(N, L), 0.0);\n  float bias = max(0.0026 * (1.0 - ndotl), 0.0009);\n  vec2 texel = vec2(1.0 / 1024.0);\n  float lit = 0.0;\n  for (int x = -1; x <= 1; x++) {\n    for (int y = -1; y <= 1; y++) {\n      float depth = texture(uShadowMap, proj.xy + vec2(float(x), float(y)) * texel).r;\n      lit += (proj.z - bias <= depth) ? 1.0 : 0.0;\n    }\n  }\n  return lit / 9.0;\n}\n\nvoid main() {\n  if (uTransparentPass > 0.5) {\n    fragColor = vec4(vColor, clamp(vMeta, 0.0, 1.0));\n    return;\n  }\n\n  // Emissive lamps / glows bypass directional shading\n  if (vMeta > 0.5) {\n    fragColor = vec4(vColor * 1.15, 1.0);\n    return;\n  }\n\n  vec3 N = normalize(vNormal);\n  vec3 L = normalize(uSunDir);\n  vec3 V = normalize(uCameraPos - vWorldPos);\n  vec3 H = normalize(L + V);\n\n  // Sky-ground hemisphere ambient + gentle architectural crevice AO near floor\n  float hemi = N.y * 0.5 + 0.5;\n  vec3 ambient = mix(uAmbientBottom, uAmbientTop, hemi);\n  float floorAO = mix(0.84, 1.0, smoothstep(0.0, 0.28, vWorldPos.y));\n  ambient *= floorAO;\n\n  // Directional sun/moon light with 3x3 PCF soft shadows\n  float ndotl = max(dot(N, L), 0.0);\n  float shadow = ndotl > 0.001 ? computeShadow(vShadowCoord, N, L) : 0.0;\n  float spec = pow(max(dot(N, H), 0.0), 32.0) * 0.14 * shadow * ndotl;\n  vec3 direct = (uSunColor * (ndotl * uSunIntensity * shadow)) + (uSunColor * spec * uSunIntensity);\n\n  // Per-room colored point lights bounded cleanly to each room footprint\n  vec3 roomLights = vec3(0.0);\n  for (int i = 0; i < 12; i++) {\n    if (i >= uLightCount) break;\n    vec3 lp = uLightPosInt[i].xyz;\n    float intensity = uLightPosInt[i].w;\n    if (intensity <= 0.005) continue;\n    vec4 b = uLightBounds[i];\n    float mx = smoothstep(b.x - 0.18, b.x + 0.12, vWorldPos.x) * (1.0 - smoothstep(b.z - 0.12, b.z + 0.18, vWorldPos.x));\n    float mz = smoothstep(b.y - 0.18, b.y + 0.12, vWorldPos.z) * (1.0 - smoothstep(b.w - 0.12, b.w + 0.18, vWorldPos.z));\n    float mask = mx * mz;\n    if (mask <= 0.002) continue;\n\n    vec3 toL = lp - vWorldPos;\n    float distSq = dot(toL, toL) + 0.35;\n    vec3 lDir = normalize(toL);\n    // Soft wrap diffuse so ceiling lights softly bounce off inner walls and furniture\n    float wrapNdotL = clamp((dot(N, lDir) + 0.35) / 1.35, 0.0, 1.0);\n    float atten = intensity * 2.15 / distSq;\n    roomLights += uLightColor[i].rgb * (wrapNdotL * atten * mask);\n  }\n\n  vec3 color = vColor * (ambient * 0.85 + direct + roomLights);\n\n  // Subtle blueprint CAD grid lines on floors\n  if (uIsBlueprint > 0.5 && N.y > 0.85) {\n    vec2 g = abs(fract(vWorldPos.xz * 2.0 - 0.5) - 0.5) / max(fwidth(vWorldPos.xz * 2.0), vec2(0.01));\n    float line = 1.0 - min(min(g.x, g.y), 1.0);\n    color += vec3(0.22, 0.68, 0.96) * line * 0.22;\n  }\n\n  // Soft architectural tone mapping\n  color = color / (color + vec3(0.82)) * 1.38;\n  color = pow(clamp(color, 0.0, 1.0), vec3(1.0 / 1.08));\n  fragColor = vec4(color, 1.0);\n}"),r=this.createProgram(e,"#version 300 es\nprecision highp float;\nlayout(location = 0) in vec3 aPos;\nuniform mat4 uLightVP;\nvoid main() {\n  gl_Position = uLightVP * vec4(aPos, 1.0);\n}","#version 300 es\nprecision mediump float;\nvoid main() {}");if(!a||!r)return null;this.mainProg=a,this.shadowProg=r;const i=e.createTexture();e.bindTexture(e.TEXTURE_2D,i),e.texImage2D(e.TEXTURE_2D,0,e.DEPTH_COMPONENT24,1024,1024,0,e.DEPTH_COMPONENT,e.UNSIGNED_INT,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);const n=e.createFramebuffer();e.bindFramebuffer(e.FRAMEBUFFER,n),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,i,0),e.drawBuffers([e.NONE]),e.readBuffer(e.NONE);const s=e.checkFramebufferStatus(e.FRAMEBUFFER);e.bindFramebuffer(e.FRAMEBUFFER,null),s===e.FRAMEBUFFER_COMPLETE&&(this.shadowFbo=n,this.shadowTex=i);const o=()=>{const t=e.createVertexArray(),a=e.createBuffer();e.bindVertexArray(t),e.bindBuffer(e.ARRAY_BUFFER,a);return e.enableVertexAttribArray(0),e.vertexAttribPointer(0,3,e.FLOAT,!1,40,0),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,3,e.FLOAT,!1,40,12),e.enableVertexAttribArray(2),e.vertexAttribPointer(2,3,e.FLOAT,!1,40,24),e.enableVertexAttribArray(3),e.vertexAttribPointer(3,1,e.FLOAT,!1,40,36),e.bindVertexArray(null),{vao:t,vbo:a}},d=o();this.opaqueVao=d.vao,this.opaqueVbo=d.vbo;const l=o();return this.transVao=l.vao,this.transVbo=l.vbo,e}catch{return null}}createProgram(t,e,a){const r=(e,a)=>{const r=t.createShader(e);return r?(t.shaderSource(r,a),t.compileShader(r),t.getShaderParameter(r,t.COMPILE_STATUS)?r:(t.deleteShader(r),null)):null},i=r(t.VERTEX_SHADER,e),n=r(t.FRAGMENT_SHADER,a);if(!i||!n)return null;const s=t.createProgram();return s?(t.attachShader(s,i),t.attachShader(s,n),t.linkProgram(s),t.deleteShader(i),t.deleteShader(n),t.getProgramParameter(s,t.LINK_STATUS)?s:(t.deleteProgram(s),null)):null}resize(t,e){const a=Math.max(200,Math.round(t)),r=Math.max(180,Math.round(e)),i=Math.min(window.devicePixelRatio||1,2);a===this.width&&r===this.height&&i===this.dpr||(this.width=a,this.height=r,this.dpr=i,this.canvas.width=Math.round(a*i),this.canvas.height=Math.round(r*i))}getRoomFloorCenterWorld(t){return[t.x+t.w/2,.35,t.y+t.h/2]}pickRoomAt(t,e,a,r){const i=this.canvas.getBoundingClientRect();if(!i.width||!i.height)return null;const n=(t-i.left)/i.width*2-1,s=1-(e-i.top)/i.height*2,o=this.lastInvViewProj;if(!o)return null;const d=t=>{const e=o[0]*n+o[4]*s+o[8]*t+o[12],a=o[1]*n+o[5]*s+o[9]*t+o[13],r=o[2]*n+o[6]*s+o[10]*t+o[14],i=o[3]*n+o[7]*s+o[11]*t+o[15],d=Math.abs(i)>1e-6?1/i:1;return[e*d,a*d,r*d]},l=d(-1),c=d(1),p=c[1]-l[1];if(Math.abs(p)<1e-5)return null;const h=[...a].sort((t,e)=>(r?.get(e.floor)??0)-(r?.get(t.floor)??0));for(const t of h){const e=(.25+(r?.get(t.floor)??0)-l[1])/p;if(e<0)continue;const a=l[0]+(c[0]-l[0])*e,i=l[2]+(c[2]-l[2])*e;if(a>=t.x&&a<=t.x+t.w&&i>=t.y&&i<=t.y+t.h)return t.area_id}return null}render(t){const e=function(t,e){if(e===ra)return t.rooms;const a=t.rooms.filter(t=>t.floor===e);return a.length?a:t.rooms}(t.snapshot,t.activeFloor),a=function(t,e){const a=new Map;if(e!==ra)return a.set(e,0),a;const r=Array.from(new Set(t.rooms.map(t=>t.floor))).sort((t,e)=>t-e);return r.forEach((t,e)=>a.set(t,2.15*e)),a}(t.snapshot,t.activeFloor),r=Math.max(0,...Array.from(a.values())),{camera:i}=t,n=this.width/Math.max(1,this.height),s=t.activeFloor===ra?.48*r:0,o=t.activeFloor===ra?1+Math.min(.85,.14*r):1,d=i.distance*o,l=[i.targetX+Math.sin(i.yaw)*Math.cos(i.pitch)*d,Math.sin(i.pitch)*d+.4+s,i.targetZ+Math.cos(i.yaw)*Math.cos(i.pitch)*d],c=function(t,e,a,r){const i=1/Math.tan(t/2),n=1/(a-r),s=new Float32Array(16);return s[0]=i/Math.max(.1,e),s[5]=i,s[10]=(r+a)*n,s[11]=-1,s[14]=2*r*a*n,s}(36*Math.PI/180,n,.2,120),p=Ga(c,Ka(l,[i.targetX,.32+s,i.targetZ],[0,1,0]));return this.lastViewProj=p,this.lastInvViewProj=function(t){const e=new Float32Array(16);e[0]=t[5]*t[10]*t[15]-t[5]*t[11]*t[14]-t[9]*t[6]*t[15]+t[9]*t[7]*t[14]+t[13]*t[6]*t[11]-t[13]*t[7]*t[10],e[4]=-t[4]*t[10]*t[15]+t[4]*t[11]*t[14]+t[8]*t[6]*t[15]-t[8]*t[7]*t[14]-t[12]*t[6]*t[11]+t[12]*t[7]*t[10],e[8]=t[4]*t[9]*t[15]-t[4]*t[11]*t[13]-t[8]*t[5]*t[15]+t[8]*t[7]*t[13]+t[12]*t[5]*t[11]-t[12]*t[7]*t[9],e[12]=-t[4]*t[9]*t[14]+t[4]*t[10]*t[13]+t[8]*t[5]*t[14]-t[8]*t[6]*t[13]-t[12]*t[5]*t[10]+t[12]*t[6]*t[9],e[1]=-t[1]*t[10]*t[15]+t[1]*t[11]*t[14]+t[9]*t[2]*t[15]-t[9]*t[3]*t[14]-t[13]*t[2]*t[11]+t[13]*t[3]*t[10],e[5]=t[0]*t[10]*t[15]-t[0]*t[11]*t[14]-t[8]*t[2]*t[15]+t[8]*t[3]*t[14]+t[12]*t[2]*t[11]-t[12]*t[3]*t[10],e[9]=-t[0]*t[9]*t[15]+t[0]*t[11]*t[13]+t[8]*t[1]*t[15]-t[8]*t[3]*t[13]-t[12]*t[1]*t[11]+t[12]*t[3]*t[9],e[13]=t[0]*t[9]*t[14]-t[0]*t[10]*t[13]-t[8]*t[1]*t[14]+t[8]*t[2]*t[13]+t[12]*t[1]*t[10]-t[12]*t[2]*t[9],e[2]=t[1]*t[6]*t[15]-t[1]*t[7]*t[14]-t[5]*t[2]*t[15]+t[5]*t[3]*t[14]+t[13]*t[2]*t[7]-t[13]*t[3]*t[6],e[6]=-t[0]*t[6]*t[15]+t[0]*t[7]*t[14]+t[4]*t[2]*t[15]-t[4]*t[3]*t[14]-t[12]*t[2]*t[7]+t[12]*t[3]*t[6],e[10]=t[0]*t[5]*t[15]-t[0]*t[7]*t[13]-t[4]*t[1]*t[15]+t[4]*t[3]*t[13]+t[12]*t[1]*t[7]-t[12]*t[3]*t[5],e[14]=-t[0]*t[5]*t[14]+t[0]*t[6]*t[13]+t[4]*t[1]*t[14]-t[4]*t[2]*t[13]-t[12]*t[1]*t[6]+t[12]*t[2]*t[5],e[3]=-t[1]*t[6]*t[11]+t[1]*t[7]*t[10]+t[5]*t[2]*t[11]-t[5]*t[3]*t[10]-t[9]*t[2]*t[7]+t[9]*t[3]*t[6],e[7]=t[0]*t[6]*t[11]-t[0]*t[7]*t[10]-t[4]*t[2]*t[11]+t[4]*t[3]*t[10]+t[8]*t[2]*t[7]-t[8]*t[3]*t[6],e[11]=-t[0]*t[5]*t[11]+t[0]*t[7]*t[9]+t[4]*t[1]*t[11]-t[4]*t[3]*t[9]-t[8]*t[1]*t[7]+t[8]*t[3]*t[5],e[15]=t[0]*t[5]*t[10]-t[0]*t[6]*t[9]-t[4]*t[1]*t[10]+t[4]*t[2]*t[9]+t[8]*t[1]*t[6]-t[8]*t[2]*t[5];const a=t[0]*e[0]+t[1]*e[4]+t[2]*e[8]+t[3]*e[12];if(Math.abs(a)<1e-8)return null;const r=1/a;for(let t=0;t<16;t++)e[t]*=r;return e}(p),this.gl?this.renderWebGL2(t,e,a,l,p):this.ctx2d&&this.renderCanvas2D(t,e,a,p),e.map(t=>{const e=a.get(t.floor)??0,r=Ya(t.x+t.w/2,1.56+e,t.y+t.h/2,p,this.width,this.height);return{area_id:t.area_id,x:r.x,y:r.y,visible:r.visible}})}buildSceneGeometry(t,e,a){const r=Qa[t.style]||Qa.architectural,i=new Za,n=new Za,s=[];let o=1/0,d=1/0,l=-1/0,c=-1/0;for(const t of e)o=Math.min(o,t.x),d=Math.min(d,t.y),l=Math.max(l,t.x+t.w),c=Math.max(c,t.y+t.h);Number.isFinite(o)||(o=0,d=0,l=4,c=3);const p=.55;if(t.customModelVertices&&t.customModelVertices.length>=30){i.pushBox(o-p,-.22,d-p,l+p,0,c+p,r.plinth);for(let e=0;e<t.customModelVertices.length;e++)i.data.push(t.customModelVertices[e]);for(const r of e){const e=r.lights.filter(t=>t.on);let i=0,n=0,o=0,d=0;for(const t of e){const e=Math.max(.15,t.brightness);i+=t.rgb[0]*e,n+=t.rgb[1]*e,o+=t.rgb[2]*e,d+=e}const l=t.animatedLights[r.area_id]??(d>0?Math.min(1.2,.45+.45*d):0);l>.01&&s.length<tr&&s.push({pos:[r.x+r.w/2,1.35+(a.get(r.floor)??0),r.y+r.h/2],intensity:l*(1.28-.35*t.solar.dayFactor),color:d>0?[i/d,n/d,o/d]:[1,.88,.68],bounds:[r.x,r.y,r.x+r.w,r.y+r.h]})}return{opaque:i,trans:n,pointLights:s,bounds:{minX:o,minZ:d,maxX:l,maxZ:c}}}const h=Array.from(new Set(e.map(t=>t.floor))).sort((t,e)=>t-e);for(const t of h){const n=a.get(t)??0,s=e.filter(e=>e.floor===t);let o=1/0,d=1/0,l=-1/0,c=-1/0;for(const t of s)o=Math.min(o,t.x),d=Math.min(d,t.y),l=Math.max(l,t.x+t.w),c=Math.max(c,t.y+t.h);if(Number.isFinite(o)){const e=t<0?[.8*r.plinth[0],.82*r.plinth[1],.88*r.plinth[2]]:r.plinth;i.pushBox(o-p,n-.16,d-p,l+p,n,c+p,e)}}const u=1.48;for(const o of e){const e=a.get(o.floor)??0,d=i.data.length,l=n.data.length,c=o.area_id===t.selectedAreaId,p=o.area_id===t.hoveredAreaId,h=o.lights.filter(t=>t.on);let m=0,f=0,g=0,b=0;for(const t of h){const e=Math.max(.15,t.brightness);m+=t.rgb[0]*e,f+=t.rgb[1]*e,g+=t.rgb[2]*e,b+=e}const v=b>0?[m/b,f/b,g/b]:[1,.88,.68],y=t.animatedLights[o.area_id]??(b>0?Math.min(1.2,.45+.45*b):0);y>.01&&s.length<tr&&s.push({pos:[o.x+o.w/2,1.24+e,o.y+o.h/2],intensity:y*(1.28-.35*t.solar.dayFactor),color:v,bounds:[o.x,o.y,o.x+o.w,o.y+o.h]});const _=o.covers.length>0?t.animatedCovers[o.area_id]??o.covers.reduce((t,e)=>t+e.position,0)/o.covers.length/100:1,x="bathroom"===o.room_type||"kitchen"===o.room_type?r.floorAlt:"balcony"===o.room_type?r.wood:r.floor;if(i.pushBox(o.x+.03,0,o.y+.03,o.x+o.w-.03,.06,o.y+o.h-.03,x),c||p){const t=c?.55:.28,e=.068,a=.055;n.pushQuad([o.x+.04,e,o.y+.04],[o.x+o.w-.04,e,o.y+.04],[o.x+o.w-.04,e,o.y+.04+a],[o.x+.04,e,o.y+.04+a],[0,1,0],r.accent,t),n.pushQuad([o.x+.04,e,o.y+o.h-.04-a],[o.x+o.w-.04,e,o.y+o.h-.04-a],[o.x+o.w-.04,e,o.y+o.h-.04],[o.x+.04,e,o.y+o.h-.04],[0,1,0],r.accent,t),n.pushQuad([o.x+.04,e,o.y+.04],[o.x+.04+a,e,o.y+.04],[o.x+.04+a,e,o.y+o.h-.04],[o.x+.04,e,o.y+o.h-.04],[0,1,0],r.accent,t),n.pushQuad([o.x+o.w-.04-a,e,o.y+.04],[o.x+o.w-.04,e,o.y+.04],[o.x+o.w-.04,e,o.y+o.h-.04],[o.x+o.w-.04-a,e,o.y+o.h-.04],[0,1,0],r.accent,t)}const w=["north","south","east","west"];for(const e of w){const a=o.windows.includes(e);this.appendWallAndWindow(i,n,o,e,a,_,y,v,r,t.solar,u,.1,.28,1.32)}this.appendRoomFurniture(i,n,o,r,y,v);const $=o.x+o.w/2,k=o.y+o.h/2,A=y>.05?[Math.min(1,v[0]*(.92+.35*y)),Math.min(1,v[1]*(.92+.35*y)),Math.min(1,v[2]*(.92+.35*y))]:[.68,.7,.74];if(i.pushBox($-.11,1.4,k-.11,$+.11,1.455,k+.11,A,y>.05?1:0),o.fans.length>0){const e=o.fans.find(t=>t.on),a=e?Math.max(.35,e.percentage/100):0,n=e?t.elapsedSec*(4.2+7.5*a):.4,s=o.x+.72*o.w,d=o.y+.34*o.h,l=1.28,c=e?r.accent:r.frame;i.pushBox(s-.06,l-.03,d-.06,s+.06,l+.04,d+.06,c,e?1:0);const p=e?[.88,.94,.99]:[.72,.75,.8];for(let t=0;t<3;t++){const e=n+t*Math.PI*2/3;i.pushRotatedFlatBox(s+.17*Math.cos(e),l,d+.17*Math.sin(e),.3,.075,.018,e,p,0)}}if(o.climates.length>0){const e=o.climates.find(t=>t.active),a=o.x+.5*o.w,r=o.y+.1+.07,s=1.18;i.pushBox(a-.34,s-.08,r-.06,a+.34,s+.09,r+.07,[.95,.96,.98]);const d=e?"heat"===e.mode?[.98,.52,.24]:"auto"===e.mode?[.22,.84,.58]:[.22,.76,.98]:[.55,.58,.64];if(i.pushBox(a-.26,s-.065,r+.068,a+.26,s-.045,r+.078,d,e?1:0),e)for(let e=0;e<3;e++){const i=(.65*t.elapsedSec+.33*e)%1,o=r+.1+.72*i,l=o+.24,c=s-.08-.42*i,p=c-.09,h=.46*Math.sin(i*Math.PI),u=.24+.14*i;n.pushQuad([a-u,c,o],[a+u,c,o],[a+u,p,l],[a-u,p,l],[0,1,0],d,h)}}if(0!==e){for(let t=d;t<i.data.length;t+=10)i.data[t+1]+=e;for(let t=l;t<n.data.length;t+=10)n.data[t+1]+=e}}return{opaque:i,trans:n,pointLights:s,bounds:{minX:o,minZ:d,maxX:l,maxZ:c}}}appendWallAndWindow(t,e,a,r,i,n,s,o,d,l,c,p,h,u){const m="north"===r||"south"===r,f=a.x,g=a.x+a.w,b=a.y,v=a.y+a.h,y=.5*p,_=(e,a,i,n,s,o)=>{if(m){const d="north"===r?b:v;t.pushBox(e,i,d-y,a,n,d+y,s,0,o)}else{const d="west"===r?f:g;t.pushBox(d-y,i,e,d+y,n,a,s,0,o)}},x=m?f:b,w=m?g:v,$=w-x;if(!i||$<.8)return void _(x,w,0,c,d.wall,d.wallCap);const k=.16*$,A=x+k,M=w-k,S=M-A;_(x,A,0,c,d.wall,d.wallCap),_(M,w,0,c,d.wall,d.wallCap),_(A,M,0,h,d.wall,d.frame),_(A,M,u,c,d.wall,d.wallCap);const F=.5*(A+M);if(m){const e="north"===r?b:v;t.pushBox(F-.02,h,e-.025,F+.02,u,e+.025,d.frame)}else{const e="west"===r?f:g;t.pushBox(e-.025,h,F-.02,e+.025,u,F+.02,d.frame)}const C=(1-l.dayFactor)*Math.min(1,s)*.72,E=[d.glass[0]*(1-C)+o[0]*C,d.glass[1]*(1-C)+o[1]*C,d.glass[2]*(1-C)+o[2]*C],N=Math.min(.68,d.glass[3]+.25*C);if(m){const t="north"===r?b:v;e.pushQuad([A,h,t],[M,h,t],[M,u,t],[A,u,t],[0,0,"south"===r?1:-1],E,N)}else{const t="west"===r?f:g;e.pushQuad([t,h,A],[t,h,M],[t,u,M],[t,u,A],["east"===r?1:-1,0,0],E,N)}if(a.covers.length>0||"living"===a.room_type||"bedroom"===a.room_type){const e=S*Math.max(.08,Math.min(.5,.5*(1-n))),a=.07;if(m){const i="north"===r?b+a:v-a;t.pushBox(A-.06,u+.02,i-.015,M+.06,u+.045,i+.015,d.frame),t.pushBox(A,h+.02,i-.028,A+e,u+.01,i+.028,d.curtain),t.pushBox(M-e,h+.02,i-.028,M,u+.01,i+.028,d.curtain)}else{const i="west"===r?f+a:g-a;t.pushBox(i-.015,u+.02,A-.06,i+.015,u+.045,M+.06,d.frame),t.pushBox(i-.028,h+.02,A,i+.028,u+.01,A+e,d.curtain),t.pushBox(i-.028,h+.02,M-e,i+.028,u+.01,M,d.curtain)}}if(l.beamStrength>.03){const t=Ye(a,r,l.lightDir,n,c,h,u);if(t){const a=.072,r=Math.min(.54,t.intensity*l.beamStrength*.48),i=[Math.min(1,1.08*l.sunColor[0]),Math.min(1,1.04*l.sunColor[1]),Math.min(1,.92*l.sunColor[2])];e.pushQuad([t.points[0][0],a,t.points[0][1]],[t.points[1][0],a,t.points[1][1]],[t.points[2][0],a,t.points[2][1]],[t.points[3][0],a,t.points[3][1]],[0,1,0],i,r)}}}appendRoomFurniture(t,e,a,r,i,n){const s=a.x+a.w/2,o=a.y+a.h/2,d=Math.min(1,a.w/2.6),l=Math.min(1,a.h/2.2),c=.06;if("living"===a.room_type){t.pushBox(s-.78*d,c,o-.56*l,s+.78*d,.078,o+.56*l,r.rug),t.pushBox(s-.72*d,.08,o-.55*l,s+.56*d,.34,o-.12*l,r.sofa),t.pushBox(s-.72*d,.34,o-.55*l,s+.56*d,c+.52,o-.42*l,r.sofa),t.pushBox(s-.72*d,.08,o-.12*l,s-.28*d,.34,o+.36*l,r.sofa),t.pushBox(s-.1*d,.08,o+.04*l,s+.48*d,.28,o+.38*l,r.wood);const e=a.y+a.h-.28;t.pushBox(s-.58*d,c,e-.12,s+.58*d,.32,e+.08,r.wood);const p=i>.15?[.18,.26,.38]:[.1,.12,.16];t.pushBox(s-.42*d,.38,e-.03,s+.42*d,c+.78,e+.01,p,i>.15?1:0);const h=a.x+a.w-.32,u=a.y+.32;t.pushBox(h-.02,c,u-.02,h+.02,.94,u+.02,r.frame),t.pushBox(h-.09,c+.84,u-.09,h+.09,1.1,u+.09,i>.05?n:r.curtain,i>.05?1:0)}else if("bedroom"===a.room_type){t.pushBox(s-.74*d,c,o-.46*l,s+.74*d,.076,o+.62*l,r.rug),t.pushBox(s-.56*d,.08,o-.56*l,s+.56*d,.3,o+.48*l,r.wood),t.pushBox(s-.58*d,.26,o-.6*l,s+.58*d,.7,o-.5*l,r.sofa),t.pushBox(s-.52*d,.3,o-.42*l,s+.52*d,.42,o+.44*l,r.bedding),t.pushBox(s-.44*d,.42,o-.48*l,s-.06*d,.51,o-.26*l,[.98,.98,.99]),t.pushBox(s+.06*d,.42,o-.48*l,s+.44*d,.51,o-.26*l,[.98,.98,.99]);const e=s+.72*d,a=o-.42*l;t.pushBox(e-.14,c,a-.14,e+.14,.34,a+.14,r.wood),t.pushBox(e-.06,.34,a-.06,e+.06,.5,a+.06,i>.05?n:r.curtain,i>.05?1:0)}else if("study"===a.room_type)t.pushBox(s-.68*d,.46,o-.48*l,s+.68*d,.52,o-.06*l,r.wood),t.pushBox(s-.64*d,c,o-.44*l,s-.58*d,.46,o-.1*l,r.frame),t.pushBox(s+.58*d,c,o-.44*l,s+.64*d,.46,o-.1*l,r.frame),t.pushBox(s-.26*d,.56,o-.34*l,s+.26*d,c+.8,o-.3*l,[.16,.22,.32],i>.05?1:0),t.pushBox(s-.18*d,.08,o+.1*l,s+.18*d,.34,o+.42*l,r.sofa);else if("kitchen"===a.room_type)t.pushBox(a.x+.16,c,a.y+.16,a.x+a.w-.16,c+.52,a.y+.52,r.wall,0,r.frame),t.pushBox(s-.52*d,c,o+.02*l,s+.52*d,.54,o+.46*l,r.wood,0,r.bedding);else if("bathroom"===a.room_type)t.pushBox(a.x+.2,c,a.y+.2,a.x+.96,.42,a.y+a.h-.24,[.96,.97,.99]),t.pushBox(a.x+a.w-.62,.24,a.y+.22,a.x+a.w-.18,.54,a.y+.92,r.wood);else if("balcony"===a.room_type){const e=a.x+.38,i=o;t.pushBox(e-.18,c,i-.18,e+.18,.34,i+.18,[.68,.44,.32]),t.pushBox(e-.22,.34,i-.22,e+.22,c+.62,i+.22,[.24,.58,.36]),t.pushBox(s+.12,.1,o-.26,s+.68,.32,o+.26,r.sofa)}else t.pushBox(s-.42*d,c,o-.28*l,s+.42*d,.075,o+.28*l,r.rug),t.pushBox(s-.44*d,c,a.y+.16,s+.44*d,.48,a.y+.42,r.wood)}renderWebGL2(t,e,a,r,i){const n=this.gl,s=this.mainProg,o=this.shadowProg,{opaque:d,trans:l,pointLights:c,bounds:p}=this.buildSceneGeometry(t,e,a),h=(p.minX+p.maxX)/2,u=(p.minZ+p.maxZ)/2,m=.68*Math.hypot(p.maxX-p.minX,p.maxZ-p.minZ)+1.8,f=t.solar.lightDir,g=Ka([h+f[0]*m*2.2,Math.max(1.2,f[1]*m*2.2),u+f[2]*m*2.2],[h,.35,u],[0,1,0]),b=Ga(function(t,e,a,r,i,n){const s=new Float32Array(16),o=1/(t-e),d=1/(a-r),l=1/(i-n);return s[0]=-2*o,s[5]=-2*d,s[10]=2*l,s[12]=(t+e)*o,s[13]=(r+a)*d,s[14]=(n+i)*l,s[15]=1,s}(-m,m,-m,m,.5,5.2*m),g);n.bindBuffer(n.ARRAY_BUFFER,this.opaqueVbo),n.bufferData(n.ARRAY_BUFFER,new Float32Array(d.data),n.DYNAMIC_DRAW),this.shadowFbo&&this.shadowTex&&(n.bindFramebuffer(n.FRAMEBUFFER,this.shadowFbo),n.viewport(0,0,1024,1024),n.enable(n.DEPTH_TEST),n.depthMask(!0),n.clear(n.DEPTH_BUFFER_BIT),n.useProgram(o),n.uniformMatrix4fv(n.getUniformLocation(o,"uLightVP"),!1,b),n.bindVertexArray(this.opaqueVao),n.drawArrays(n.TRIANGLES,0,d.vertexCount),n.bindFramebuffer(n.FRAMEBUFFER,null)),n.viewport(0,0,this.canvas.width,this.canvas.height),n.clearColor(0,0,0,0),n.clear(n.COLOR_BUFFER_BIT|n.DEPTH_BUFFER_BIT),n.enable(n.DEPTH_TEST),n.depthMask(!0),n.disable(n.BLEND),n.useProgram(s),n.uniformMatrix4fv(n.getUniformLocation(s,"uViewProj"),!1,i),n.uniformMatrix4fv(n.getUniformLocation(s,"uLightVP"),!1,b),n.uniform3fv(n.getUniformLocation(s,"uCameraPos"),r),n.uniform3fv(n.getUniformLocation(s,"uSunDir"),f),n.uniform3fv(n.getUniformLocation(s,"uSunColor"),t.solar.sunColor),n.uniform1f(n.getUniformLocation(s,"uSunIntensity"),t.solar.sunIntensity),n.uniform3fv(n.getUniformLocation(s,"uAmbientTop"),t.solar.ambientTop),n.uniform3fv(n.getUniformLocation(s,"uAmbientBottom"),t.solar.ambientBottom),n.uniform1f(n.getUniformLocation(s,"uShadowEnabled"),this.shadowTex?1:0),n.uniform1f(n.getUniformLocation(s,"uIsBlueprint"),"blueprint_cad"===t.style?1:0),n.uniform1f(n.getUniformLocation(s,"uTransparentPass"),0),this.shadowTex&&(n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,this.shadowTex),n.uniform1i(n.getUniformLocation(s,"uShadowMap"),0));const v=Math.min(tr,c.length);if(n.uniform1i(n.getUniformLocation(s,"uLightCount"),v),v>0){const t=new Float32Array(48),e=new Float32Array(48),a=new Float32Array(48);for(let r=0;r<v;r++){const i=c[r];t[4*r]=i.pos[0],t[4*r+1]=i.pos[1],t[4*r+2]=i.pos[2],t[4*r+3]=i.intensity,e[4*r]=i.color[0],e[4*r+1]=i.color[1],e[4*r+2]=i.color[2],e[4*r+3]=1,a[4*r]=i.bounds[0],a[4*r+1]=i.bounds[1],a[4*r+2]=i.bounds[2],a[4*r+3]=i.bounds[3]}n.uniform4fv(n.getUniformLocation(s,"uLightPosInt"),t),n.uniform4fv(n.getUniformLocation(s,"uLightColor"),e),n.uniform4fv(n.getUniformLocation(s,"uLightBounds"),a)}n.bindVertexArray(this.opaqueVao),n.drawArrays(n.TRIANGLES,0,d.vertexCount),l.vertexCount>0&&(n.bindBuffer(n.ARRAY_BUFFER,this.transVbo),n.bufferData(n.ARRAY_BUFFER,new Float32Array(l.data),n.DYNAMIC_DRAW),n.enable(n.BLEND),n.blendFunc(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA),n.depthMask(!1),n.uniform1f(n.getUniformLocation(s,"uTransparentPass"),1),n.bindVertexArray(this.transVao),n.drawArrays(n.TRIANGLES,0,l.vertexCount),n.depthMask(!0),n.disable(n.BLEND)),n.bindVertexArray(null)}renderCanvas2D(t,e,a,r){const i=this.ctx2d,n=this.width,s=this.height;i.save(),i.scale(this.dpr,this.dpr),i.clearRect(0,0,n,s);const o=Qa[t.style]||Qa.architectural,d=(t,e=1,a=1)=>{const r=Math.max(0,Math.min(255,Math.round(255*t[0]*e))),i=Math.max(0,Math.min(255,Math.round(255*t[1]*e))),n=Math.max(0,Math.min(255,Math.round(255*t[2]*e)));return a<1?`rgba(${r},${i},${n},${a.toFixed(3)})`:`rgb(${r},${i},${n})`},l=(t,e,a)=>Ya(t,e,a,r,n,s),c=[...e].sort((t,e)=>{const r=a.get(t.floor)??0,i=a.get(e.floor)??0;if(r!==i)return r-i;const n=l(t.x+t.w/2,.3+r,t.y+t.h/2);return l(e.x+e.w/2,.3+i,e.y+e.h/2).ndcZ-n.ndcZ}),p=.42+.65*t.solar.dayFactor;for(const e of c){const r=a.get(e.floor)??0,n=l(e.x,.06+r,e.y),s=l(e.x+e.w,.06+r,e.y),c=l(e.x+e.w,.06+r,e.y+e.h),h=l(e.x,.06+r,e.y+e.h);i.beginPath(),i.moveTo(n.x,n.y),i.lineTo(s.x,s.y),i.lineTo(c.x,c.y),i.lineTo(h.x,h.y),i.closePath(),i.fillStyle=d(o.floor,p),i.fill(),i.strokeStyle=e.area_id===t.selectedAreaId?d(o.accent,1,.9):d(o.wallCap,.85,.65),i.lineWidth=e.area_id===t.selectedAreaId?2.4:1.2,i.stroke();const u=e.covers.length>0?t.animatedCovers[e.area_id]??e.covers.reduce((t,e)=>t+e.position,0)/e.covers.length/100:1;if(t.solar.beamStrength>.04)for(const a of e.windows){const n=Ye(e,a,t.solar.lightDir,u);if(!n)continue;const s=n.points.map(([t,e])=>l(t,.08+r,e));i.beginPath(),i.moveTo(s[0].x,s[0].y);for(let t=1;t<s.length;t++)i.lineTo(s[t].x,s[t].y);i.closePath(),i.fillStyle=d(t.solar.sunColor,1.05,Math.min(.48,n.intensity*t.solar.beamStrength*.45)),i.fill()}const m=e.lights.filter(t=>t.on);if(m.length>0){const t=l(e.x+e.w/2,.2+r,e.y+e.h/2),a=Math.max(24,.42*Math.hypot(c.x-n.x,c.y-n.y)),s=i.createRadialGradient(t.x,t.y,4,t.x,t.y,a);s.addColorStop(0,d(m[0].rgb,1.1,.55)),s.addColorStop(1,d(m[0].rgb,1,0)),i.fillStyle=s,i.beginPath(),i.arc(t.x,t.y,a,0,2*Math.PI),i.fill()}const f=l(e.x,1.35+r,e.y),g=l(e.x+e.w,1.35+r,e.y),b=l(e.x,1.35+r,e.y+e.h);i.beginPath(),i.moveTo(n.x,n.y),i.lineTo(s.x,s.y),i.lineTo(g.x,g.y),i.lineTo(f.x,f.y),i.closePath(),i.fillStyle=d(o.wall,.96*p,.88),i.fill(),i.beginPath(),i.moveTo(n.x,n.y),i.lineTo(h.x,h.y),i.lineTo(b.x,b.y),i.lineTo(f.x,f.y),i.closePath(),i.fillStyle=d(o.wall,.84*p,.88),i.fill()}i.restore()}dispose(){const t=this.gl;t&&(this.opaqueVbo&&t.deleteBuffer(this.opaqueVbo),this.transVbo&&t.deleteBuffer(this.transVbo),this.opaqueVao&&t.deleteVertexArray(this.opaqueVao),this.transVao&&t.deleteVertexArray(this.transVao),this.shadowTex&&t.deleteTexture(this.shadowTex),this.shadowFbo&&t.deleteFramebuffer(this.shadowFbo),this.mainProg&&t.deleteProgram(this.mainProg),this.shadowProg&&t.deleteProgram(this.shadowProg),this.gl=null)}}const rr=["architectural","nordic_warm","midnight_glass","blueprint_cad"],ir={architectural:"白模",nordic_warm:"暖居",midnight_glass:"暗夜",blueprint_cad:"蓝图"},nr=new Set;function sr(t,e,a){const r=function(){try{const t=document.querySelector("home-assistant");if(t?.hass)return t.hass;const e=t?.shadowRoot?.querySelector("home-assistant-main");if(e?.hass)return e.hass}catch{}return null}();if(r&&"function"==typeof r.callService)try{r.callService(t,e,a)}catch(t){console.warn("[HDP Scene3D] service call failed:",t)}}function or(t,e,a){return Math.max(e,Math.min(a,t))}function dr(t){const e=t.closest?t.closest("#hdp-root, .hdp-root"):null;return Boolean(e&&e.classList&&e.classList.contains("hdp-root--card-edit"))}function lr(t,e){const a=window;e&&e.dispatchEvent(new CustomEvent("hdp-scene3d-save",{detail:JSON.parse(JSON.stringify(t)),bubbles:!0,composed:!0}));try{if("function"==typeof a.hdpGetSettingsDraft){const e=a.hdpGetSettingsDraft();e.home&&"object"==typeof e.home||(e.home={}),e.home.scene_3d=JSON.parse(JSON.stringify(t))}if(function(){try{if("undefined"==typeof localStorage)return!1;const t="__hdp_probe__";return localStorage.setItem(t,"1"),localStorage.removeItem(t),!0}catch{return!1}}())if("function"==typeof a.hdpSaveConfig&&"function"==typeof a.hdpLoadConfig){const e=a.hdpLoadConfig();e.home&&"object"==typeof e.home||(e.home={}),e.home.scene_3d=JSON.parse(JSON.stringify(t)),a.hdpSaveConfig(e),localStorage.setItem("hdp_config_local_override_at",String(Date.now())),"function"==typeof a.hdpSaveToLovelace&&a.hdpSaveToLovelace(e).catch(()=>{})}else{const e=localStorage.getItem("hdp_config"),a=e?JSON.parse(e):{};a.home&&"object"==typeof a.home||(a.home={}),a.home.scene_3d=t,localStorage.setItem("hdp_config",JSON.stringify(a)),localStorage.setItem("hdp_config_local_override_at",String(Date.now()))}"function"==typeof a.hdpShowToast&&a.hdpShowToast("3D 户型与风格已保存","success")}catch(t){console.warn("[HDP Scene3D] failed to save config:",t)}}function cr(t){let e=1/0,a=1/0,r=-1/0,i=-1/0;for(const n of t)e=Math.min(e,n.x),a=Math.min(a,n.y),r=Math.max(r,n.x+n.w),i=Math.max(i,n.y+n.h);return Number.isFinite(e)?{minX:e,minY:a,maxX:r,maxY:i,width:Math.max(2,r-e),depth:Math.max(2,i-a)}:{minX:0,minY:0,maxX:4,maxY:3,width:4,depth:3}}function pr(t){return t.map(t=>({...t,windows:[...t.windows],lights:t.lights.map(t=>({...t,rgb:[...t.rgb]})),covers:t.covers.map(t=>({...t})),climates:t.climates.map(t=>({...t})),fans:t.fans.map(t=>({...t}))}))}function hr(t){if(!t||t.__hdpScene3DMounted)return null;const e=t.querySelector("[data-scene3d-payload]"),a=e?.getAttribute("data-scene3d-payload")||e?.textContent||"";if(!a)return null;let r;try{r=JSON.parse(a)}catch{return null}const i=t.querySelector("canvas.s3d-canvas"),n=t.querySelector(".s3d-stage"),s=t.querySelector(".s3d-labels"),o=t.querySelector(".s3d-popover"),d=t.querySelector("[data-s3d-solar-phase]"),l=t.querySelector("[data-s3d-solar-meta]"),c=t.querySelector("[data-s3d-summary]"),p=t.querySelector(".s3d-scrubber"),h=t.querySelector("[data-s3d-time-slider]"),u=t.querySelector("[data-s3d-time-label]"),m=t.querySelector('[data-s3d-action="live-sun"]'),f=t.querySelector('[data-s3d-action="toggle-play"]'),g=t.querySelector('[data-s3d-action="cycle-style"]');if(!i||!n)return null;const b=new ar(i);t.setAttribute("data-s3d-backend",b.backend);const v=r.config.camera_preset||"iso",y=er(v,r.bounds),_={},x={};for(const t of r.rooms){_[t.area_id]=t.covers.length?t.covers.reduce((t,e)=>t+e.position,0)/t.covers.length/100:1;const e=t.lights.filter(t=>t.on).reduce((t,e)=>t+Math.max(.15,e.brightness),0);x[t.area_id]=e>0?Math.min(1.2,.45+.45*e):0}const w=(()=>{const t=r.floors.map(t=>t.level);if(t.includes(1))return 1;const e=new Map;for(const t of r.rooms)e.set(t.floor,(e.get(t.floor)||0)+1);let a=t[0]??1,i=-1;for(const r of t){const t=e.get(r)||0;t>i&&(i=t,a=r)}return a})(),$={container:t,renderer:b,snapshot:r,baseRooms:pr(r.rooms),activeFloor:w,style:r.config.style||"architectural",northAngle:r.config.north_angle||0,showLabels:!1!==r.config.show_labels,showScrubber:!1!==r.config.show_time_scrubber,cameraPreset:v,camera:{...y},targetCamera:{...y},selectedAreaId:null,hoveredAreaId:null,simulatedHour:null,playingTimelapse:!1,animatedCovers:_,animatedLights:x,rafId:null,lastFrameMs:0,elapsedSec:0,visible:!0,customModelVertices:null,loadedModelUrl:"",resizeObserver:null,intersectionObserver:null,requestRender:()=>{},applyLiveState:()=>{},dispose:()=>{}},k=t.querySelector("[data-s3d-floor-tabs]"),A=()=>{if($.activeFloor===ra)return $.snapshot.rooms;const t=$.snapshot.rooms.filter(t=>t.floor===$.activeFloor);return t.length?t:$.snapshot.rooms},M=(t,e)=>{const a=(t||"").trim();return e?($.customModelVertices=Da(e,$.snapshot.bounds),$.loadedModelUrl=a||"__local_glb__",void $.requestRender()):a?void(a!==$.loadedModelUrl&&($.loadedModelUrl=a,async function(t){const e=await fetch(t);if(!e.ok)throw new Error(`HTTP ${e.status} 无法加载 3D 模型`);return Pa(await e.arrayBuffer())}(a).then(t=>{$.loadedModelUrl===a&&($.customModelVertices=Da(t,$.snapshot.bounds),$.requestRender())}).catch(t=>{console.warn("[HDP Scene3D] failed to load GLB model:",t),$.loadedModelUrl===a&&($.customModelVertices=null,$.requestRender())}))):($.customModelVertices=null,$.loadedModelUrl="",void $.requestRender())},S=()=>Ke({sun:$.snapshot.sun,northAngle:$.northAngle,weatherCondition:$.snapshot.weather_condition,simulatedHour:$.simulatedHour,darkMode:$.snapshot.dark_mode||"midnight_glass"===$.style||"blueprint_cad"===$.style}),F=()=>{const e=S();if(n){const t=!$.snapshot.dark_mode&&"midnight_glass"!==$.style&&"blueprint_cad"!==$.style,a="midnight_glass"===$.style?"#090E1A":"blueprint_cad"===$.style?"#071326":t&&e.elevation<0?"#E8EFF8":e.skyTop,r="midnight_glass"===$.style?"#172033":"blueprint_cad"===$.style?"#102A4C":t&&e.elevation<0?"#D4DFEE":e.skyBottom;n.style.background=`linear-gradient(180deg, ${a} 0%, ${r} 100%)`}if(d&&(d.textContent=e.phaseLabel),l){const t=`${e.elevation>=0?"+":""}${Math.round(e.elevation)}°`,a=`${Math.round(e.azimuth)}°`;l.textContent=e.simulated?`模拟 ${Qe(e.hour)} · 仰角 ${t}`:`实时太阳 · 方位 ${a} · 仰角 ${t}`}if(c){const t=A(),e=t.reduce((t,e)=>t+e.lights.filter(t=>t.on).length,0),a=t.reduce((t,e)=>t+e.lights.length,0),r=t.reduce((t,e)=>t+e.covers.length,0),i=t.reduce((t,e)=>t+e.climates.filter(t=>t.active).length,0),n=t.reduce((t,e)=>t+e.fans.filter(t=>t.on).length,0),s=[];a>0&&s.push(`灯光 ${e}/${a}`),r>0&&s.push(`窗帘 ${r}`),i>0&&s.push(`空调 ${i} 开`),n>0&&s.push(`风扇 ${n} 开`),c.textContent=s.length?s.join(" · "):`${t.length} 个空间`}if(g&&(g.textContent=`风格：${ir[$.style]}`),p&&(p.style.display=$.showScrubber?"":"none"),h&&!h.matches(":active")&&(h.value=e.hour.toFixed(1)),u&&(u.textContent=Qe(e.hour)),m){const t=null===$.simulatedHour;m.setAttribute("data-active",t?"true":"false"),m.textContent=t?"实时太阳":"恢复实时"}f&&(f.setAttribute("aria-pressed",$.playingTimelapse?"true":"false"),f.textContent=$.playingTimelapse?"⏸":"▶"),t.querySelectorAll("[data-s3d-cam]").forEach(t=>{t.setAttribute("data-active",t.getAttribute("data-s3d-cam")===$.cameraPreset?"true":"false")}),(()=>{if(!k)return;const t=new Map;for(const e of $.snapshot.rooms)t.has(e.floor)||t.set(e.floor,oa(e.floor,e.floor_name));const e=Array.from(t.keys()).sort((t,e)=>t-e);if($.snapshot.floors=e.map(e=>({level:e,name:t.get(e)||oa(e)})),e.length<=1)return k.style.display="none",k.innerHTML="",void(1===e.length&&$.activeFloor!==e[0]&&($.activeFloor=e[0]));k.style.display="";const a=[`<button type="button" class="s3d-hud-btn" data-s3d-floor="999" data-active="${$.activeFloor===ra?"true":"false"}">全部</button>`,...e.map(e=>{const a=oa(e,t.get(e)),r=a.replace(/\s.*$/,"");return`<button type="button" class="s3d-hud-btn" data-s3d-floor="${e}" data-active="${$.activeFloor===e?"true":"false"}" title="${Sa(a)}">${Ma(r)}</button>`})].join("");k.innerHTML!==a&&(k.innerHTML=a)})(),t.querySelectorAll("[data-s3d-floor]").forEach(t=>{t.setAttribute("data-active",Number(t.getAttribute("data-s3d-floor"))===$.activeFloor?"true":"false")})},C=()=>{if(!o)return;if(!$.selectedAreaId)return o.style.display="none",void(o.innerHTML="");const t=$.snapshot.rooms.find(t=>t.area_id===$.selectedAreaId);if(!t)return void(o.style.display="none");const e=t.lights.some(t=>t.on),a=t.lights.find(t=>t.on)||t.lights[0],r=t.lights.length>0?`<div class="s3d-pop-group">\n          <div class="s3d-pop-row">\n            <span class="s3d-pop-label">灯光 (${t.lights.filter(t=>t.on).length}/${t.lights.length})</span>\n            <button type="button" class="s3d-chip-btn" data-s3d-room-all-lights="${Sa(t.area_id)}" data-target-state="${e?"off":"on"}">${e?"全部关闭":"全部打开"}</button>\n          </div>\n          <div class="s3d-chip-wrap">\n            ${t.lights.map(t=>`\n              <button type="button" class="s3d-chip-btn" data-s3d-toggle-light="${Sa(t.entity_id)}" data-active="${t.on?"true":"false"}">\n                <span class="s3d-chip-dot"></span>${Ma(t.name)}\n              </button>\n            `).join("")}\n          </div>\n          ${a&&a.supports_brightness?`\n            <label class="s3d-slider-row">\n              <span>亮度</span>\n              <input type="range" min="1" max="100" value="${Math.max(1,Math.round(100*(a.on?a.brightness:.7)))}" data-s3d-light-bri="${Sa(a.entity_id)}">\n              <span data-s3d-bri-val>${Math.round(100*(a.on?a.brightness:0))}%</span>\n            </label>\n          `:""}\n          ${a&&a.supports_color_temp?`\n            <label class="s3d-slider-row">\n              <span>色温</span>\n              <input type="range" min="${a.min_kelvin||2700}" max="${a.max_kelvin||6500}" step="100" value="${a.kelvin||3500}" data-s3d-light-ct="${Sa(a.entity_id)}">\n              <span data-s3d-ct-val>${a.kelvin||3500}K</span>\n            </label>\n          `:""}\n        </div>`:"",i=t.covers.length>0?`<div class="s3d-pop-group">\n          <div class="s3d-pop-label">窗帘与采光</div>\n          ${t.covers.map(e=>`\n            <div class="s3d-cover-row">\n              <div class="s3d-pop-row">\n                <span class="s3d-sub-name">${Ma(e.name)}</span>\n                <span class="s3d-val-pill" data-s3d-cover-val="${Sa(e.entity_id)}">${e.position}%</span>\n              </div>\n              <div class="s3d-slider-row">\n                <button type="button" class="s3d-mini-btn" data-s3d-cover-preset="${Sa(e.entity_id)}" data-pos="0">关</button>\n                <input type="range" min="0" max="100" value="${e.position}" data-s3d-cover-slider="${Sa(e.entity_id)}" data-area-id="${Sa(t.area_id)}">\n                <button type="button" class="s3d-mini-btn" data-s3d-cover-preset="${Sa(e.entity_id)}" data-pos="100">开</button>\n              </div>\n            </div>\n          `).join("")}\n        </div>`:"",n=t.climates.length>0?`<div class="s3d-pop-group">\n          <div class="s3d-pop-label">空调气流</div>\n          ${t.climates.map(t=>`\n            <div class="s3d-pop-row">\n              <span class="s3d-sub-name">${Ma(t.name)}${null!=t.target_temp?` · ${t.target_temp}°C`:""}</span>\n              <div class="s3d-chip-wrap">\n                <button type="button" class="s3d-mini-btn" data-s3d-climate-mode="${Sa(t.entity_id)}" data-mode="cool" data-active="${"cool"===t.mode?"true":"false"}">制冷</button>\n                <button type="button" class="s3d-mini-btn" data-s3d-climate-mode="${Sa(t.entity_id)}" data-mode="heat" data-active="${"heat"===t.mode?"true":"false"}">制热</button>\n                <button type="button" class="s3d-mini-btn" data-s3d-climate-mode="${Sa(t.entity_id)}" data-mode="off" data-active="${t.active?"false":"true"}">关</button>\n              </div>\n            </div>\n          `).join("")}\n        </div>`:"",s=t.fans.length>0?`<div class="s3d-pop-group">\n          <div class="s3d-pop-label">风扇</div>\n          <div class="s3d-chip-wrap">\n            ${t.fans.map(t=>`\n              <button type="button" class="s3d-chip-btn" data-s3d-toggle-fan="${Sa(t.entity_id)}" data-active="${t.on?"true":"false"}">\n                <span class="s3d-chip-dot"></span>${Ma(t.name)}${t.on&&t.percentage?` (${t.percentage}%)`:""}\n              </button>\n            `).join("")}\n          </div>\n        </div>`:"",d=r||i||n||s?"":'<div class="s3d-pop-empty">该空间暂未绑定灯光、窗帘、空调或风扇实体</div>',l="_default"!==t.area_id?`<button type="button" class="s3d-mini-btn" data-s3d-open-area="${Sa(t.area_id)}">进入房间 →</button>`:"";o.innerHTML=`\n      <div class="s3d-pop-head">\n        <div>\n          <strong>${Ma(t.name)}</strong>\n          ${t.temp?`<span class="s3d-pop-temp">${Ma(t.temp)}</span>`:""}\n        </div>\n        <div class="s3d-pop-head-actions">\n          ${l}\n          <button type="button" class="s3d-pop-close" data-s3d-action="close-popover" aria-label="关闭房间控制">×</button>\n        </div>\n      </div>\n      ${r}\n      ${i}\n      ${n}\n      ${s}\n      ${d}\n    `,o.style.display=""},E=t=>{if($.rafId=null,!$.visible||"undefined"!=typeof document&&document.hidden)return;const e=$.lastFrameMs?Math.min(.05,(t-$.lastFrameMs)/1e3):.016;$.lastFrameMs=t,$.elapsedSec+=e;let a=!1;if($.playingTimelapse){const t=$.simulatedHour??S().hour;$.simulatedHour=(t+2.2*e)%24,a=!0}const r=1-Math.exp(-10*e);Math.abs($.targetCamera.yaw-$.camera.yaw)+Math.abs($.targetCamera.pitch-$.camera.pitch)+Math.abs($.targetCamera.distance-$.camera.distance)+Math.abs($.targetCamera.targetX-$.camera.targetX)+Math.abs($.targetCamera.targetZ-$.camera.targetZ)>.0015?($.camera.yaw+=($.targetCamera.yaw-$.camera.yaw)*r,$.camera.pitch+=($.targetCamera.pitch-$.camera.pitch)*r,$.camera.distance+=($.targetCamera.distance-$.camera.distance)*r,$.camera.targetX+=($.targetCamera.targetX-$.camera.targetX)*r,$.camera.targetZ+=($.targetCamera.targetZ-$.camera.targetZ)*r,a=!0):$.camera={...$.targetCamera};const i=1-Math.exp(-8*e);for(const t of $.snapshot.rooms){const e=t.covers.length?t.covers.reduce((t,e)=>t+e.position,0)/t.covers.length/100:1,r=$.animatedCovers[t.area_id]??e;Math.abs(e-r)>.003?($.animatedCovers[t.area_id]=r+(e-r)*i,a=!0):$.animatedCovers[t.area_id]=e;const n=t.lights.filter(t=>t.on).reduce((t,e)=>t+Math.max(.15,e.brightness),0),s=n>0?Math.min(1.25,.45+.48*n):0,o=$.animatedLights[t.area_id]??s;Math.abs(s-o)>.004?($.animatedLights[t.area_id]=o+(s-o)*i,a=!0):$.animatedLights[t.area_id]=s}const n=S();F();(t=>{if(!s)return;if(!$.showLabels)return void(s.innerHTML="");const e=A(),a=new Map(e.map(t=>[t.area_id,t])),r=new Map;s.querySelectorAll("[data-s3d-label]").forEach(t=>{const e=t.getAttribute("data-s3d-label");e&&r.set(e,t)});const i=new Set;for(const e of t){const t=a.get(e.area_id);if(!t)continue;i.add(e.area_id);let n=r.get(e.area_id);if(!n){const t=document.createElement("button");t.type="button",t.className="s3d-room-pill",t.setAttribute("data-s3d-label",e.area_id),s.appendChild(t),n=t}const o=t.lights.filter(t=>t.on).length,d=t.climates.some(t=>t.active),l=t.fans.some(t=>t.on);n.setAttribute("data-selected",$.selectedAreaId===t.area_id?"true":"false"),n.setAttribute("data-lit",o>0?"true":"false"),n.style.display=e.visible?"":"none",n.style.transform=`translate(-50%, -50%) translate(${Math.round(e.x)}px, ${Math.round(e.y)}px)`;const c=[];if(o>0&&c.push('<span class="s3d-dot s3d-dot--light" title="灯光开启"></span>'),t.covers.length>0){const e=Math.round(t.covers.reduce((t,e)=>t+e.position,0)/t.covers.length);c.push(`<span class="s3d-pill-meta">${e}%</span>`)}d&&c.push('<span class="s3d-dot s3d-dot--ac" title="空调运行中"></span>'),l&&c.push('<span class="s3d-dot s3d-dot--fan" title="风扇运行中"></span>'),t.temp&&c.push(`<span class="s3d-pill-meta">${Ma(t.temp)}</span>`);const p=`<span class="s3d-pill-name">${Ma(t.name)}</span>${c.join("")}`;n.innerHTML!==p&&(n.innerHTML=p)}r.forEach((t,e)=>{i.has(e)||t.remove()})})($.renderer.render({snapshot:$.snapshot,activeFloor:$.activeFloor,style:$.style,solar:n,camera:$.camera,selectedAreaId:$.selectedAreaId,hoveredAreaId:$.hoveredAreaId,animatedCovers:$.animatedCovers,animatedLights:$.animatedLights,elapsedSec:$.elapsedSec,customModelVertices:$.customModelVertices})),a||(()=>{if($.playingTimelapse)return!0;const t=A();for(const e of t){if(e.fans.some(t=>t.on))return!0;if(e.climates.some(t=>t.active))return!0}return!1})()?$.rafId=requestAnimationFrame(E):$.lastFrameMs=0};$.requestRender=()=>{null==$.rafId&&($.rafId=requestAnimationFrame(E))};let N=!1,B=0,T=0,z=0;const L=e=>{if(!dr(t)&&(0===e.button||"mouse"!==e.pointerType)&&(N=!0,B=0,T=e.clientX,z=e.clientY,i.setPointerCapture))try{i.setPointerCapture(e.pointerId)}catch{}},I=()=>{const t=new Map;if($.activeFloor!==ra)return t.set($.activeFloor,0),t;const e=Array.from(new Set($.snapshot.rooms.map(t=>t.floor))).sort((t,e)=>t-e);return e.forEach((e,a)=>t.set(e,2.15*a)),t},P=e=>{if(dr(t))return;if(N){const t=e.clientX-T,a=e.clientY-z;return T=e.clientX,z=e.clientY,B+=Math.hypot(t,a),$.targetCamera.yaw-=.0085*t,$.targetCamera.pitch=or($.targetCamera.pitch+.0065*a,.28,1.48),void $.requestRender()}const a=$.renderer.pickRoomAt(e.clientX,e.clientY,A(),I());a!==$.hoveredAreaId&&($.hoveredAreaId=a,i.style.cursor=a?"pointer":"grab",$.requestRender())},D=t=>{if(N){if(N=!1,i.releasePointerCapture)try{i.releasePointerCapture(t.pointerId)}catch{}if(B<6){const e=$.renderer.pickRoomAt(t.clientX,t.clientY,A(),I());$.selectedAreaId=e===$.selectedAreaId?null:e,C(),$.requestRender()}}},O=e=>{if(dr(t))return;e.preventDefault();const a=Math.max($.snapshot.bounds.width,$.snapshot.bounds.depth,3.6);$.targetCamera.distance=or($.targetCamera.distance*(1+.001*e.deltaY),.72*a,2.4*a),$.requestRender()};i.addEventListener("pointerdown",L),i.addEventListener("pointermove",P),i.addEventListener("pointerup",D),i.addEventListener("pointercancel",D),i.addEventListener("wheel",O,{passive:!1});const j=t=>{t.style&&($.style=t.style),null!=t.north_angle&&($.northAngle=t.north_angle),t.camera_preset&&($.cameraPreset=t.camera_preset,$.targetCamera=er(t.camera_preset,$.snapshot.bounds)),null!=t.show_labels&&($.showLabels=t.show_labels),null!=t.show_time_scrubber&&($.showScrubber=t.show_time_scrubber),void 0!==t.custom_model_url&&($.snapshot.config.custom_model_url=t.custom_model_url||void 0,M(t.custom_model_url));const e=new Set(t.hidden_areas||[]);if($.snapshot.config.hidden_areas=e.size?Array.from(e):void 0,Array.isArray(t.rooms)&&t.rooms.length){const a=new Map(t.rooms.map(t=>[t.area_id,t])),r=$.baseRooms.filter(t=>!e.has(t.area_id)),i=r.length?r:$.baseRooms;$.snapshot.rooms=i.map(t=>{const e=a.get(t.area_id);if(!e)return t;const r=void 0!==e.floor?e.floor:t.floor;return{...t,room_type:e.room_type||t.room_type,floor:r,floor_name:oa(r,r===t.floor?t.floor_name:void 0),x:e.x,y:e.y,w:e.w,h:e.h,windows:e.windows?[...e.windows]:t.windows}}),$.snapshot.bounds=cr($.snapshot.rooms);const n=er($.cameraPreset,$.snapshot.bounds);$.targetCamera.targetX=n.targetX,$.targetCamera.targetZ=n.targetZ}F(),$.requestRender()},R=e=>{if(dr(t))return;const a=e.target;if(!a)return;const r=a.closest("[data-s3d-label]");if(r){const t=r.getAttribute("data-s3d-label");return $.selectedAreaId=t===$.selectedAreaId?null:t,C(),void $.requestRender()}const i=a.closest("[data-s3d-cam]");if(i){const t=i.getAttribute("data-s3d-cam")||"iso";return $.cameraPreset=t,$.targetCamera=er(t,$.snapshot.bounds),F(),void $.requestRender()}const n=a.closest("[data-s3d-floor]");if(n)return $.activeFloor=Number(n.getAttribute("data-s3d-floor")||1),$.selectedAreaId=null,C(),F(),void $.requestRender();const s=a.closest("[data-s3d-action]");if(s){const e=s.getAttribute("data-s3d-action");if("close-popover"===e)$.selectedAreaId=null,C(),$.requestRender();else if("live-sun"===e)$.simulatedHour=null,$.playingTimelapse=!1,F(),$.requestRender();else if("toggle-play"===e)$.playingTimelapse=!$.playingTimelapse,$.playingTimelapse&&null===$.simulatedHour&&($.simulatedHour=S().hour),F(),$.requestRender();else if("cycle-style"===e){const t=rr.indexOf($.style);$.style=rr[(t+1)%rr.length],F(),$.requestRender()}else if("open-customizer"===e){const e={style:$.style,north_angle:$.northAngle,camera_preset:$.cameraPreset,show_labels:$.showLabels,show_time_scrubber:$.showScrubber,hidden_areas:$.snapshot.config.hidden_areas?[...$.snapshot.config.hidden_areas]:void 0,custom_model_url:$.snapshot.config.custom_model_url,rooms:$.snapshot.rooms.map(t=>({area_id:t.area_id,label:t.name,room_type:t.room_type,floor:t.floor,x:t.x,y:t.y,w:t.w,h:t.h,windows:[...t.windows]}))};Xa({initialConfig:e,currentRooms:$.snapshot.rooms,allAreas:$.snapshot.all_areas,onCustomModelParsed:(t,e)=>M(e,t),onPreview:t=>j(t),onSave:e=>{j(e),lr(e,t)},onResetAuto:()=>($.snapshot.rooms=pr($.baseRooms),$.snapshot.bounds=cr($.snapshot.rooms),M(""),{style:"architectural",north_angle:0,camera_preset:"iso",show_labels:!0,show_time_scrubber:!0,hidden_areas:[],custom_model_url:"",rooms:$.baseRooms.map(t=>({area_id:t.area_id,label:t.name,room_type:t.room_type,floor:t.floor,x:t.x,y:t.y,w:t.w,h:t.h,windows:[...t.windows]}))}),onCancel:()=>j(e)})}return}const o=a.closest("[data-s3d-open-area]");if(o){const t=o.getAttribute("data-s3d-open-area");if(t){const e=window;o.dispatchEvent(new CustomEvent("hdp-open-area",{detail:{areaId:t},bubbles:!0,composed:!0})),"function"==typeof e.hdpShowView?e.hdpShowView(t,!1):($.selectedAreaId=null,C(),$.requestRender())}return}const d=a.closest("[data-s3d-room-all-lights]");if(d){const t=d.getAttribute("data-s3d-room-all-lights"),e="on"===d.getAttribute("data-target-state"),a=$.snapshot.rooms.find(e=>e.area_id===t);if(a&&a.lights.length){const t=a.lights.map(t=>t.entity_id);for(const t of a.lights)t.on=e,e&&t.brightness<=.05&&(t.brightness=.85);sr("light",e?"turn_on":"turn_off",{entity_id:t}),C(),F(),$.requestRender()}return}const l=a.closest("[data-s3d-toggle-light]");if(l){const t=l.getAttribute("data-s3d-toggle-light")||"";for(const e of $.snapshot.rooms){const a=e.lights.find(e=>e.entity_id===t);if(a){a.on=!a.on,a.on&&a.brightness<=.05&&(a.brightness=.85),sr("light","toggle",{entity_id:t}),C(),F(),$.requestRender();break}}return}const c=a.closest("[data-s3d-cover-preset]");if(c){const t=c.getAttribute("data-s3d-cover-preset")||"",e=or(Number(c.getAttribute("data-pos")||0),0,100);for(const a of $.snapshot.rooms){const r=a.covers.find(e=>e.entity_id===t);if(r){r.position=e,r.state=0===e?"closed":"open",sr("cover","set_cover_position",{entity_id:t,position:e}),C(),F(),$.requestRender();break}}return}const p=a.closest("[data-s3d-climate-mode]");if(p){const t=p.getAttribute("data-s3d-climate-mode")||"",e=p.getAttribute("data-mode")||"off";for(const a of $.snapshot.rooms){const r=a.climates.find(e=>e.entity_id===t);if(r){r.mode=e,r.active="off"!==e,sr("climate","set_hvac_mode",{entity_id:t,hvac_mode:e}),C(),F(),$.requestRender();break}}return}const h=a.closest("[data-s3d-toggle-fan]");if(h){const t=h.getAttribute("data-s3d-toggle-fan")||"";for(const e of $.snapshot.rooms){const a=e.fans.find(e=>e.entity_id===t);if(a){a.on=!a.on,a.on&&a.percentage<=0&&(a.percentage=60),sr("fan","toggle",{entity_id:t}),C(),F(),$.requestRender();break}}}},U=t=>{const e=t.target;if(!e)return;if(e.hasAttribute("data-s3d-time-slider"))return $.playingTimelapse=!1,$.simulatedHour=or(Number(e.value||12),0,24),F(),void $.requestRender();const a=e.getAttribute("data-s3d-cover-slider");if(a){const t=or(Math.round(Number(e.value||0)),0,100);for(const e of $.snapshot.rooms){const r=e.covers.find(t=>t.entity_id===a);if(r){r.position=t,r.state=0===t?"closed":"open";const e=o?.querySelector(`[data-s3d-cover-val="${a}"]`);e&&(e.textContent=`${t}%`),$.requestRender();break}}return}const r=e.getAttribute("data-s3d-light-bri");if(r){const t=or(Math.round(Number(e.value||0)),1,100);for(const e of $.snapshot.rooms){const a=e.lights.find(t=>t.entity_id===r);if(a){a.on=!0,a.brightness=t/100;const e=o?.querySelector("[data-s3d-bri-val]");e&&(e.textContent=`${t}%`),$.requestRender();break}}return}const i=e.getAttribute("data-s3d-light-ct");if(i){const t=or(Math.round(Number(e.value||3500)),1800,6500);for(const e of $.snapshot.rooms){const a=e.lights.find(t=>t.entity_id===i);if(a){a.on=!0,a.kelvin=t,a.rgb=Je({color_temp_kelvin:t});const e=o?.querySelector("[data-s3d-ct-val]");e&&(e.textContent=`${t}K`),$.requestRender();break}}}},H=t=>{const e=t.target;if(!e)return;const a=e.getAttribute("data-s3d-cover-slider");if(a){return void sr("cover","set_cover_position",{entity_id:a,position:or(Math.round(Number(e.value||0)),0,100)})}const r=e.getAttribute("data-s3d-light-bri");if(r){return void sr("light","turn_on",{entity_id:r,brightness_pct:or(Math.round(Number(e.value||0)),1,100)})}const i=e.getAttribute("data-s3d-light-ct");if(i){sr("light","turn_on",{entity_id:i,color_temp_kelvin:or(Math.round(Number(e.value||3500)),1800,6500)})}};t.addEventListener("click",R),t.addEventListener("input",U),t.addEventListener("change",H),$.applyLiveState=(t,e)=>{if(!t||!e)return;const a=e.attributes||{};let r=!1;if("sun.sun"===t){const t=Number(a.azimuth),e=Number(a.elevation);Number.isFinite(t)&&Number.isFinite(e)&&($.snapshot.sun={source:"sun.sun",azimuth:(t%360+360)%360,elevation:or(e,-90,90),state:e>=0?"above_horizon":"below_horizon"},r=!0)}else if(t.startsWith("weather."))$.snapshot.weather_condition=String(e.state||""),r=!0;else if(t.startsWith("light."))for(const i of $.snapshot.rooms){const n=i.lights.find(e=>e.entity_id===t);if(!n)continue;n.on="on"===e.state;const s=Number(a.brightness);n.brightness=n.on?Number.isFinite(s)?or(s/255,.05,1):.85:0,n.rgb=Je(a);const o=Number(a.color_temp_kelvin)||(Number(a.color_temp)?Math.round(1e6/Number(a.color_temp)):void 0);o&&(n.kelvin=o),r=!0}else if(t.startsWith("cover."))for(const i of $.snapshot.rooms){const n=i.covers.find(e=>e.entity_id===t);if(!n)continue;const s=Number(a.current_position);n.position=Number.isFinite(s)?or(Math.round(s),0,100):"closed"===e.state?0:100,n.state=String(e.state||"open"),r=!0}else if(t.startsWith("climate."))for(const i of $.snapshot.rooms){const n=i.climates.find(e=>e.entity_id===t);n&&(n.mode=String(e.state||"off").toLowerCase(),n.active=!["off","unavailable","unknown","idle"].includes(n.mode),Number.isFinite(Number(a.temperature))&&(n.target_temp=Number(a.temperature)),r=!0)}else if(t.startsWith("fan."))for(const i of $.snapshot.rooms){const n=i.fans.find(e=>e.entity_id===t);if(!n)continue;n.on="on"===e.state;const s=Number(a.percentage);n.percentage=Number.isFinite(s)?or(Math.round(s),0,100):n.on?60:0,r=!0}r&&($.selectedAreaId&&C(),F(),$.requestRender())};const W=()=>{const t=n.getBoundingClientRect(),e=t.width||n.clientWidth||640,a=t.height||n.clientHeight||360;$.renderer.resize(e,a),$.requestRender()};"undefined"!=typeof ResizeObserver&&($.resizeObserver=new ResizeObserver(W),$.resizeObserver.observe(n)),"undefined"!=typeof IntersectionObserver&&($.intersectionObserver=new IntersectionObserver(t=>{const e=t[0];e&&($.visible=e.isIntersecting,$.visible&&$.requestRender())},{threshold:.05}),$.intersectionObserver.observe(t));const V=()=>{!document.hidden&&$.visible&&$.requestRender()};return document.addEventListener("visibilitychange",V),$.dispose=()=>{null!=$.rafId&&cancelAnimationFrame($.rafId),$.resizeObserver&&$.resizeObserver.disconnect(),$.intersectionObserver&&$.intersectionObserver.disconnect(),document.removeEventListener("visibilitychange",V),i.removeEventListener("pointerdown",L),i.removeEventListener("pointermove",P),i.removeEventListener("pointerup",D),i.removeEventListener("pointercancel",D),i.removeEventListener("wheel",O),t.removeEventListener("click",R),t.removeEventListener("input",U),t.removeEventListener("change",H),$.renderer.dispose(),nr.delete($),delete t.__hdpScene3DMounted},t.__hdpScene3DMounted=$,nr.add($),W(),F(),r.config.custom_model_url&&M(r.config.custom_model_url),$.requestRender(),$.dispose}function ur(t,e){for(const a of Array.from(nr))a.container.isConnected?a.applyLiveState(t,e):a.dispose()}function mr(t,e){const a=e.hdp_config?.permissions;return(!a?.restrict_settings||!0===t.user?.is_admin)&&(!a?.restrict_non_admin||!0===t.user?.is_admin)}const fr={architectural:"白模",nordic_warm:"暖居",midnight_glass:"暗夜",blueprint_cad:"蓝图"};class gr extends st{constructor(){super(...arguments),this.themeMode="dark",this._disposeScene=null,this._lastStatesRef=null,this._lastThemeMode=null,this._lastSceneCfgKey="",this._mountedOnce=!1}setConfig(t){this.config=t}getCardSize(){return 6}disconnectedCallback(){super.disconnectedCallback(),this._disposeScene&&(this._disposeScene(),this._disposeScene=null),this._mountedOnce=!1}firstUpdated(){this._mountIfNeeded()}updated(){const t=JSON.stringify(this.config?.hdp_config?.home?.scene_3d||null),e=null!==this._lastThemeMode&&this._lastThemeMode!==this.themeMode,a=""!==this._lastSceneCfgKey&&this._lastSceneCfgKey!==t;if(this._mountedOnce&&(e||a)&&(this._disposeScene&&(this._disposeScene(),this._disposeScene=null),this._mountedOnce=!1),!this._mountedOnce)return void this._mountIfNeeded();if(!this.hass?.states||this.hass.states===this._lastStatesRef)return;const r=this._lastStatesRef||{},i=this.hass.states;this._lastStatesRef=i;for(const t of Object.keys(i))r[t]!==i[t]&&ur(t,i[t])}_mountIfNeeded(){if(!this.hass||this._mountedOnce)return;const t=this.renderRoot.querySelector('[data-hdp-scene3d="true"]');if(!t)return;const e=this.config||{},a="dark"===this.themeMode;this._lastThemeMode=this.themeMode;const r=ka(this.hass,e,{canCustomize:mr(this.hass,e),darkMode:a}),i=t.querySelector("[data-scene3d-payload]");if(!i)return;i.setAttribute("data-scene3d-payload",JSON.stringify(r));const n=Ke({sun:r.sun,northAngle:r.config.north_angle,weatherCondition:r.weather_condition,darkMode:a||"midnight_glass"===r.config.style||"blueprint_cad"===r.config.style}),s=t.querySelector("[data-s3d-solar-phase]");s&&(s.textContent=n.phaseLabel);const o=t.querySelector("[data-s3d-solar-meta]");o&&(o.textContent=`实时太阳 · 方位 ${Math.round(n.azimuth)}° · 仰角 ${n.elevation>=0?"+":""}${Math.round(n.elevation)}°`);const d=t.querySelector("[data-s3d-time-label]");d&&(d.textContent=Qe(n.hour));const l=t.querySelector('[data-s3d-action="cycle-style"]');l&&(l.textContent=`风格：${fr[r.config.style]||"白模"}`);const c=t.querySelector(".s3d-stage");if(c){const t=!a&&"midnight_glass"!==r.config.style&&"blueprint_cad"!==r.config.style,e="midnight_glass"===r.config.style?"#090E1A":"blueprint_cad"===r.config.style?"#071326":t&&n.elevation<0?"#E8EFF8":n.skyTop,i="midnight_glass"===r.config.style?"#172033":"blueprint_cad"===r.config.style?"#102A4C":t&&n.elevation<0?"#D4DFEE":n.skyBottom;c.style.background=`linear-gradient(180deg, ${e} 0%, ${i} 100%)`}this._disposeScene=hr(t),this._mountedOnce=Boolean(this._disposeScene),this._lastStatesRef=this.hass.states,this._lastSceneCfgKey=JSON.stringify(e?.hdp_config?.home?.scene_3d||null)}render(){return U`
      <div class="s3d-card" data-hdp-scene3d="true" data-theme="${this.themeMode}">
        <div class="s3d-stage">
          <canvas class="s3d-canvas" aria-label="3D 交互光影智能家居模型"></canvas>
          <div class="s3d-labels"></div>
          <div class="s3d-hud-top">
            <div class="s3d-hud-left">
              <div class="s3d-solar-badge">
                <div class="s3d-solar-title">
                  <span class="s3d-solar-dot" aria-hidden="true"></span>
                  <span data-s3d-solar-phase>实时光影</span>
                </div>
                <div class="s3d-solar-meta">
                  <span data-s3d-solar-meta>实时太阳</span>
                  <span> · </span>
                  <span data-s3d-summary>加载中</span>
                </div>
              </div>
              <div class="s3d-floor-tabs" data-s3d-floor-tabs style="display:none" role="tablist" aria-label="楼层切换"></div>
            </div>
            <div class="s3d-hud-right">
              <div class="s3d-cam-group" role="group" aria-label="3D 视角预设">
                <button type="button" class="s3d-hud-btn" data-s3d-cam="iso" data-active="true">沙盘</button>
                <button type="button" class="s3d-hud-btn" data-s3d-cam="top" data-active="false">俯视</button>
                <button type="button" class="s3d-hud-btn" data-s3d-cam="low" data-active="false">沉浸</button>
              </div>
              <button type="button" class="s3d-hud-btn" data-s3d-action="cycle-style" title="切换 3D 风格">风格：白模</button>
              <button type="button" class="s3d-hud-btn s3d-hud-btn--accent" data-s3d-action="open-customizer">定制户型</button>
            </div>
          </div>
          <div class="s3d-popover" style="display:none" role="region" aria-label="房间实时控制"></div>
          <div class="s3d-scrubber">
            <button type="button" class="s3d-play-btn" data-s3d-action="toggle-play" aria-label="播放24小时光影变化" aria-pressed="false">▶</button>
            <input type="range" class="s3d-time-slider" min="0" max="24" step="0.1" value="12" data-s3d-time-slider aria-label="模拟24小时太阳光影" />
            <span class="s3d-time-val" data-s3d-time-label>12:00</span>
            <button type="button" class="s3d-hud-btn" data-s3d-action="live-sun" data-active="true">实时太阳</button>
          </div>
        </div>
        <div class="s3d-payload" data-scene3d-payload="" hidden></div>
      </div>
    `}}gr.properties={hass:{attribute:!1},config:{attribute:!1},themeMode:{type:String}},gr.styles=[ye,n`
      :host {
        display: block;
        width: 100%;
        min-width: 0;
        container-type: inline-size;
      }

      .s3d-card {
        position: relative;
        display: flex;
        flex-direction: column;
        width: 100%;
        min-height: clamp(500px, 62vh, 680px);
        border-radius: calc(var(--hdp-radius, 20px) + 2px);
        overflow: hidden;
        border: 1px solid var(--hdp-border);
        box-shadow: var(--hdp-shadow-card);
        background: var(--hdp-surface-card);
        user-select: none;
        -webkit-user-select: none;
      }

      .s3d-stage {
        position: relative;
        flex: 1 1 auto;
        width: 100%;
        min-height: clamp(500px, 62vh, 680px);
        overflow: hidden;
        transition: background 0.45s ease;
      }

      .s3d-canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        display: block;
        touch-action: none;
        cursor: grab;
      }
      .s3d-canvas:active { cursor: grabbing; }

      .s3d-labels {
        position: absolute;
        inset: 0;
        pointer-events: none;
        overflow: hidden;
        z-index: 3;
      }

      .s3d-room-pill {
        position: absolute;
        left: 0;
        top: 0;
        pointer-events: auto;
        appearance: none;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 10px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.28);
        background: rgba(15, 23, 42, 0.66);
        backdrop-filter: blur(10px) saturate(150%);
        -webkit-backdrop-filter: blur(10px) saturate(150%);
        color: #F8FAFC;
        font: inherit;
        font-size: 11px;
        font-weight: 650;
        white-space: nowrap;
        cursor: pointer;
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.24);
        transition: border-color 0.16s ease, background 0.16s ease;
      }
      .s3d-room-pill:hover {
        background: rgba(15, 23, 42, 0.84);
        border-color: rgba(255, 255, 255, 0.55);
      }
      .s3d-room-pill[data-selected="true"] {
        background: var(--hdp-primary, #5B7CFA);
        border-color: rgba(255, 255, 255, 0.85);
      }
      .s3d-room-pill[data-lit="true"]:not([data-selected="true"]) {
        border-color: rgba(251, 191, 36, 0.68);
      }
      .s3d-pill-meta { font-size: 10px; opacity: 0.85; font-variant-numeric: tabular-nums; }
      .s3d-dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }
      .s3d-dot--light { background: #FBBF24; box-shadow: 0 0 8px #FBBF24; }
      .s3d-dot--ac { background: #38BDF8; box-shadow: 0 0 8px #38BDF8; }
      .s3d-dot--fan { background: #34D399; box-shadow: 0 0 8px #34D399; }

      .s3d-hud-top {
        position: absolute;
        top: 14px;
        left: 14px;
        right: 14px;
        z-index: 5;
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 10px;
        pointer-events: none;
      }
      .s3d-hud-left,
      .s3d-hud-right {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        pointer-events: auto;
      }
      .s3d-solar-badge {
        display: flex;
        flex-direction: column;
        gap: 2px;
        padding: 8px 13px;
        border-radius: 14px;
        background: rgba(15, 23, 42, 0.56);
        border: 1px solid rgba(255, 255, 255, 0.22);
        backdrop-filter: blur(14px) saturate(160%);
        -webkit-backdrop-filter: blur(14px) saturate(160%);
        color: #F8FAFC;
      }
      .s3d-solar-title { display: flex; align-items: center; gap: 6px; font-size: 12.5px; font-weight: 700; }
      .s3d-solar-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: linear-gradient(135deg, #FDE047, #F97316);
        box-shadow: 0 0 10px rgba(251, 191, 36, 0.85);
      }
      .s3d-solar-meta { font-size: 10.5px; color: rgba(241, 245, 249, 0.82); font-variant-numeric: tabular-nums; }

      .s3d-floor-tabs,
      .s3d-cam-group {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        padding: 3px;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.54);
        border: 1px solid rgba(255, 255, 255, 0.20);
        backdrop-filter: blur(12px);
      }
      .s3d-hud-btn {
        appearance: none;
        border: 1px solid rgba(255, 255, 255, 0.18);
        border-radius: 999px;
        padding: 5px 11px;
        min-height: 28px;
        background: rgba(15, 23, 42, 0.56);
        color: rgba(248, 250, 252, 0.94);
        font: inherit;
        font-size: 11px;
        font-weight: 650;
        cursor: pointer;
        backdrop-filter: blur(12px);
        white-space: nowrap;
        transition: background 0.16s ease;
      }
      .s3d-cam-group .s3d-hud-btn,
      .s3d-floor-tabs .s3d-hud-btn {
        background: transparent;
        border-color: transparent;
        backdrop-filter: none;
        min-height: 24px;
        padding: 3px 9px;
      }
      .s3d-hud-btn:hover { background: rgba(255, 255, 255, 0.18); color: #fff; }
      .s3d-hud-btn[data-active="true"] {
        background: var(--hdp-primary, #5B7CFA);
        border-color: rgba(255, 255, 255, 0.35);
        color: #fff;
      }
      .s3d-hud-btn--accent {
        background: var(--hdp-primary, #5B7CFA);
        border-color: rgba(255, 255, 255, 0.32);
        color: #fff;
      }

      .s3d-scrubber {
        position: absolute;
        left: 14px;
        bottom: 14px;
        z-index: 5;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 7px 12px;
        border-radius: 14px;
        background: rgba(15, 23, 42, 0.62);
        border: 1px solid rgba(255, 255, 255, 0.20);
        backdrop-filter: blur(14px) saturate(160%);
        color: #F8FAFC;
        width: min(460px, calc(100% - 28px));
      }
      .s3d-play-btn {
        appearance: none;
        width: 28px;
        height: 28px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.28);
        background: rgba(255, 255, 255, 0.14);
        color: #fff;
        font-size: 11px;
        cursor: pointer;
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .s3d-time-slider {
        flex: 1 1 auto;
        min-width: 80px;
        height: 6px;
        appearance: none;
        -webkit-appearance: none;
        border-radius: 999px;
        background: linear-gradient(90deg, #1E293B 0%, #312E81 18%, #F59E0B 28%, #38BDF8 50%, #F97316 76%, #1E1B4B 90%, #0F172A 100%);
        outline: none;
        cursor: pointer;
      }
      .s3d-time-slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: #fff;
        border: 2px solid var(--hdp-primary, #5B7CFA);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
      }
      .s3d-time-val { font-size: 11.5px; font-weight: 700; font-variant-numeric: tabular-nums; min-width: 38px; text-align: center; }

      .s3d-popover {
        position: absolute;
        top: 58px;
        right: 14px;
        bottom: 14px;
        z-index: 6;
        width: min(300px, calc(100% - 28px));
        overflow-y: auto;
        padding: 14px;
        border-radius: 16px;
        background: var(--hdp-surface-card-strong);
        border: 1px solid var(--hdp-border-strong);
        box-shadow: 0 18px 42px rgba(0, 0, 0, 0.34);
        backdrop-filter: blur(20px) saturate(160%);
        color: var(--hdp-text);
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .s3d-pop-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-bottom: 8px; border-bottom: 1px solid var(--hdp-border); }
      .s3d-pop-head strong { font-size: 14px; font-weight: 700; }
      .s3d-pop-temp { margin-left: 6px; font-size: 11px; font-weight: 700; color: var(--hdp-primary); }
      .s3d-pop-head-actions { display: flex; align-items: center; gap: 6px; }
      .s3d-pop-close {
        appearance: none;
        width: 26px;
        height: 26px;
        border-radius: 50%;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
        color: var(--hdp-text-secondary);
        font-size: 15px;
        cursor: pointer;
      }
      .s3d-pop-group { display: grid; gap: 7px; }
      .s3d-pop-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .s3d-pop-label { font-size: 11px; font-weight: 700; color: var(--hdp-text-secondary); }
      .s3d-sub-name { font-size: 12px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .s3d-val-pill { font-size: 11px; font-weight: 700; color: var(--hdp-primary); font-variant-numeric: tabular-nums; }
      .s3d-chip-wrap { display: flex; flex-wrap: wrap; gap: 5px; }
      .s3d-chip-btn,
      .s3d-mini-btn {
        appearance: none;
        padding: 5px 9px;
        border-radius: 999px;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
        color: var(--hdp-text);
        font: inherit;
        font-size: 11px;
        font-weight: 650;
        cursor: pointer;
      }
      .s3d-chip-btn[data-active="true"],
      .s3d-mini-btn[data-active="true"] {
        background: var(--hdp-primary);
        border-color: var(--hdp-primary);
        color: #fff;
      }
      .s3d-slider-row { display: flex; align-items: center; gap: 8px; font-size: 11px; color: var(--hdp-text-secondary); }
      .s3d-slider-row input[type="range"] { flex: 1 1 auto; accent-color: var(--hdp-primary); cursor: pointer; }
      .s3d-cover-row { display: grid; gap: 4px; }
      .s3d-pop-empty { font-size: 12px; color: var(--hdp-text-muted); padding: 4px 0; }

      @container (max-width: 580px) {
        .s3d-card,
        .s3d-stage { min-height: 380px; }
        .s3d-cam-group, .s3d-solar-meta, .s3d-pill-meta { display: none; }
        .s3d-scrubber { width: calc(100% - 20px); left: 10px; bottom: 10px; }
      }

      /* Light-mode harmonized frosted studio HUD */
      .s3d-card[data-theme="light"] .s3d-solar-badge,
      .s3d-card[data-theme="light"] .s3d-floor-tabs,
      .s3d-card[data-theme="light"] .s3d-cam-group,
      .s3d-card[data-theme="light"] .s3d-scrubber,
      .s3d-card[data-theme="light"] .s3d-hud-btn:not([data-active="true"]):not(.s3d-hud-btn--accent) {
        background: rgba(255, 255, 255, 0.78);
        border-color: rgba(15, 23, 42, 0.12);
        color: #0F172A;
        box-shadow: 0 6px 20px rgba(15, 23, 42, 0.08);
      }
      .s3d-card[data-theme="light"] .s3d-solar-meta {
        color: rgba(30, 41, 59, 0.72);
      }
      .s3d-card[data-theme="light"] .s3d-cam-group .s3d-hud-btn:not([data-active="true"]),
      .s3d-card[data-theme="light"] .s3d-floor-tabs .s3d-hud-btn:not([data-active="true"]) {
        background: transparent;
        border-color: transparent;
        box-shadow: none;
        color: rgba(15, 23, 42, 0.78);
      }
      .s3d-card[data-theme="light"] .s3d-hud-btn:not([data-active="true"]):not(.s3d-hud-btn--accent):hover {
        background: rgba(255, 255, 255, 0.94);
        color: #0F172A;
      }
      .s3d-card[data-theme="light"] .s3d-play-btn {
        background: rgba(15, 23, 42, 0.08);
        border-color: rgba(15, 23, 42, 0.14);
        color: #0F172A;
      }
      .s3d-card[data-theme="light"] .s3d-room-pill:not([data-selected="true"]) {
        background: rgba(255, 255, 255, 0.84);
        border-color: rgba(15, 23, 42, 0.14);
        color: #0F172A;
        box-shadow: 0 4px 14px rgba(15, 23, 42, 0.10);
      }
      .s3d-card[data-theme="light"] .s3d-room-pill[data-lit="true"]:not([data-selected="true"]) {
        border-color: rgba(217, 119, 6, 0.60);
      }
    `],customElements.get("hdp-scene3d-card")||customElements.define("hdp-scene3d-card",gr);class br extends st{constructor(){super(...arguments),this.yaml="",this.htmlContent="",this.cardTitle="",this._lastRenderedHtml="",this._boundClick=t=>this._handleClick(t)}connectedCallback(){super.connectedCallback(),this.addEventListener("click",this._boundClick)}disconnectedCallback(){super.disconnectedCallback(),this.removeEventListener("click",this._boundClick)}setConfig(t){this.htmlContent=t.content||"",this.yaml=t.yaml||"",this.cardTitle=t.title||""}getCardSize(){return 4}_resolveHtml(){if(this.htmlContent)return Ae(this.htmlContent);if(this.yaml){return Ae(ke(this.yaml).html)}return""}updated(){const t=this.renderRoot.querySelector(".ai-canvas");if(!t)return;const e=this._resolveHtml();e!==this._lastRenderedHtml&&(t.innerHTML=e,this._lastRenderedHtml=e),this._syncLiveEntities(t)}_syncLiveEntities(t){if(!this.hass)return;const e=this.hass.states;t.querySelectorAll("[data-state-text]").forEach(t=>{const a=t.getAttribute("data-entity")||t.closest("[data-entity]")?.getAttribute("data-entity");if(!a)return;const r=e[a];if(!r)return void(t.textContent="--");const i=r.state,n=t.getAttribute("data-decimals"),s=t.getAttribute("data-unit");let o=i;null!==n&&""!==i.trim()&&Number.isFinite(Number(i))&&(o=Number(i).toFixed(Math.max(0,Math.min(4,Number(n))))),s&&(o=`${o} ${s}`),t.textContent=o}),t.querySelectorAll("[data-bar-entity]").forEach(t=>{const a=t.getAttribute("data-bar-entity");if(!a)return;const r=e[a],i=Number(t.getAttribute("data-bar-max"))||100,n=r?Number(r.state):NaN,s=Number.isFinite(n)&&i>0?Math.max(0,Math.min(100,n/i*100)):0;t.style.width=`${s.toFixed(1)}%`,t.hasAttribute("data-bar-auto-color")&&(t.style.background=s>=85?"#fb7185":s>=60?"#fbbf24":"#34d399")}),t.querySelectorAll("[data-bar-num-entity][data-bar-den-entity]").forEach(t=>{const a=t.getAttribute("data-bar-num-entity"),r=t.getAttribute("data-bar-den-entity");if(!a||!r)return;const i=Number(e[a]?.state),n=Number(e[r]?.state),s=Number.isFinite(i)&&Number.isFinite(n)&&n>0?Math.max(0,Math.min(100,i/n*100)):0;t.style.width=`${s.toFixed(1)}%`,t.hasAttribute("data-bar-auto-color")&&(t.style.background=s>=85?"#fb7185":s>=60?"#fbbf24":"#34d399")}),t.querySelectorAll("[data-ratio-pct][data-num-entity][data-den-entity]").forEach(t=>{const a=t.getAttribute("data-num-entity"),r=t.getAttribute("data-den-entity");if(!a||!r)return;const i=Number(e[a]?.state),n=Number(e[r]?.state);t.textContent=Number.isFinite(i)&&Number.isFinite(n)&&n>0?`${Math.max(0,Math.min(100,i/n*100)).toFixed(1)}%`:"--"}),t.querySelectorAll("[data-active-entity]").forEach(t=>{const a=t.getAttribute("data-active-entity");if(!a)return;const r=e[a],i=Boolean(r&&"off"!==r.state&&"unavailable"!==r.state&&"unknown"!==r.state&&"0"!==r.state);t.setAttribute("data-active",i?"true":"false")})}_handleClick(t){const e=t.composedPath();for(const a of e){if(!(a instanceof HTMLElement))continue;const e=a.getAttribute("data-action");if(!e)continue;const r=a.getAttribute("data-entity")||a.closest("[data-entity]")?.getAttribute("data-entity")||"";if(!r)return;if(t.stopPropagation(),"toggle"===e)return void $e(this.hass,r);if("more-info"===e)return void we(this,r)}}render(){const t=Boolean(this._resolveHtml());return U`
      <div class="card ai-shell">
        ${this.cardTitle?U`
              <div class="ai-head">
                <span>${this.cardTitle}</span>
                <span class="ai-badge">AI 卡片</span>
              </div>
            `:null}
        ${t?U`<div class="ai-canvas"></div>`:U`<div class="empty">暂未配置 HTML 卡片内容</div>`}
      </div>
    `}}br.properties={hass:{attribute:!1},yaml:{type:String},htmlContent:{type:String},cardTitle:{type:String}},br.styles=[ye,n`
      :host {
        display: block;
        width: 100%;
        min-width: 0;
        container-type: inline-size;
      }

      .ai-shell {
        overflow: hidden;
        padding: 0;
        width: 100%;
        /* Map HA CSS variables to HDP v6 tokens so third-party html-pro-card CSS stays legible */
        --primary-text-color: var(--hdp-text);
        --secondary-text-color: var(--hdp-text-secondary);
        --disabled-text-color: var(--hdp-text-muted);
        --primary-color: var(--hdp-primary);
        --success-color: var(--hdp-emerald);
        --error-color: var(--hdp-rose);
        --teal-color: #14b8a6;
        --orange-color: #f59e0b;
        --amber-color: #fbbf24;
        --divider-color: var(--hdp-border);
        --card-background-color: transparent;
        --ha-card-background: transparent;
        --rgb-primary-color: 111, 142, 255;
        --rgb-success-color: 52, 211, 153;
        --rgb-error-color: 251, 113, 133;
        --rgb-primary-text-color: 248, 250, 252;
        --rgb-divider-color: 255, 255, 255;
      }

      .ai-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 68px 0 18px;
        font-size: 12px;
        font-weight: 600;
        color: var(--hdp-text-muted);
      }

      .ai-badge {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 3px 8px;
        border-radius: 999px;
        background: var(--hdp-surface-tile);
        border: 1px solid var(--hdp-border);
        font-size: 10.5px;
        letter-spacing: 0.02em;
      }

      .ai-canvas {
        width: 100%;
        min-width: 0;
        overflow-x: auto;
      }

      .ai-canvas svg {
        max-width: 100%;
        height: auto;
      }

      .empty {
        padding: 20px;
        font-size: 13px;
        color: var(--hdp-text-muted);
        text-align: center;
      }
    `],customElements.get("hdp-ai-card")||customElements.define("hdp-ai-card",br);const vr={minimal:"Apple 极简状态卡",hardware_svg:"拟物硬件面板 (SVG)",control_panel:"快捷设备控制卡",metrics_bars:"监控与动态进度条"},yr=/(_update|_firmware|_restart|_identify|_led|_indicator|_child_lock|_diagnostic)/i;const _r={sensor:0,binary_sensor:1,climate:2,light:3,cover:4,fan:5,media_player:6,switch:7,select:8,number:9,button:10};function xr(t,e){if(!t?.entities||!e)return[];const a=[];for(const[r,i]of Object.entries(t.entities)){if(i?.device_id!==e||i.disabled_by||i.hidden_by)continue;const n=t.states[r];if(!n)continue;const s=r.split(".")[0],o=n.attributes||{},d=String(o.friendly_name||i.name_by_user||i.original_name||r),l="string"==typeof o.unit_of_measurement?o.unit_of_measurement:"",c="string"==typeof o.device_class?o.device_class:"",p=!yr.test(r)&&["sensor","binary_sensor","switch","light","climate","fan","cover","media_player","button","number","select"].includes(s),h="unknown"!==n.state&&"unavailable"!==n.state&&""!==n.state.trim();a.push({entity_id:r,name:d,domain:s,state:n.state,unit:l,deviceClass:c,recommended:p,hasLiveState:h})}return a.sort((t,e)=>{const a=Number(e.recommended)-Number(t.recommended);if(0!==a)return a;const r=Number(e.hasLiveState)-Number(t.hasLiveState);if(0!==r)return r;const i=(_r[t.domain]??99)-(_r[e.domain]??99);return 0!==i?i:t.name.localeCompare(e.name)}),a}function wr(t){if(!t||"string"!=typeof t)return"";const e=t.trim();if(!e)return"";const a=e.match(/^```(?:html|yaml|yml)?\s*\r?\n([\s\S]*?)\r?\n```$/i),r=a?a[1].trim():e;if(/^\s*type\s*:/m.test(r)){return ke(r).html||""}return r}function $r(t,e=""){const a=wr(t).split(/\r?\n/).map(t=>t?`  ${t}`:"").join("\n"),r=["type: custom:html-pro-card","do_not_parse: true"];return e.trim()&&r.push(`# ${e.trim()}`),r.push("content: |",a),r.join("\n")}const kr={stateText:'<span data-entity="sensor.example" data-state-text data-decimals="1" data-unit="°C">--</span>',barSingle:'<div style="height:6px;border-radius:999px;background:rgba(128,128,128,.2);overflow:hidden;"><div data-bar-entity="sensor.cpu_usage" data-bar-max="100" data-bar-auto-color style="height:100%;width:0%;border-radius:999px;transition:width .6s ease;"></div></div>',barRatio:'<div style="height:6px;border-radius:999px;background:rgba(128,128,128,.2);overflow:hidden;"><div data-bar-num-entity="sensor.used" data-bar-den-entity="sensor.total" style="height:100%;width:0%;border-radius:999px;background:var(--primary-color);transition:width .6s ease;"></div></div>',actionBtn:'<button type="button" data-entity="switch.example" data-action="toggle" style="padding:8px 14px;border-radius:10px;border:1px solid var(--divider-color);background:transparent;color:var(--primary-text-color);cursor:pointer;">切换开关</button>'};function Ar(t=("undefined"!=typeof window?window.location.pathname:"")){const e=t.split("/").filter(Boolean)[0]||"";return e&&"lovelace"!==e?"config"===e||"developer-tools"===e||"profile"===e||"history"===e||"logbook"===e?null:e:null}function Mr(t,e,a){const r=JSON.parse(JSON.stringify(t||{type:"custom:hass-dashboard-pro"}));return r.hdp_config||(r.hdp_config={}),r.hdp_config.cards||(r.hdp_config.cards={slots:{}}),r.hdp_config.cards.slots||(r.hdp_config.cards.slots={}),null===a?delete r.hdp_config.cards.slots[e]:r.hdp_config.cards.slots[e]={...r.hdp_config.cards.slots[e]||{},...a},r}function Sr(t){try{if("undefined"==typeof localStorage)return;t.hdp_config&&(localStorage.setItem("hdp_config",JSON.stringify(t.hdp_config)),localStorage.setItem("hdp_config_local_override_at",String(Date.now())))}catch{}}async function Fr(t,e,a){const r=t,i=Ar();if(!r?.callWS||!i)return!1;try{const t=await r.callWS({type:"lovelace/config",url_path:i});if(!t?.strategy)return!1;const n=Mr(t.strategy,e,a);return await r.callWS({type:"lovelace/config/save",url_path:i,config:{...t,strategy:n}}),!0}catch{return!1}}async function Cr(t,e,a){const r=a.slotId&&a.slotId.startsWith("home.custom.")?a.slotId:function(){const t=Math.random().toString(36).slice(2,7);return`home.custom.${Date.now().toString(36)}-${t}`}(),i="full"===a.spanMode?4:"half"===a.spanMode?2:void 0,n={order:e.hdp_config?.cards?.slots?.[r]?.order??5,kind:"custom",title:a.title.trim(),yaml:a.yaml,v6_span:a.spanMode};void 0!==i&&(n.grid_columns=i);const s=Mr(e,r,n);Sr(s);return{slotId:r,persistedToLovelace:await Fr(t,r,n),nextConfig:s}}const Er=[{id:"welcome",label:"欢迎看板",description:"实时问候、时钟、天气与一键关灯"},{id:"people",label:"人员动态",description:"显示家庭成员在家/离开状态胶囊"},{id:"status_badges",label:"状态胶囊",description:"灯光、开关、窗帘、空调等快捷抽屉入口"},{id:"environment",label:"家居环境",description:"室内温湿度均值、安防与自动化概览"},{id:"power_usage",label:"全屋功率",description:"按区域统计实时功率排行"},{id:"summary",label:"系统概览",description:"实体、设备、区域、运行中与待更新规模"},{id:"scene_3d",label:"3D 光影家居",description:"WebGL2 实时太阳光影与户型交互"},{id:"favorites",label:"常用设备",description:"首页置顶收藏的快捷直控设备"},{id:"custom_ai",label:"自定义与 AI 卡片",description:"AI HTML 卡片与第三方 Lovelace 卡片"}],Nr=[{key:"home.welcome",label:"欢迎看板"},{key:"home.environment",label:"家居环境"},{key:"home.power_usage",label:"全屋功率"},{key:"home.summary",label:"系统概览"},{key:"home.scene_3d",label:"3D 光影家居"}];function Br(t){const e=new Set(Er.map(t=>t.id)),a=[];for(const r of t||[])e.has(r)&&!a.includes(r)&&a.push(r);a.includes("welcome")||a.unshift("welcome");for(const t of Er)a.includes(t.id)||a.push(t.id);return a}function Tr(t){const e=t.split("\n"),a=function(t){const e={name:"Unnamed Blueprint",description:"",version:"1.0.0",type:"page",inputs:{}};let a=!1,r=!1,i=-1,n=-1,s="",o={};for(const d of t){const t=d.trimEnd();if(!t.trim()||t.trim().startsWith("#"))continue;if(t.match(/^meta:/)){a=!0,r=!1;continue}if(t.match(/^card:/)){a=!1,r=!1;break}const l=Lr(t);if("inputs:"!==t.trim()){if(a||r){if(r)if(l<=i)s&&o.name&&(e.inputs[s]=o),s="",o={},r=!1,n=-1;else{if(-1===n&&t.trim().endsWith(":")&&(n=l),l===n&&t.trim().endsWith(":")){s&&o.name&&(e.inputs[s]=o),s=t.trim().replace(/:$/,""),o={name:s,type:"text-field"};continue}if(-1!==n&&l>n&&s){const[e,a]=Ir(t.trim());switch(e){case"name":o.name=a;break;case"description":o.description=a;break;case"type":o.type=a;break;case"default":o.default=Dr(a);break;case"domain":o.domain=a}continue}}if(!r&&a){const[a,r]=Ir(t.trim());switch(a){case"name":e.name=r;break;case"description":e.description=r;break;case"version":e.version=r;break;case"type":e.type=r;break;case"custom_cards":e.custom_cards=Or(r)}}}}else r=!0,i=l,n=-1}s&&o.name&&(e.inputs[s]=o);return e}(e),r=function(t){let e=!1;const a=[];for(const r of t){const t=r.trimEnd();t.match(/^card:/)?e=!0:e&&a.push(t)}return function(t){const e={},a=[{container:e,indent:-1,isArray:!1}];for(let e=0;e<t.length;e++){const r=t[e];if(!r.trim()||r.trim().startsWith("#"))continue;const i=Lr(r),n=r.trim(),s="-"===n||n.startsWith("- ");for(;a.length>1;){const t=a[a.length-1];if(s&&t.isArray&&t.indent===i)break;if(!(t.indent>=i))break;a.pop()}const o=a[a.length-1];if(s&&o.isArray&&Array.isArray(o.container)){const r="-"===n?"":n.slice(2).trim();if(!r){const t={};o.container.push(t),a.push({container:t,indent:i,isArray:!1});continue}const s=r.startsWith("<")||r.startsWith('"')||r.startsWith("'")?-1:r.indexOf(":"),d=s>0?r.slice(0,s).trim():"";if(d&&/^[a-zA-Z0-9_-]+$/.test(d)){const n=r.slice(s+1).trim(),l={};if(o.container.push(l),a.push({container:l,indent:i+1,isArray:!1}),""===n){const r=zr(t,e+1);if(r&&("-"===r.trimmed||r.trimmed.startsWith("- "))&&r.indent>=i+2){const t=[];l[d]=t,a.push({container:t,indent:i+2,isArray:!0})}else{const t={};l[d]=t,a.push({container:t,indent:i+2,isArray:!1})}}else l[d]=Pr(n)}else o.container.push(Pr(r));continue}if(o.isArray)continue;const d=o.container,l=n.match(/^([^:]+):\s*([|>])[-+]?\s*$/);if(l){const a=l[1].trim(),r=">"===l[2],i=[];let n=-1;for(;e+1<t.length;){const a=t[e+1];if(!a.trim()){i.push(""),e++;continue}const r=Lr(a);if(-1===n&&(n=r),r<n)break;i.push(a.substring(n)),e++}d[a]=r?i.join(" ").replace(/\s+/g," ").trim():i.join("\n");continue}const c=n.indexOf(":");if(-1===c)continue;const p=n.substring(0,c).trim(),h=n.substring(c+1).trim();if(p)if(""===h){const r=zr(t,e+1);if(r&&("-"===r.trimmed||r.trimmed.startsWith("- "))&&r.indent>=i){const t=[];d[p]=t,a.push({container:t,indent:i,isArray:!0})}else{const t={};d[p]=t,a.push({container:t,indent:i,isArray:!1})}}else d[p]=Pr(h)}return e}(a)}(e);return{meta:a,card:r}}function zr(t,e){for(let a=e;a<t.length;a++){const e=t[a].trim();if(e&&!e.startsWith("#"))return{indent:Lr(t[a]),trimmed:e}}return null}function Lr(t){const e=t.match(/^(\s*)/);return e?e[1].length:0}function Ir(t){const e=t.indexOf(":");if(-1===e)return["",""];return[t.substring(0,e).trim(),t.substring(e+1).trim().replace(/^["']|["']$/g,"")]}function Pr(t){const e=t.trim();if(e.startsWith("[")&&e.endsWith("]")){const t=e.slice(1,-1).trim();return t?t.split(",").map(t=>Pr(t.trim())):[]}const a=e.replace(/^["']|["']$/g,"");return"true"===e||"false"!==e&&("null"===e||"~"===e?null:/^-?\d+$/.test(e)?parseInt(e,10):/^-?\d+\.\d+$/.test(e)?parseFloat(e):a)}function Dr(t){return"true"===t||"false"!==t&&(/^-?\d+$/.test(t)?parseInt(t,10):/^-?\d+\.\d+$/.test(t)?parseFloat(t):t)}function Or(t){const e=t.replace(/^\[|\]$/g,"").trim();return e?e.split(",").map(t=>t.trim().replace(/^["']|["']$/g,"")):[]}class jr extends st{constructor(){super(...arguments),this.yaml="",this.cardTitle="",this._error="",this._lastKey="",this._mountedEl=null}_resolveConfig(){if(this.cardConfig&&"object"==typeof this.cardConfig)return{config:this.cardConfig,error:""};const t=(this.yaml||"").trim();if(!t)return{config:null,error:"卡片配置为空"};try{const e=t.startsWith("{")?JSON.parse(t):function(t){const e=t.trim();return e?/^card\s*:/m.test(e)?Tr(e).card:Tr(`card:\n${e.split("\n").map(t=>t?`  ${t}`:t).join("\n")}`).card:{type:""}}(t);return e&&"object"==typeof e&&"type"in e&&e.type?{config:e,error:""}:{config:null,error:"YAML 缺少有效的 type 字段"}}catch(t){return{config:null,error:`配置解析失败: ${t instanceof Error?t.message:String(t)}`}}}async updated(){if(!this.hass)return;const t=`${this.yaml}::${this.cardConfig?JSON.stringify(this.cardConfig):""}`;if(t!==this._lastKey){this._lastKey=t;const e=this.renderRoot.querySelector(".mount");if(!e)return;e.innerHTML="",this._mountedEl=null;const a=this._resolveConfig();if(!a.config)return void(this._error=a.error);this._error="";const r=await async function(t,e){const a=window;if("function"!=typeof a.loadCardHelpers)return null;try{const r=await a.loadCardHelpers();if(!r?.createCardElement)return null;const i=r.createCardElement(t);return i&&(i.hass=e),i}catch{return null}}(a.config,this.hass);if(!r)return void(this._error=`当前环境无法加载卡片「${String(a.config.type)}」（请确认已在 HA 资源中安装）`);if(this._lastKey!==t)return;return this._mountedEl=r,void e.appendChild(r)}this._mountedEl&&(this._mountedEl.hass=this.hass)}render(){return U`
      <div class="card slot">
        ${this.cardTitle?U`
              <div class="slot-head">
                <span>${this.cardTitle}</span>
                <span class="badge">原生卡片</span>
              </div>
            `:null}
        ${this._error?U`<div class="error">${this._error}</div>`:null}
        <div class="mount"></div>
      </div>
    `}}jr.properties={hass:{attribute:!1},yaml:{type:String},cardConfig:{attribute:!1},cardTitle:{type:String},_error:{state:!0}},jr.styles=[ye,n`
      :host {
        display: block;
        width: 100%;
        min-width: 0;
      }

      .slot {
        overflow: hidden;
        padding: 0;
        width: 100%;
      }

      .slot-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 68px 0 16px;
        font-size: 12px;
        font-weight: 600;
        color: var(--hdp-text-muted);
      }

      .badge {
        padding: 2px 8px;
        border-radius: 999px;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
        font-size: 10.5px;
      }

      .mount {
        width: 100%;
        min-width: 0;
        --ha-card-background: transparent;
        --ha-card-box-shadow: none;
        --ha-card-border-width: 0px;
        --primary-text-color: var(--hdp-text);
        --secondary-text-color: var(--hdp-text-secondary);
        --primary-color: var(--hdp-primary);
        --divider-color: var(--hdp-border);
      }

      .error {
        padding: 16px 18px;
        font-size: 12.5px;
        color: var(--hdp-rose);
      }
    `],customElements.get("hdp-ha-card-slot")||customElements.define("hdp-ha-card-slot",jr);class Rr extends st{constructor(){super(...arguments),this.open=!1,this.initialCard=null,this._tab="prompt",this._deviceQuery="",this._selectedDeviceId="",this._selectedEntities=[],this._styleGoal="metrics_bars",this._extraNotes="",this._title="",this._titleTouched=!1,this._spanMode="auto",this._code="",this._previewWidth="full",this._statusMsg="",this._saving=!1,this._lastInitialRef=null,this._statusTimer=null}willUpdate(){this.open&&this.initialCard!==this._lastInitialRef&&(this._lastInitialRef=this.initialCard,this._tab=this.initialCard?.tab||(this.initialCard?.slotId?"edit":"prompt"),this._title=this.initialCard?.title||"",this._titleTouched=Boolean(this.initialCard?.title),this._code=this.initialCard?.code||"",this._spanMode=this.initialCard?.spanMode||"auto",this._statusMsg=""),this.open||(this._lastInitialRef=null)}disconnectedCallback(){super.disconnectedCallback(),null!==this._statusTimer&&(window.clearTimeout(this._statusTimer),this._statusTimer=null)}_flash(t){this._statusMsg=t,null!==this._statusTimer&&window.clearTimeout(this._statusTimer),this._statusTimer=window.setTimeout(()=>{this._statusMsg=""},2800)}_selectDevice(t,e){this._selectedDeviceId=t;const a=xr(this.hass,t);this._selectedEntities=a.filter(t=>t.recommended).slice(0,24).map(t=>t.entity_id),this._titleTouched||(this._title=e)}_toggleEntity(t){this._selectedEntities.includes(t)?this._selectedEntities=this._selectedEntities.filter(e=>e!==t):this._selectedEntities=[...this._selectedEntities,t]}_buildCurrentPrompt(t,e=""){const a=t.filter(t=>this._selectedEntities.includes(t.entity_id));return function(t){const{title:e,styleGoal:a,entities:r,extraNotes:i}=t,n=vr[a]||vr.minimal,s=r.length?r.map(t=>{const e=t.unit?` (单位: ${t.unit})`:"",a=t.deviceClass?` [${t.deviceClass}]`:"";return`- \`${t.entity_id}\` — ${t.name}${a} · 当前值: \`${t.state}\`${e}`}).join("\n"):"- (请替换为你的真实 Home Assistant entity_id)";return["请为 Home Assistant 的 **Hass Dashboard Pro (v6 <hdp-ai-card>)** 生成一张美观、自适应的 HTML 设备卡片。","","## 卡片信息",`- 标题：${e||"我的设备卡片"}`,`- 视觉风格：${n}（Apple HIG · Dieter Rams 克制极简，圆角统一，高对比留白，适配深色与浅色主题）`,i?.trim()?`- 补充需求：${i.trim()}`:"","","## 可绑定实体清单（请只使用下列真实 entity_id）",s,"","## 必须遵守的渲染与动态绑定规范","1. **只输出纯 `<style>...</style>` + HTML/SVG 代码**（不要输出 `<script>` 标签，也不要写 `onclick=` / `onchange=` 内联事件）。","2. **自适应宽度**：最外层容器请使用 `width: 100%; box-sizing: border-box;`，如包含 SVG 请使用 `viewBox` 并保证 `max-width: 100%; height: auto;`，配合 `@container (max-width: 600px)` 做窄屏适配。","3. **颜色优先使用 CSS 变量**：`var(--primary-text-color)`、`var(--secondary-text-color)`、`var(--disabled-text-color)`、`var(--primary-color)`、`var(--success-color)`、`var(--error-color)`、`var(--divider-color)`。","4. **动态数据绑定属性（渲染器会自动实时更新，无需任何 JS）**：",'   - 实时文本：`<span data-entity="sensor.xxx" data-state-text data-decimals="1" data-unit="%"></span>`','   - 进度条宽度（单值）：`<div class="bar-fill" data-bar-entity="sensor.cpu" data-bar-max="100" data-bar-auto-color style="width:0%;transition:width .6s ease;"></div>`','   - 进度条宽度（已用/总量比例）：`<div class="bar-fill" data-bar-num-entity="sensor.used" data-bar-den-entity="sensor.total" style="width:0%;transition:width .6s ease;"></div>`','   - 容量百分比文本：`<span data-ratio-pct data-num-entity="sensor.used" data-den-entity="sensor.total"></span>`','   - 状态指示灯/高亮态：`<div data-active-entity="switch.xxx"></div>`（开启时自动设置 `data-active="true"`）','   - 点击交互：`<button data-entity="button.xxx" data-action="toggle">...</button>` 或 `data-action="more-info"`',"5. 请直接给出完整、可直接粘贴进 **AI 卡片工作台** 的 `<style> + HTML` 代码块，不要省略任何部分。"].filter(t=>""!==t).join("\n")}({title:this._title.trim()||e||"我的设备卡片",styleGoal:this._styleGoal,entities:a,extraNotes:this._extraNotes})}async _copyText(t,e){try{await navigator.clipboard.writeText(t),this._flash(`已复制${e}`)}catch{this._flash(`请手动选中复制${e}`)}}_insertSnippet(t){this._code=this._code?`${this._code}\n${t}`:t}_close(){this.dispatchEvent(new CustomEvent("hdp-studio-close",{bubbles:!0,composed:!0}))}async _save(){const t=this._code.trim(),e=ke(t),a=Boolean(e.cardType&&!e.isHtmlProCard),r=a?"":wr(t);if(a||r){this._saving=!0;try{const e=a?t:$r(r,this._title),i=await Cr(this.hass,this.config||{type:"custom:hass-dashboard-pro"},{slotId:this.initialCard?.slotId,title:this._title,yaml:e,spanMode:this._spanMode});this.dispatchEvent(new CustomEvent("hdp-config-changed",{detail:{nextConfig:i.nextConfig,persistedToLovelace:i.persistedToLovelace},bubbles:!0,composed:!0})),this._flash(i.persistedToLovelace?"已保存至 Home Assistant":"已保存至本地预览"),this._close()}finally{this._saving=!1}}else this._flash("请先粘贴 HTML 或 Lovelace 卡片 YAML 内容")}async _delete(){const t=this.initialCard?.slotId;if(t){this._saving=!0;try{const e=await async function(t,e,a){const r=Mr(e,a,null);return Sr(r),{persistedToLovelace:await Fr(t,a,null),nextConfig:r}}(this.hass,this.config||{type:"custom:hass-dashboard-pro"},t);this.dispatchEvent(new CustomEvent("hdp-config-changed",{detail:{nextConfig:e.nextConfig,persistedToLovelace:e.persistedToLovelace},bubbles:!0,composed:!0})),this._close()}finally{this._saving=!1}}}_renderPromptTab(){const t=function(t){if(!t?.devices||!t?.entities)return[];const e=new Map;for(const[a,r]of Object.entries(t.entities))!r?.device_id||r.disabled_by||r.hidden_by||t.states[a]&&e.set(r.device_id,(e.get(r.device_id)||0)+1);const a=[];for(const[r,i]of Object.entries(t.devices)){const n=e.get(r)||0;if(0===n)continue;const s=i.area_id&&t.areas?.[i.area_id]?.name||"";a.push({id:r,name:i.name_by_user||i.name||r,areaName:s,manufacturer:i.manufacturer||"",model:i.model||"",entityCount:n})}return a.sort((t,e)=>e.entityCount-t.entityCount||t.name.localeCompare(e.name)),a}(this.hass),e=this._deviceQuery.trim().toLowerCase(),a=t.filter(t=>!e||t.name.toLowerCase().includes(e)||t.areaName.toLowerCase().includes(e)||t.model.toLowerCase().includes(e));if(!this._selectedDeviceId&&a.length>0){const t=a[0];this._selectedDeviceId=t.id,this._selectedEntities=xr(this.hass,t.id).filter(t=>t.recommended).slice(0,24).map(t=>t.entity_id),this._titleTouched||(this._title=t.name)}const r=t.find(t=>t.id===this._selectedDeviceId),i=xr(this.hass,this._selectedDeviceId),n=this._buildCurrentPrompt(i,r?.name||"");return U`
      <div class="prompt-grid">
        <div class="pane">
          <div class="pane-title">
            <span>① 选择设备 (${a.length})</span>
          </div>
          <input
            type="search"
            class="input"
            placeholder="搜索设备、区域或型号…"
            .value=${this._deviceQuery}
            @input=${t=>{this._deviceQuery=t.target.value}}
          />
          <div class="scroll">
            ${a.slice(0,80).map(t=>U`
              <button
                type="button"
                class="dev-item"
                data-active="${this._selectedDeviceId===t.id?"true":"false"}"
                @click=${()=>this._selectDevice(t.id,t.name)}
              >
                <span class="dev-name">${t.name}</span>
                <span class="dev-meta">${[t.areaName,t.model,`${t.entityCount} 实体`].filter(Boolean).join(" · ")}</span>
              </button>
            `)}
          </div>
        </div>

        <div class="pane">
          <div class="pane-title">
            <span>② 勾选实体 (${this._selectedEntities.length}/${i.length})</span>
            <button
              type="button"
              class="chip"
              style="padding:2px 8px;font-size:10.5px;"
              @click=${()=>{this._selectedEntities=this._selectedEntities.length===i.length?i.filter(t=>t.recommended).slice(0,24).map(t=>t.entity_id):i.map(t=>t.entity_id)}}
            >${this._selectedEntities.length===i.length?"仅推荐":"全选"}</button>
          </div>
          <div class="scroll">
            ${i.map(t=>U`
              <label class="ent-row" style="${t.hasLiveState?"":"opacity:0.55;"}">
                <input
                  type="checkbox"
                  .checked=${this._selectedEntities.includes(t.entity_id)}
                  @change=${()=>this._toggleEntity(t.entity_id)}
                />
                <span class="ent-info">
                  <span class="ent-name">${t.name}</span>
                  <span class="ent-id">${t.entity_id} · ${t.state}${t.unit?` ${t.unit}`:""}</span>
                </span>
              </label>
            `)}
          </div>
        </div>

        <div class="pane">
          <div class="pane-title">
            <span>③ 复制 AI 提示词</span>
            <button type="button" class="chip" data-active="true" @click=${()=>this._copyText(n," AI 提示词")}>复制提示词</button>
          </div>
          <div class="chip-row">
            ${Object.keys(vr).map(t=>U`
              <button
                type="button"
                class="chip"
                data-active="${this._styleGoal===t?"true":"false"}"
                @click=${()=>{this._styleGoal=t}}
              >${vr[t]}</button>
            `)}
          </div>
          <input
            type="text"
            class="input"
            placeholder="可选补充需求（例如：突出 4 个硬盘位 SVG 与实时温度）"
            .value=${this._extraNotes}
            @input=${t=>{this._extraNotes=t.target.value}}
          />
          <textarea class="textarea" readonly .value=${n}></textarea>
        </div>
      </div>
    `}_renderEditTab(){const t=this._code.trim(),e=ke(t),a=Boolean(e.cardType&&!e.isHtmlProCard),r=a?"":wr(t);return U`
      <div class="edit-grid">
        <div class="pane">
          <div class="pane-title">
            <span>粘贴 HTML、html-pro-card 或任意 Lovelace 卡片 YAML</span>
          </div>
          <div class="row-2">
            <input
              type="text"
              class="input"
              placeholder="卡片标题（可选）"
              .value=${this._title}
              @input=${t=>{this._title=t.target.value,this._titleTouched=Boolean(this._title.trim())}}
            />
            <select
              class="select"
              .value=${this._spanMode}
              @change=${t=>{this._spanMode=t.target.value}}
            >
              <option value="auto">宽度：自动</option>
              <option value="full">宽度：整行 (12)</option>
              <option value="half">宽度：半宽 (6)</option>
            </select>
          </div>
          <div class="chip-row">
            <button type="button" class="chip" @click=${()=>this._insertSnippet(kr.stateText)}>+ 状态文本</button>
            <button type="button" class="chip" @click=${()=>this._insertSnippet(kr.barSingle)}>+ 单值进度条</button>
            <button type="button" class="chip" @click=${()=>this._insertSnippet(kr.barRatio)}>+ 容量比进度条</button>
            <button type="button" class="chip" @click=${()=>this._insertSnippet(kr.actionBtn)}>+ 开关按钮</button>
          </div>
          <textarea
            class="textarea"
            placeholder="直接粘贴 AI 生成的 <style> + HTML（或完整 custom:html-pro-card YAML）…"
            .value=${this._code}
            @input=${t=>{this._code=t.target.value}}
          ></textarea>
        </div>

        <div class="pane">
          <div class="pane-title">
            <span>实时预览（已连接真实 HA 状态）</span>
            <div class="chip-row">
              <button type="button" class="chip" data-active="${"full"===this._previewWidth?"true":"false"}" @click=${()=>{this._previewWidth="full"}}>桌面</button>
              <button type="button" class="chip" data-active="${"half"===this._previewWidth?"true":"false"}" @click=${()=>{this._previewWidth="half"}}>半宽</button>
              <button type="button" class="chip" data-active="${"mobile"===this._previewWidth?"true":"false"}" @click=${()=>{this._previewWidth="mobile"}}>手机</button>
            </div>
          </div>
          <div class="preview-stage">
            <div class="preview-box" data-width="${this._previewWidth}">
              ${a?U`
                    <hdp-ha-card-slot
                      .hass=${this.hass}
                      .yaml=${t}
                      .cardTitle=${this._title}
                    ></hdp-ha-card-slot>
                  `:U`
                    <hdp-ai-card
                      .hass=${this.hass}
                      .htmlContent=${r}
                      .cardTitle=${this._title}
                    ></hdp-ai-card>
                  `}
            </div>
          </div>
        </div>
      </div>
    `}render(){if(!this.open)return null;const t=Boolean(this.initialCard?.slotId);return U`
      <div class="mask" @click=${t=>{t.target===t.currentTarget&&this._close()}}>
        <section class="modal" role="dialog" aria-modal="true" aria-label="AI 卡片工作台">
          <header class="head">
            <div class="brand">
              <div class="spark" aria-hidden="true">✦</div>
              <div>
                <h2 class="head-title">AI 卡片工作台</h2>
                <div class="head-sub">选设备生成提示词 · 粘贴 HTML 实时绑定状态与动态进度条</div>
              </div>
            </div>

            <div class="seg" role="tablist">
              <button type="button" class="seg-btn" data-active="${"prompt"===this._tab?"true":"false"}" @click=${()=>{this._tab="prompt"}}>1. 生成 AI 提示词</button>
              <button type="button" class="seg-btn" data-active="${"edit"===this._tab?"true":"false"}" @click=${()=>{this._tab="edit"}}>2. 编辑与预览</button>
            </div>

            <button type="button" class="close-btn" aria-label="关闭" @click=${this._close}>×</button>
          </header>

          <div class="body">
            ${"prompt"===this._tab?this._renderPromptTab():this._renderEditTab()}
          </div>

          <footer class="foot">
            <div class="foot-left">
              ${t?U`<button type="button" class="btn btn-danger" ?disabled=${this._saving} @click=${this._delete}>删除卡片</button>`:null}
              ${"edit"===this._tab&&this._code.trim()?U`<button type="button" class="btn" @click=${()=>this._copyText($r(this._code,this._title)," YAML")}>复制 YAML</button>`:null}
              ${this._statusMsg?U`<span class="status">${this._statusMsg}</span>`:null}
            </div>
            <div class="foot-right">
              <button type="button" class="btn" @click=${this._close}>取消</button>
              ${"prompt"===this._tab?U`<button type="button" class="btn btn-primary" @click=${()=>{this._tab="edit"}}>去粘贴预览 →</button>`:U`<button type="button" class="btn btn-primary" ?disabled=${this._saving} @click=${this._save}>保存并应用</button>`}
            </div>
          </footer>
        </section>
      </div>
    `}}Rr.properties={hass:{attribute:!1},config:{attribute:!1},open:{type:Boolean},initialCard:{attribute:!1},_tab:{state:!0},_deviceQuery:{state:!0},_selectedDeviceId:{state:!0},_selectedEntities:{state:!0},_styleGoal:{state:!0},_extraNotes:{state:!0},_title:{state:!0},_spanMode:{state:!0},_code:{state:!0},_previewWidth:{state:!0},_statusMsg:{state:!0},_saving:{state:!0}},Rr.styles=[ye,n`
      :host {
        display: contents;
      }

      .mask {
        position: fixed;
        inset: 0;
        z-index: 60;
        background: rgba(5, 8, 16, 0.58);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 18px;
      }

      .modal {
        width: min(1240px, 100%);
        height: min(860px, 92vh);
        border-radius: 24px;
        background: var(--hdp-surface-card-strong);
        border: 1px solid var(--hdp-border-strong);
        box-shadow: 0 32px 80px rgba(0, 0, 0, 0.52);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        color: var(--hdp-text);
      }

      .head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        padding: 16px 22px;
        border-bottom: 1px solid var(--hdp-border);
        flex-wrap: wrap;
      }

      .brand {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .spark {
        width: 34px;
        height: 34px;
        border-radius: 11px;
        background: linear-gradient(135deg, var(--hdp-primary), var(--hdp-accent, #38BDF8));
        color: #FFFFFF;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 17px;
      }

      .head-title {
        margin: 0;
        font-size: 16px;
        font-weight: 700;
      }

      .head-sub {
        font-size: 11.5px;
        color: var(--hdp-text-muted);
      }

      .seg {
        display: inline-flex;
        padding: 3px;
        border-radius: 999px;
        background: var(--hdp-surface-tile);
        border: 1px solid var(--hdp-border);
      }

      .seg-btn {
        appearance: none;
        border: none;
        background: transparent;
        color: var(--hdp-text-secondary);
        font: inherit;
        font-size: 12.5px;
        font-weight: 650;
        padding: 7px 14px;
        border-radius: 999px;
        cursor: pointer;
        white-space: nowrap;
      }

      .seg-btn[data-active="true"] {
        background: var(--hdp-primary);
        color: #FFFFFF;
      }

      .close-btn {
        appearance: none;
        width: 34px;
        height: 34px;
        border-radius: 999px;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
        color: var(--hdp-text);
        font-size: 18px;
        line-height: 1;
        cursor: pointer;
      }

      .body {
        flex: 1 1 auto;
        min-height: 0;
        overflow: hidden;
        padding: 16px 22px;
        display: grid;
        gap: 14px;
      }

      .prompt-grid {
        display: grid;
        grid-template-columns: 270px 280px minmax(0, 1fr);
        gap: 14px;
        height: 100%;
        min-height: 0;
      }

      .edit-grid {
        display: grid;
        grid-template-columns: minmax(340px, 0.92fr) minmax(0, 1.08fr);
        gap: 16px;
        height: 100%;
        min-height: 0;
      }

      .pane {
        border-radius: 16px;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
        padding: 12px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        min-height: 0;
        overflow: hidden;
      }

      .pane-title {
        font-size: 12px;
        font-weight: 700;
        color: var(--hdp-text-secondary);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }

      .scroll {
        flex: 1 1 auto;
        min-height: 0;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 5px;
        padding-right: 2px;
      }

      .input,
      .select,
      .textarea {
        width: 100%;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-card);
        color: var(--hdp-text);
        border-radius: 10px;
        padding: 8px 11px;
        font: inherit;
        font-size: 12.5px;
        outline: none;
      }

      .input:focus,
      .select:focus,
      .textarea:focus {
        border-color: var(--hdp-primary);
      }

      .textarea {
        flex: 1 1 auto;
        min-height: 180px;
        resize: none;
        font-family: 'JetBrains Mono', 'Cascadia Code', Consolas, ui-monospace, monospace;
        font-size: 12px;
        line-height: 1.5;
      }

      .dev-item {
        appearance: none;
        width: 100%;
        text-align: left;
        border: 1px solid transparent;
        background: transparent;
        color: var(--hdp-text);
        padding: 9px 10px;
        border-radius: 11px;
        cursor: pointer;
        font: inherit;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .dev-item:hover { background: var(--hdp-surface-tile-hover); }
      .dev-item[data-active="true"] {
        background: color-mix(in srgb, var(--hdp-primary) 18%, transparent);
        border-color: color-mix(in srgb, var(--hdp-primary) 42%, transparent);
      }
      .dev-name { font-size: 12.5px; font-weight: 650; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .dev-meta { font-size: 11px; color: var(--hdp-text-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

      .ent-row {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        padding: 7px 8px;
        border-radius: 9px;
        font-size: 12px;
        cursor: pointer;
      }
      .ent-row:hover { background: var(--hdp-surface-tile-hover); }
      .ent-info { min-width: 0; display: flex; flex-direction: column; gap: 1px; }
      .ent-name { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .ent-id { font-size: 10.5px; color: var(--hdp-text-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

      .chip-row {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }

      .chip {
        appearance: none;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-card);
        color: var(--hdp-text-secondary);
        font: inherit;
        font-size: 11.5px;
        font-weight: 600;
        padding: 5px 10px;
        border-radius: 999px;
        cursor: pointer;
      }
      .chip[data-active="true"] {
        background: var(--hdp-primary);
        border-color: var(--hdp-primary);
        color: #FFFFFF;
      }

      .row-2 {
        display: grid;
        grid-template-columns: 1fr 140px;
        gap: 8px;
      }

      .preview-stage {
        flex: 1 1 auto;
        min-height: 0;
        overflow: auto;
        border-radius: 12px;
        padding: 12px;
        background: var(--hdp-bg);
        border: 1px dashed var(--hdp-border-strong);
        display: flex;
        justify-content: center;
        align-items: flex-start;
      }

      .preview-box {
        width: 100%;
        transition: width 0.25s var(--hdp-ease);
      }
      .preview-box[data-width="half"] { width: min(540px, 100%); }
      .preview-box[data-width="mobile"] { width: min(360px, 100%); }

      .foot {
        padding: 14px 22px;
        border-top: 1px solid var(--hdp-border);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
      }

      .foot-left,
      .foot-right {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .btn {
        appearance: none;
        border: 1px solid var(--hdp-border-strong);
        background: var(--hdp-surface-tile);
        color: var(--hdp-text);
        font: inherit;
        font-size: 12.5px;
        font-weight: 650;
        padding: 9px 16px;
        border-radius: 11px;
        cursor: pointer;
      }
      .btn:hover { background: var(--hdp-surface-tile-hover); }
      .btn-primary {
        background: var(--hdp-primary);
        border-color: var(--hdp-primary);
        color: #FFFFFF;
      }
      .btn-danger {
        color: var(--hdp-rose);
        border-color: rgba(251, 113, 133, 0.35);
      }

      .status {
        font-size: 12px;
        color: var(--hdp-emerald);
        font-weight: 600;
      }

      @media (max-width: 960px) {
        .modal { height: 94vh; }
        .prompt-grid,
        .edit-grid {
          grid-template-columns: 1fr;
          overflow-y: auto;
        }
        .pane { min-height: 240px; }
      }
    `],customElements.get("hdp-ai-studio")||customElements.define("hdp-ai-studio",Rr);const Ur=/\b([a-z_]+\.[a-z0-9_]+)\b/g,Hr=new Set(["ai_task","alarm_control_panel","alert","assist_satellite","automation","binary_sensor","button","calendar","camera","climate","conversation","counter","cover","date","datetime","device_tracker","event","fan","geo_location","group","humidifier","image","input_boolean","input_button","input_datetime","input_number","input_select","input_text","lawn_mower","light","lock","media_player","notify","number","persistent_notification","person","plant","proximity","remote","scene","schedule","script","select","sensor","siren","stt","sun","switch","text","time","timer","todo","tts","update","vacuum","valve","wake_word","water_heater","weather","zone"]),Wr=new Set(["hidden_device_types"]),Vr=["entity.","home.favorites.","home.people."];function qr(t){const e=t.indexOf(".");if(e<=0||e===t.length-1)return!1;const a=t.slice(0,e),r=t.slice(e+1);return!!Hr.has(a)&&/^[a-z0-9_]+$/.test(r)}function Xr(t){for(const e of Vr){if(!t.startsWith(e))continue;const a=t.slice(e.length);if(qr(a))return{prefix:e,entityId:a}}return null}function Jr(t){const e=new Set;return ei(t,t=>{if("string"==typeof t)for(const a of t.matchAll(Ur))qr(a[1])&&e.add(a[1])},t=>{const a=Xr(t);a&&e.add(a.entityId)}),Array.from(e).sort()}function Gr(t,e){if(!t||0===Object.keys(e).length)return t;if("string"==typeof t){let a=t;const r=Object.entries(e).sort((t,e)=>e[0].length-t[0].length);for(const[t,e]of r)a=Zr(a,t,e);return a}if(Array.isArray(t))return t.map(t=>Gr(t,e));if("object"==typeof t){const a={};for(const[r,i]of Object.entries(t)){if(Wr.has(r)){a[r]=i;continue}const t=Xr(r);a[t&&e[t.entityId]?`${t.prefix}${e[t.entityId]}`:r]=Gr(i,e)}return a}return t}function Kr(t,e,a){const r=t.split(".")[0],i=ai(Yr(t));let n=null;for(const[t,s]of Object.entries(e.states)){if(a.has(t))continue;if(t.split(".")[0]!==r)continue;if(!ti(e,t))continue;const o=String(s.attributes?.friendly_name||""),d=e.entities?.[t],l=String(d?.name||""),c=d?.device_id?e.devices?.[d.device_id]:void 0,p=`${c?.name||""} ${c?.name_by_user||""} ${c?.manufacturer||""} ${c?.model||""}`,h=Qr(t,e),u=ri(i,ai(`${Yr(t)} ${o} ${l} ${p} ${h}`));(!n||u>n.score)&&(n={id:t,score:u})}return n&&n.score>0?n:null}function Yr(t){return t.includes(".")?t.split(".").slice(1).join("."):t}function Qr(t,e){const a=e.entities?.[t],r=a?.area_id||(a?.device_id?e.devices?.[a.device_id]?.area_id:null)||e.states[t]?.attributes?.area_id||null;return r?e.areas?.[r]?.name||r:""}function Zr(t,e,a){const r=function(t){return t.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}(e);return t.replace(new RegExp(`(^|[^a-z0-9_])(${r})(?=$|[^a-z0-9_])`,"g"),`$1${a}`)}function ti(t,e){const a=t.entities?.[e];return!a?.disabled_by&&!a?.hidden_by}function ei(t,e,a){if(e(t),Array.isArray(t))for(const r of t)ei(r,e,a);else if(t&&"object"==typeof t)for(const[r,i]of Object.entries(t))Wr.has(r)||(a&&a(r),ei(i,e,a))}function ai(t){const e=t.toLowerCase().replace(/[^a-z0-9_]+/g,"_");return new Set(e.split(/[_\s]+/).filter(t=>t.length>1))}function ri(t,e){let a=0;for(const r of t)e.has(r)&&(a+=r.length);return a}function ii(t){return t>=12?"high":t>=6?"medium":"low"}const ni=["classic","glass","gradient","aurora","soft","neon","soft-data"];const si=new Set(["sm","md","lg","wide","tall"]),oi=["compact","standard","spacious"];function di(t,e="md"){return"string"==typeof t&&si.has(t)?t:e}const li="HDP1.",ci="hass-dashboard-pro.share.v1";function pi(t){return`${li}${function(t){const e=globalThis.Buffer;return(e?e.from(t,"utf8").toString("base64"):btoa(unescape(encodeURIComponent(t)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"")}(JSON.stringify(t))}`}function hi(t){const e=String(t||"").trim();if(!e.startsWith(li))throw new Error("Invalid hass-dashboard-pro share code prefix");const a=function(t){const e=t.replace(/-/g,"+").replace(/_/g,"/"),a=e.padEnd(4*Math.ceil(e.length/4),"="),r=globalThis.Buffer;return r?r.from(a,"base64").toString("utf8"):decodeURIComponent(escape(atob(a)))}(e.slice(5)),r=JSON.parse(a);if(r.schema!==ci||1!==r.version)throw new Error("Unsupported hass-dashboard-pro share code version");return r}function ui(t,e){const a=function(t,e){const a={},r=[],i=[],n=new Set;for(const s of t){if(e.states[s]&&!n.has(s)&&ti(e,s)){a[s]=s,r.push({source:s,target:s,score:999,confidence:"exact"}),n.add(s);continue}const t=Kr(s,e,n);t?(a[s]=t.id,r.push({source:s,target:t.id,score:t.score,confidence:ii(t.score)}),n.add(t.id)):i.push(s)}return{mapping:a,matches:r,unmapped:i}}(t.source_entities||Jr(t),e),r=fi(Gr(t.blueprints||[],a.mapping));return{bundle:t,mapping:a,hdp_config:function(t){if(!xi(t))return;const e={...t},a=yi(e.hidden_areas),r=yi(e.hidden_domains),i=yi(e.hidden_device_types),n=yi(e.hidden_keywords||e.hidden_device_keywords),s=yi(e.visible_keywords||e.visible_device_keywords),o=yi(e.hidden_persons);if("visual"in e){const t=mi(e.visual);t?e.visual=t:delete e.visual}xi(e.areas)?e.areas={...e.areas,hidden_areas:_i(e.areas.hidden_areas,a),area_order:yi(e.areas.area_order)}:a.length&&(e.areas={hidden_areas:a});xi(e.devices)?e.devices={...e.devices,hidden_domains:_i(e.devices.hidden_domains,r),hidden_device_types:_i(e.devices.hidden_device_types,i),hidden_keywords:_i(e.devices.hidden_keywords,n),visible_keywords:_i(e.devices.visible_keywords,s)}:(r.length||i.length||n.length||s.length)&&(e.devices={hidden_domains:r,hidden_device_types:i,hidden_keywords:n,visible_keywords:s});delete e.hidden_areas,delete e.hidden_domains,delete e.hidden_device_types,delete e.hidden_keywords,delete e.hidden_device_keywords,delete e.visible_keywords,delete e.visible_device_keywords,xi(e.people)?e.people={...e.people,hidden_persons:_i(e.people.hidden_persons,o)}:o.length&&(e.people={hidden_persons:o});if(delete e.hidden_persons,xi(e.home)){const t={...e.home,section_order:yi(e.home.section_order),hidden_sections:yi(e.home.hidden_sections),hidden_info_cards:yi(e.home.hidden_info_cards)};if("favorite_entities"in e.home&&(t.favorite_entities=yi(e.home.favorite_entities)),"scene_3d"in e.home&&xi(e.home.scene_3d)){const a=pa(e.home.scene_3d);!1===e.home.scene_3d.enabled?t.scene_3d={...a,enabled:!1}:t.scene_3d=a}e.home=t}if(xi(e.dashboard)){const t={...e.dashboard};if("avatar_url"in t){const e=Fa(t.avatar_url);e?t.avatar_url=e:delete t.avatar_url}if("background_image_url"in t){const e=Fa(t.background_image_url);e?t.background_image_url=e:delete t.background_image_url}e.dashboard=t}if(xi(e.blueprints)){const t=xi(e.blueprints.replacements)?e.blueprints.replacements:{};e.blueprints={...e.blueprints,pages:fi(e.blueprints.pages),replacements:t}}if(delete e.permissions,xi(e.cards)){const t={slots:gi(e.cards.slots)},a=function(t){if(!xi(t))return;const e={};"grid"!==t.mode&&"freeform"!==t.mode||(e.mode=t.mode);"boolean"==typeof t.snap_enabled&&(e.snap_enabled=t.snap_enabled);"number"==typeof t.snap_distance&&Number.isFinite(t.snap_distance)&&(e.snap_distance=Math.max(0,Math.min(40,Math.round(t.snap_distance))));"boolean"==typeof t.collision_push&&(e.collision_push=t.collision_push);"number"==typeof t.canvas_width&&Number.isFinite(t.canvas_width)&&t.canvas_width>=320&&(e.canvas_width=Math.min(4096,Math.round(t.canvas_width)));"number"==typeof t.tablet_canvas_width&&Number.isFinite(t.tablet_canvas_width)&&t.tablet_canvas_width>=320&&(e.tablet_canvas_width=Math.min(2048,Math.round(t.tablet_canvas_width)));if(xi(t.views)){const a={};for(const[e,r]of Object.entries(t.views)){if(!e||!xi(r))continue;const t={};"grid"!==r.mode&&"freeform"!==r.mode||(t.mode=r.mode),"number"==typeof r.canvas_width&&Number.isFinite(r.canvas_width)&&r.canvas_width>=320&&(t.canvas_width=Math.min(4096,Math.round(r.canvas_width))),"number"==typeof r.tablet_canvas_width&&Number.isFinite(r.tablet_canvas_width)&&r.tablet_canvas_width>=320&&(t.tablet_canvas_width=Math.min(2048,Math.round(r.tablet_canvas_width))),Object.keys(t).length&&(a[e]=t)}Object.keys(a).length&&(e.views=a)}return Object.keys(e).length?e:void 0}(e.cards.layout);a&&(t.layout=a),e.cards=t}return e}(Gr(t.hdp_config,a.mapping)),visual_config:mi(t.visual_config),blueprints:r}}function mi(t){if(!t||"object"!=typeof t||Array.isArray(t))return;const e={...t};e.card_style&&(e.card_style=function(t,e="classic"){return"string"==typeof t&&ni.includes(t)?t:e}(e.card_style)),e.layout_density&&(e.layout_density=function(t,e="standard"){return"string"==typeof t&&oi.includes(t)?t:e}(e.layout_density));const a=function(t){if(!xi(t))return;const e={};for(const[a,r]of Object.entries(t))a&&"string"==typeof r&&di(r,"md")===r&&(e[a]=r);return Object.keys(e).length?e:void 0}(e.card_sizes);a?e.card_sizes=a:delete e.card_sizes;const r=function(t){if(!xi(t))return;const e={};for(const[a,r]of Object.entries(t))a&&"string"==typeof r&&ni.includes(r)&&(e[a]=r);return Object.keys(e).length?e:void 0}(e.area_skins);r?e.area_skins=r:delete e.area_skins;const i=function(t){if(!xi(t))return;const e=["dawn","day","dusk","night","midnight"],a=new Set(ue.map(t=>t.id)),r={};for(const i of e){const e=t[i];"string"==typeof e&&a.has(e)&&(r[i]=e)}return Object.keys(r).length?r:void 0}(e.time_moods);return i?e.time_moods=i:delete e.time_moods,e}function fi(t){return Array.isArray(t)?t.filter(t=>{if(!t||"object"!=typeof t)return!1;const e=t;return"string"==typeof e.id&&"string"==typeof e.name&&"string"==typeof e.blueprint_yaml&&"object"==typeof e.card&&null!==e.card}).map(t=>({...t,icon:"string"==typeof t.icon?t.icon:"mdi:puzzle",inputs:t.inputs&&"object"==typeof t.inputs&&!Array.isArray(t.inputs)?t.inputs:{}})):[]}function gi(t){if(!xi(t))return{};const e={};for(const[a,r]of Object.entries(t)){if(!a||!xi(r))continue;const t={};!1===r.enabled&&(t.enabled=!1),"number"==typeof r.order&&Number.isFinite(r.order)&&(t.order=r.order),"string"==typeof r.size&&di(r.size,"md")===r.size&&(t.size=r.size),"number"==typeof r.grid_columns&&Number.isFinite(r.grid_columns)&&(t.grid_columns=Math.max(1,Math.min(4,Math.round(r.grid_columns)))),"number"==typeof r.grid_rows&&Number.isFinite(r.grid_rows)&&(t.grid_rows=Math.max(1,Math.min(6,Math.round(r.grid_rows))));const i=vi(r.freeform);i&&(t.freeform=i),"custom"!==r.kind&&"domain"!==r.kind&&"entity"!==r.kind||(t.kind=r.kind),"string"==typeof r.domain&&/^[a-z_][a-z0-9_]*$/.test(r.domain)&&(t.domain=r.domain),"string"==typeof r.entity_id&&/^[a-z_][a-z0-9_]*\.[a-z0-9_]+$/.test(r.entity_id)&&(t.entity_id=r.entity_id),"string"==typeof r.title&&(t.title=r.title.trim().slice(0,80));const n=Fa(r.background_image_url);n&&(t.background_image_url=n),n&&!0===r.theme_from_image&&(t.theme_from_image=!0),"string"==typeof r.yaml&&(t.yaml=r.yaml),e[a]=t}return e}function bi(t){if(!xi(t))return;const e=Number(t.x),a=Number(t.y),r=Number(t.width),i=Number(t.height);return[e,a,r,i].every(Number.isFinite)?{x:Math.max(0,Math.round(e)),y:Math.max(0,Math.round(a)),width:Math.max(150,Math.round(r)),height:Math.max(96,Math.round(i))}:void 0}function vi(t){if(!xi(t))return;const e={},a=bi(t.desktop),r=bi(t.tablet);return a&&(e.desktop=a),r&&(e.tablet=r),Object.keys(e).length?e:void 0}function yi(t){return Array.isArray(t)?t.filter(t=>"string"==typeof t&&t.length>0):[]}function _i(...t){const e=new Set;for(const a of t)for(const t of yi(a))e.add(t);return Array.from(e)}function xi(t){return Boolean(t&&"object"==typeof t&&!Array.isArray(t))}const wi=new Set(["light","switch","climate","cover","fan","media_player","scene","script","lock"]);class $i extends st{constructor(){super(...arguments),this.open=!1,this.themeMode="auto",this._tab="appearance",this._homeName="",this._avatarUrl="",this._primaryColor="#6366F1",this._cardStyle="glass",this._layoutDensity="standard",this._borderRadius=20,this._showWallpaper=!0,this._backgroundImageUrl="",this._wallpaperBlur=28,this._wallpaperScrim=.72,this._selectedBgSlot="home.welcome",this._cardBackgrounds={},this._themePreset="auto",this._sectionOrder=Er.map(t=>t.id),this._hiddenSections=[],this._favorites=[],this._favQuery="",this._weatherEntity="",this._alarmEntity="",this._hiddenAreas=[],this._areaOrder=[],this._hideUnavailable=!1,this._hiddenPersons=[],this._hiddenDomains=[],this._hiddenKeywordsText="",this._visibleKeywordsText="",this._restrictNonAdmin=!1,this._restrictSettings=!1,this._shareInput="",this._confirmReset=!1,this._saving=!1,this._status="",this._wasOpen=!1}willUpdate(){if(this.open&&!this._wasOpen){const t=this.config||{type:"custom:hass-dashboard-pro"},e=t.hdp_config?.visual||{};this._homeName=t.hdp_config?.dashboard?.name||t.title||"我的家",this._avatarUrl=t.hdp_config?.dashboard?.avatar_url||"",this._backgroundImageUrl=t.hdp_config?.dashboard?.background_image_url||"",this._primaryColor=e.colors?.primary||("forest"===e.theme?"#10B981":"warm"===e.theme?"#D97736":"#6366F1"),this._cardStyle=be(t),this._layoutDensity=ve(t),this._borderRadius=Number(e.border_radius)||20,this._showWallpaper=!1!==e.show_wallpaper,this._wallpaperBlur=Number.isFinite(Number(e.wallpaper_blur))?Number(e.wallpaper_blur):28,this._wallpaperScrim=Number.isFinite(Number(e.wallpaper_scrim))?Number(e.wallpaper_scrim):.72,this._themePreset=this.themeMode,this._sectionOrder=Br(t.hdp_config?.home?.section_order),this._hiddenSections=Array.isArray(t.hdp_config?.home?.hidden_sections)?[...t.hdp_config.home.hidden_sections]:[],this._favorites=Array.isArray(t.hdp_config?.home?.favorite_entities)?[...t.hdp_config.home.favorite_entities]:[],this._weatherEntity=t.hdp_config?.header?.weather_entity||"",this._alarmEntity=t.hdp_config?.header?.alarm_entity||"",this._hiddenAreas=Bt(t),this._areaOrder=this._buildNormalizedAreaOrder(t),this._hideUnavailable=Boolean(t.hdp_config?.areas?.hide_unavailable),this._hiddenPersons=function(t){const e=Mt(t),a=e;return Array.isArray(e?.people?.hidden_persons)?Dt(e?.people?.hidden_persons):Dt(e?.people?.hidden_persons,a?.hidden_persons,t.hidden_persons)}(t),this._hiddenDomains=Tt(t),this._hiddenKeywordsText=Lt(t).join(", "),this._visibleKeywordsText=It(t).join(", "),this._restrictNonAdmin=Boolean(t.hdp_config?.permissions?.restrict_non_admin),this._restrictSettings=Boolean(t.hdp_config?.permissions?.restrict_settings);const a={},r=t.hdp_config?.cards?.slots||{};for(const t of Nr){const e=r[t.key]?.background_image_url;"string"==typeof e&&e&&(a[t.key]=e)}this._cardBackgrounds=a,this._confirmReset=!1,this._status=""}this._wasOpen=this.open}_buildNormalizedAreaOrder(t){const e=Object.keys(this.hass?.areas||{}),a=Pt(t),r=[];for(const t of a)e.includes(t)&&!r.includes(t)&&r.push(t);for(const t of e)r.includes(t)||r.push(t);return r}_splitKeywords(t){return Array.from(new Set(t.split(/[,，\n]/).map(t=>t.trim().toLowerCase()).filter(Boolean)))}_close(){this.dispatchEvent(new CustomEvent("hdp-settings-close",{bubbles:!0,composed:!0}))}_applyMood(t){this._primaryColor=t.primary,this._themePreset=t.theme,this._cardStyle=t.cardStyle,this._borderRadius=t.radius,this._layoutDensity=t.density,this._status=`已应用「${t.name}」，点击保存生效`}_randomTheme(){const t=function(t){const e=Math.floor(360*Math.random()),a=66+Math.floor(20*Math.random()),r="dark"===t?58+Math.floor(12*Math.random()):44+Math.floor(12*Math.random()),i=["glass","aurora","gradient","soft","soft-data","classic"],n=i[Math.floor(Math.random()*i.length)],s=[14,16,18,20,22,24];return{primary:ge(e,a,r),cardStyle:n,radius:s[Math.floor(Math.random()*s.length)]}}("auto"===this._themePreset?this.hass?.themes?.darkMode?"dark":"light":this._themePreset);this._primaryColor=t.primary,this._cardStyle=t.cardStyle,this._borderRadius=t.radius,this._status=`已生成灵感主题 (${t.primary})`}async _extractFromWallpaper(){if(!this._backgroundImageUrl.trim())return void(this._status="请先填写背景壁纸 URL");this._status="正在提取壁纸主色…";const t=await async function(t){return t&&"undefined"!=typeof document?new Promise(e=>{const a=new Image;a.crossOrigin="anonymous";const r=window.setTimeout(()=>e(null),3500);a.onload=()=>{window.clearTimeout(r);try{const t=document.createElement("canvas");t.width=24,t.height=24;const r=t.getContext("2d");if(!r)return e(null);r.drawImage(a,0,0,24,24);const i=r.getImageData(0,0,24,24).data;let n=99,s=102,o=241,d=-1;for(let t=0;t<i.length;t+=4){const e=i[t],a=i[t+1],r=i[t+2];if(i[t+3]<180)continue;const l=Math.max(e,a,r),c=Math.min(e,a,r),p=(.299*e+.587*a+.114*r)/255,h=(0===l?0:(l-c)/l)*(1-1.4*Math.abs(p-.52));h>d&&(d=h,n=e,s=a,o=r)}const l=t=>t.toString(16).padStart(2,"0");e(`#${l(n)}${l(s)}${l(o)}`)}catch{e(null)}},a.onerror=()=>{window.clearTimeout(r),e(null)},a.src=t}):null}(this._backgroundImageUrl.trim());t?(this._primaryColor=t,this._status=`已提取壁纸主色 ${t}`):this._status="跨域受限无法自动取色，可改用本地 /local/ 壁纸或手动选色"}_moveItem(t,e,a){const r=[...t],i=e+a;return i<0||i>=r.length||([r[e],r[i]]=[r[i],r[e]]),r}_toggleInList(t,e){return t.includes(e)?t.filter(t=>t!==e):[...t,e]}_setCardBg(t,e){this._cardBackgrounds={...this._cardBackgrounds,[t]:e}}async _exportShareCode(){const t=this.config?.hdp_config||{},e=pi(function(t){const e={hdp_config:t.hdp_config,visual_config:t.visual_config||void 0,blueprints:t.blueprints||[]};return{schema:ci,version:1,exported_at:t.exported_at||(new Date).toISOString(),name:t.name,hdp_config:t.hdp_config,visual_config:t.visual_config||void 0,blueprints:t.blueprints||[],source_entities:Jr(e)}}({name:this._homeName||"Hass Dashboard Pro",hdp_config:{...t,home:{...t.home||{hidden_info_cards:[]},section_order:this._sectionOrder,hidden_sections:this._hiddenSections,favorite_entities:this._favorites},visual:{...t.visual||{},card_style:this._cardStyle,layout_density:this._layoutDensity,border_radius:this._borderRadius,colors:{...t.visual?.colors||{},primary:this._primaryColor}}}}));this._shareInput=e;try{await navigator.clipboard.writeText(e),this._status="已复制 HDP1 分享码"}catch{this._status="已生成分享码，请手动复制"}}_applyShareCode(){if(this.hass&&this._shareInput.trim())try{const t=hi(this._shareInput.trim()),e=ui(t,this.hass),a={...this.config||{type:"custom:hass-dashboard-pro"},hdp_config:e.hdp_config};this.dispatchEvent(new CustomEvent("hdp-config-changed",{detail:{nextConfig:a,persistedToLovelace:!1},bubbles:!0,composed:!0})),this._status=`已导入「${t.name||"方案"}」并匹配 ${Object.keys(e.mapping.mapping).length} 个实体`}catch(t){this._status=`分享码无效: ${t instanceof Error?t.message:String(t)}`}else this._status="请先粘贴 HDP1 分享码"}async _resetVisualAndLayout(){if(!this._confirmReset)return this._confirmReset=!0,void(this._status="再次点击「确认重置」恢复默认外观与布局（保留 AI 自定义卡片）");this._confirmReset=!1,this._primaryColor="#6366F1",this._cardStyle="glass",this._layoutDensity="standard",this._borderRadius=20,this._showWallpaper=!0,this._wallpaperBlur=28,this._wallpaperScrim=.72,this._themePreset="dark",this._sectionOrder=Er.map(t=>t.id),this._hiddenSections=["people"],this._cardBackgrounds={},this._hideUnavailable=!1,this._hiddenAreas=[],this._hiddenDomains=[],this._hiddenKeywordsText="",this._visibleKeywordsText="",await this._save()}async _save(){this._saving=!0;try{const t=await async function(t,e,a){const r=t=>{const e=JSON.parse(JSON.stringify(t||{type:"custom:hass-dashboard-pro"}));e.hdp_config||(e.hdp_config={});const r=e.hdp_config;if(r.dashboard&&"object"==typeof r.dashboard||(r.dashboard={name:"我的家",icon:"mdi:home"}),r.visual&&"object"==typeof r.visual||(r.visual={}),r.home&&"object"==typeof r.home||(r.home={section_order:[],hidden_sections:[],hidden_info_cards:[]}),r.header&&"object"==typeof r.header||(r.header={show_time:!0,show_weather:!0,show_notifications:!0}),r.people&&"object"==typeof r.people||(r.people={hidden_persons:[]}),r.areas&&"object"==typeof r.areas||(r.areas={hidden_areas:[],area_order:[],hide_unavailable:!1}),r.devices&&"object"==typeof r.devices||(r.devices={hidden_domains:[],hidden_device_types:[],hidden_keywords:[],visible_keywords:[]}),r.permissions&&"object"==typeof r.permissions||(r.permissions={restrict_non_admin:!1,restrict_settings:!1}),r.cards&&"object"==typeof r.cards||(r.cards={slots:{}}),r.cards.slots&&"object"==typeof r.cards.slots||(r.cards.slots={}),"string"==typeof a.homeName&&a.homeName.trim()&&(r.dashboard.name=a.homeName.trim(),e.title=a.homeName.trim()),"string"==typeof a.backgroundImageUrl){const t=a.backgroundImageUrl.trim();t?r.dashboard.background_image_url=t:delete r.dashboard.background_image_url}if("string"==typeof a.avatarUrl){const t=a.avatarUrl.trim();t?r.dashboard.avatar_url=t:delete r.dashboard.avatar_url}const i=r.visual;if(a.primaryColor){const t=i.colors&&"object"==typeof i.colors?{...i.colors}:{};t.primary=a.primaryColor,i.colors=t}if("number"==typeof a.borderRadius&&Number.isFinite(a.borderRadius)&&(i.border_radius=Math.max(10,Math.min(28,Math.round(a.borderRadius)))),a.cardStyle&&(i.card_style=a.cardStyle),a.layoutDensity&&(i.layout_density=a.layoutDensity),"boolean"==typeof a.showWallpaper&&(i.show_wallpaper=a.showWallpaper),"number"==typeof a.wallpaperBlur&&Number.isFinite(a.wallpaperBlur)&&(i.wallpaper_blur=Math.max(0,Math.min(40,Math.round(a.wallpaperBlur)))),"number"==typeof a.wallpaperScrim&&Number.isFinite(a.wallpaperScrim)&&(i.wallpaper_scrim=Math.max(.25,Math.min(.92,Number(a.wallpaperScrim.toFixed(2))))),a.themePreset&&(i.theme=a.themePreset),Array.isArray(a.sectionOrder)&&(r.home.section_order=Br(a.sectionOrder)),Array.isArray(a.hiddenSections)&&(r.home.hidden_sections=Array.from(new Set(a.hiddenSections))),Array.isArray(a.favoriteEntities)&&(r.home.favorite_entities=Array.from(new Set(a.favoriteEntities))),"string"==typeof a.weatherEntity&&(r.header.weather_entity=a.weatherEntity),"string"==typeof a.alarmEntity&&(r.header.alarm_entity=a.alarmEntity),Array.isArray(a.hiddenPersons)&&(r.people.hidden_persons=Array.from(new Set(a.hiddenPersons))),Array.isArray(a.hiddenAreas)&&(r.areas.hidden_areas=Array.from(new Set(a.hiddenAreas))),Array.isArray(a.areaOrder)&&(r.areas.area_order=Array.from(new Set(a.areaOrder))),"boolean"==typeof a.hideUnavailable&&(r.areas.hide_unavailable=a.hideUnavailable),Array.isArray(a.hiddenDomains)&&(r.devices.hidden_domains=Array.from(new Set(a.hiddenDomains))),Array.isArray(a.hiddenKeywords)&&(r.devices.hidden_keywords=Array.from(new Set(a.hiddenKeywords))),Array.isArray(a.visibleKeywords)&&(r.devices.visible_keywords=Array.from(new Set(a.visibleKeywords))),"boolean"==typeof a.restrictNonAdmin&&(r.permissions.restrict_non_admin=a.restrictNonAdmin),"boolean"==typeof a.restrictSettings&&(r.permissions.restrict_settings=a.restrictSettings),a.cardBackgrounds&&"object"==typeof a.cardBackgrounds)for(const[t,e]of Object.entries(a.cardBackgrounds)){const a=String(e||"").trim(),i=r.cards.slots[t]&&"object"==typeof r.cards.slots[t]?{...r.cards.slots[t]}:{};a?(i.background_image_url=a,r.cards.slots[t]=i):i.background_image_url&&(delete i.background_image_url,r.cards.slots[t]=i)}return e},i=r(e);Sr(i);let n=!1;const s=t,o=Ar();if(s?.callWS&&o)try{const t=await s.callWS({type:"lovelace/config",url_path:o});if(t?.strategy){const e=r(t.strategy);await s.callWS({type:"lovelace/config/save",url_path:o,config:{...t,strategy:e}}),n=!0}}catch{n=!1}return{persistedToLovelace:n,nextConfig:i}}(this.hass,this.config||{type:"custom:hass-dashboard-pro"},{homeName:this._homeName,avatarUrl:this._avatarUrl,backgroundImageUrl:this._backgroundImageUrl,primaryColor:this._primaryColor,cardStyle:this._cardStyle,layoutDensity:this._layoutDensity,borderRadius:this._borderRadius,showWallpaper:this._showWallpaper,wallpaperBlur:this._wallpaperBlur,wallpaperScrim:this._wallpaperScrim,themePreset:this._themePreset,sectionOrder:this._sectionOrder,hiddenSections:this._hiddenSections,favoriteEntities:this._favorites,weatherEntity:this._weatherEntity,alarmEntity:this._alarmEntity,hiddenPersons:this._hiddenPersons,hiddenAreas:this._hiddenAreas,areaOrder:this._areaOrder,hideUnavailable:this._hideUnavailable,hiddenDomains:this._hiddenDomains,hiddenKeywords:this._splitKeywords(this._hiddenKeywordsText),visibleKeywords:this._splitKeywords(this._visibleKeywordsText),restrictNonAdmin:this._restrictNonAdmin,restrictSettings:this._restrictSettings,cardBackgrounds:this._cardBackgrounds});this.dispatchEvent(new CustomEvent("hdp-theme-mode",{detail:{mode:this._themePreset},bubbles:!0,composed:!0})),this.dispatchEvent(new CustomEvent("hdp-config-changed",{detail:{nextConfig:t.nextConfig,persistedToLovelace:t.persistedToLovelace},bubbles:!0,composed:!0})),this._status=t.persistedToLovelace?"已保存至 Home Assistant":"已应用到预览",this._close()}finally{this._saving=!1}}_renderAppearanceTab(){const t=this._cardBackgrounds[this._selectedBgSlot]||"";return U`
      <div class="group">
        <div class="group-title">
          <span>一键生成主题</span>
          <div style="display:flex;gap:6px;">
            <button type="button" class="pill-btn" style="padding:4px 10px;font-size:11px;" @click=${this._randomTheme}>🎲 随机灵感</button>
            <button type="button" class="pill-btn" style="padding:4px 10px;font-size:11px;" @click=${this._extractFromWallpaper}>🎨 壁纸取色</button>
          </div>
        </div>
        <div class="mood-grid">
          ${me.map(t=>U`
            <button
              type="button"
              class="mood-card"
              data-active="${this._primaryColor.toLowerCase()===t.primary.toLowerCase()&&this._cardStyle===t.cardStyle?"true":"false"}"
              @click=${()=>this._applyMood(t)}
            >
              <span class="swatch-dot" style="background:${t.primary};"></span>
              <span>${t.name}</span>
            </button>
          `)}
        </div>
      </div>

      <div class="group">
        <div class="group-title">卡片皮肤与排版</div>
        <div class="chip-wrap">
          ${fe.map(t=>U`
            <button
              type="button"
              class="pill-btn"
              data-active="${this._cardStyle===t.id?"true":"false"}"
              @click=${()=>{this._cardStyle=t.id}}
            >${t.label}</button>
          `)}
        </div>

        <div class="gen-row" style="justify-content:space-between;">
          <div class="seg">
            <button type="button" class="seg-btn" data-active="${"light"===this._themePreset?"true":"false"}" @click=${()=>{this._themePreset="light"}}>浅色</button>
            <button type="button" class="seg-btn" data-active="${"dark"===this._themePreset?"true":"false"}" @click=${()=>{this._themePreset="dark"}}>深色</button>
            <button type="button" class="seg-btn" data-active="${"auto"===this._themePreset?"true":"false"}" @click=${()=>{this._themePreset="auto"}}>自动</button>
          </div>
          <div style="display:flex;align-items:center;gap:8px;font-size:12px;color:var(--hdp-text-secondary);">
            <span>主色</span>
            <input type="color" class="color-picker" .value=${this._primaryColor} @input=${t=>{this._primaryColor=t.target.value}} />
            <span class="tabular">${this._primaryColor}</span>
          </div>
        </div>

        <div class="gen-row" style="justify-content:space-between;">
          <span style="font-size:12.5px;color:var(--hdp-text-secondary);">布局密度</span>
          <div class="seg">
            <button type="button" class="seg-btn" data-active="${"compact"===this._layoutDensity?"true":"false"}" @click=${()=>{this._layoutDensity="compact"}}>紧凑</button>
            <button type="button" class="seg-btn" data-active="${"standard"===this._layoutDensity?"true":"false"}" @click=${()=>{this._layoutDensity="standard"}}>标准</button>
            <button type="button" class="seg-btn" data-active="${"spacious"===this._layoutDensity?"true":"false"}" @click=${()=>{this._layoutDensity="spacious"}}>宽松</button>
          </div>
        </div>

        <label class="field">
          <span>卡片圆角：${this._borderRadius}px</span>
          <input type="range" min="10" max="28" step="1" .value=${String(this._borderRadius)} @input=${t=>{this._borderRadius=Number(t.target.value)}} />
        </label>
      </div>

      <div class="group">
        <div class="group-title">全局背景壁纸与品牌</div>
        <label class="field">
          <span>首页名称</span>
          <input class="input" type="text" .value=${this._homeName} @input=${t=>{this._homeName=t.target.value}} />
        </label>
        <label class="field">
          <span>头像 URL（留空使用名称首字）</span>
          <input class="input" type="text" placeholder="/local/avatar.jpg 或 https://..." .value=${this._avatarUrl} @input=${t=>{this._avatarUrl=t.target.value}} />
        </label>
        <div class="sec-row">
          <div class="sec-meta">
            <span class="sec-name">启用全局壁纸</span>
            <span class="sec-desc">关闭后使用纯净极光底色</span>
          </div>
          <button type="button" class="switch" data-on="${this._showWallpaper?"true":"false"}" @click=${()=>{this._showWallpaper=!this._showWallpaper}}></button>
        </div>
        <label class="field">
          <span>壁纸 URL</span>
          <input class="input" type="text" placeholder="/local/wallpaper.jpg 或 https://..." .value=${this._backgroundImageUrl} @input=${t=>{this._backgroundImageUrl=t.target.value}} />
        </label>
        <label class="field">
          <span>壁纸模糊度：${this._wallpaperBlur}px</span>
          <input type="range" min="0" max="40" step="1" .value=${String(this._wallpaperBlur)} @input=${t=>{this._wallpaperBlur=Number(t.target.value)}} />
        </label>
        <label class="field">
          <span>遮罩浓度：${Math.round(100*this._wallpaperScrim)}%</span>
          <input type="range" min="25" max="92" step="1" .value=${String(Math.round(100*this._wallpaperScrim))} @input=${t=>{this._wallpaperScrim=Number(t.target.value)/100}} />
        </label>
      </div>

      <div class="group">
        <div class="group-title">单卡片专属背景</div>
        <div class="gen-row">
          <select class="select" style="flex:1 1 auto;" .value=${this._selectedBgSlot} @change=${t=>{this._selectedBgSlot=t.target.value}}>
            ${Nr.map(t=>U`<option value="${t.key}">${t.label}${this._cardBackgrounds[t.key]?" · 已设置":""}</option>`)}
          </select>
          ${t?U`<button type="button" class="pill-btn" @click=${()=>this._setCardBg(this._selectedBgSlot,"")}>清除</button>`:null}
        </div>
        <input class="input" type="text" placeholder="为所选卡片设置独立背景图 URL（自动叠加暗角保证文字清晰）" .value=${t} @input=${t=>this._setCardBg(this._selectedBgSlot,t.target.value)} />
        ${t?U`<div class="bg-preview" style="background-image:url('${t}');"><span>${Nr.find(t=>t.key===this._selectedBgSlot)?.label} 背景预览</span></div>`:null}
      </div>
    `}_renderHomeTab(){const t=new Map(Er.map(t=>[t.id,t])),e=Object.keys(this.hass?.states||{}).filter(t=>t.startsWith("weather.")),a=Object.keys(this.hass?.states||{}).filter(t=>t.startsWith("alarm_control_panel.")||t.startsWith("lock.")),r=this.hass?Wt(this.hass,Nt(this.config||{})).filter(t=>wi.has(t.domain)):[],i=this._favQuery.trim().toLowerCase(),n=r.filter(t=>!i||t.name.toLowerCase().includes(i)||t.entity_id.toLowerCase().includes(i));return n.sort((t,e)=>Number(this._favorites.includes(e.entity_id))-Number(this._favorites.includes(t.entity_id))||t.name.localeCompare(e.name)),U`
      <div class="group">
        <div class="group-title">顶栏核心实体绑定</div>
        <label class="field">
          <span>天气实体</span>
          <select class="select" .value=${this._weatherEntity} @change=${t=>{this._weatherEntity=t.target.value}}>
            <option value="">自动检测</option>
            ${e.map(t=>U`<option value="${t}">${this.hass?.states[t]?.attributes?.friendly_name||t}</option>`)}
          </select>
        </label>
        <label class="field">
          <span>安防 / 门锁实体</span>
          <select class="select" .value=${this._alarmEntity} @change=${t=>{this._alarmEntity=t.target.value}}>
            <option value="">自动检测</option>
            ${a.map(t=>U`<option value="${t}">${this.hass?.states[t]?.attributes?.friendly_name||t}</option>`)}
          </select>
        </label>
      </div>

      <div class="group">
        <div class="group-title">首页模块显隐与排序</div>
        ${this._sectionOrder.map((e,a)=>{const r=t.get(e);if(!r)return null;const i=!this._hiddenSections.includes(e);return U`
            <div class="sec-row">
              <div class="sec-meta">
                <span class="sec-name">${r.label}</span>
                <span class="sec-desc">${r.description}</span>
              </div>
              <div class="sec-actions">
                <button type="button" class="mini-btn" ?disabled=${0===a} @click=${()=>{this._sectionOrder=this._moveItem(this._sectionOrder,a,-1)}}>↑</button>
                <button type="button" class="mini-btn" ?disabled=${a===this._sectionOrder.length-1} @click=${()=>{this._sectionOrder=this._moveItem(this._sectionOrder,a,1)}}>↓</button>
                <button type="button" class="switch" data-on="${i?"true":"false"}" @click=${()=>{this._hiddenSections=this._toggleInList(this._hiddenSections,e)}}></button>
              </div>
            </div>
          `})}
      </div>

      <div class="group">
        <div class="group-title">常用设备收藏 (${this._favorites.length})</div>
        <input type="search" class="input" placeholder="搜索灯光、开关、空调、窗帘、场景…" .value=${this._favQuery} @input=${t=>{this._favQuery=t.target.value}} />
        <div class="fav-list">
          ${n.slice(0,40).map(t=>U`
            <label class="fav-row">
              <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${t.name}</span>
              <input type="checkbox" .checked=${this._favorites.includes(t.entity_id)} @change=${()=>{this._favorites=this._toggleInList(this._favorites,t.entity_id)}} />
            </label>
          `)}
        </div>
      </div>
    `}_renderAreasTab(){const t=Object.keys(this.hass?.states||{}).filter(t=>t.startsWith("person."));return U`
      <div class="group">
        <div class="sec-row">
          <div class="sec-meta">
            <span class="sec-name">隐藏离线 / 不可用实体</span>
            <span class="sec-desc">过滤状态为 不可用 / 未知 的实体</span>
          </div>
          <button type="button" class="switch" data-on="${this._hideUnavailable?"true":"false"}" @click=${()=>{this._hideUnavailable=!this._hideUnavailable}}></button>
        </div>
      </div>

      <div class="group">
        <div class="group-title">区域排序与显隐 (${this._areaOrder.length})</div>
        ${this._areaOrder.map((t,e)=>{const a=this.hass?.areas?.[t],r=!this._hiddenAreas.includes(t);return U`
            <div class="sec-row">
              <div class="sec-meta">
                <span class="sec-name">${a?.name||t}</span>
                <span class="sec-desc">${t}</span>
              </div>
              <div class="sec-actions">
                <button type="button" class="mini-btn" ?disabled=${0===e} @click=${()=>{this._areaOrder=this._moveItem(this._areaOrder,e,-1)}}>↑</button>
                <button type="button" class="mini-btn" ?disabled=${e===this._areaOrder.length-1} @click=${()=>{this._areaOrder=this._moveItem(this._areaOrder,e,1)}}>↓</button>
                <button type="button" class="switch" data-on="${r?"true":"false"}" @click=${()=>{this._hiddenAreas=this._toggleInList(this._hiddenAreas,t)}}></button>
              </div>
            </div>
          `})}
      </div>

      <div class="group">
        <div class="group-title">家庭成员显示 (${t.length})</div>
        ${t.length?t.map(t=>{const e=this.hass.states[t],a=!this._hiddenPersons.includes(t);return U`
                <div class="sec-row">
                  <div class="sec-meta">
                    <span class="sec-name">${e.attributes?.friendly_name||t}</span>
                    <span class="sec-desc">${t} · ${"home"===e.state?"在家":"not_home"===e.state?"离开":e.state}</span>
                  </div>
                  <button type="button" class="switch" data-on="${a?"true":"false"}" @click=${()=>{this._hiddenPersons=this._toggleInList(this._hiddenPersons,t)}}></button>
                </div>
              `}):U`<div class="sec-desc">未检测到 person.* 实体</div>`}
      </div>
    `}_renderDevicesTab(){const t=new Map;for(const e of Object.keys(this.hass?.states||{})){const a=e.split(".")[0];t.set(a,(t.get(a)||0)+1)}const e=Array.from(t.entries()).sort((t,e)=>e[1]-t[1]);return U`
      <div class="group">
        <div class="group-title">隐藏实体域（点击切换隐藏）</div>
        <div class="chip-wrap">
          ${e.map(([t,e])=>{const a=this._hiddenDomains.includes(t);return U`
              <button
                type="button"
                class="pill-btn tabular"
                title="${t}"
                data-active="${a?"true":"false"}"
                @click=${()=>{this._hiddenDomains=this._toggleInList(this._hiddenDomains,t)}}
              >${a?"已隐藏 · ":""}${le(t,t)} (${e})</button>
            `})}
        </div>
      </div>

      <div class="group">
        <div class="group-title">关键词过滤（逗号分隔）</div>
        <label class="field">
          <span>隐藏包含以下关键词的实体</span>
          <input class="input" type="text" placeholder="例如：指示灯, led, debug" .value=${this._hiddenKeywordsText} @input=${t=>{this._hiddenKeywordsText=t.target.value}} />
        </label>
        <label class="field">
          <span>仅显示包含以下关键词的实体（留空不限制）</span>
          <input class="input" type="text" placeholder="例如：客厅, 主卧, 空调" .value=${this._visibleKeywordsText} @input=${t=>{this._visibleKeywordsText=t.target.value}} />
        </label>
      </div>
    `}_renderAdvancedTab(){return U`
      <div class="group">
        <div class="group-title">权限控制</div>
        <div class="sec-row">
          <div class="sec-meta">
            <span class="sec-name">限制非管理员编辑</span>
            <span class="sec-desc">禁止普通成员修改仪表盘布局与卡片</span>
          </div>
          <button type="button" class="switch" data-on="${this._restrictNonAdmin?"true":"false"}" @click=${()=>{this._restrictNonAdmin=!this._restrictNonAdmin}}></button>
        </div>
        <div class="sec-row">
          <div class="sec-meta">
            <span class="sec-name">对非管理员隐藏设置入口</span>
            <span class="sec-desc">仅管理员可见并打开设置抽屉</span>
          </div>
          <button type="button" class="switch" data-on="${this._restrictSettings?"true":"false"}" @click=${()=>{this._restrictSettings=!this._restrictSettings}}></button>
        </div>
      </div>

      <div class="group">
        <div class="group-title">HDP1 分享码（跨家庭迁移）</div>
        <textarea
          class="textarea"
          rows="4"
          style="font-family:ui-monospace,Consolas,monospace;font-size:11.5px;"
          placeholder="粘贴 HDP1. 开头的分享码，或点击下方导出当前配置…"
          .value=${this._shareInput}
          @input=${t=>{this._shareInput=t.target.value}}
        ></textarea>
        <div class="gen-row">
          <button type="button" class="btn" @click=${this._exportShareCode}>导出分享码</button>
          <button type="button" class="btn" @click=${this._applyShareCode}>导入并匹配实体</button>
        </div>
      </div>

      <div class="group">
        <div class="group-title">重置与关于</div>
        <div class="sec-row">
          <div class="sec-meta">
            <span class="sec-name">恢复默认外观与布局</span>
            <span class="sec-desc">会保留你的 AI 自定义设备卡片</span>
          </div>
          <button type="button" class="btn btn-danger" style="padding:7px 12px;font-size:12px;" @click=${this._resetVisualAndLayout}>
            ${this._confirmReset?"确认重置":"重置设置"}
          </button>
        </div>
        <div class="sec-desc" style="padding:4px 2px;">Hass Dashboard Pro v6.0.0-alpha · 双引擎原生组件 + AI 卡片工作台</div>
      </div>
    `}render(){if(!this.open)return null;return U`
      <div class="mask" @click=${t=>{t.target===t.currentTarget&&this._close()}}>
        <section class="sheet" role="dialog" aria-modal="true" aria-label="仪表盘设置">
          <header class="head">
            <div>
              <h2 class="title">仪表盘设置</h2>
              <div class="sub">一键生成主题、卡片皮肤/背景、区域与设备过滤</div>
            </div>
            <button type="button" class="close-btn" aria-label="关闭" @click=${this._close}>×</button>
          </header>

          <nav class="tabs" role="tablist">
            ${[{id:"appearance",label:"外观与主题"},{id:"home",label:"首页与收藏"},{id:"areas",label:"区域与人员"},{id:"devices",label:"设备过滤"},{id:"advanced",label:"高级与迁移"}].map(t=>U`
              <button
                type="button"
                class="tab-btn"
                data-tab="${t.id}"
                data-active="${this._tab===t.id?"true":"false"}"
                @click=${()=>{this._tab=t.id}}
              >${t.label}</button>
            `)}
          </nav>

          <div class="scroll">
            ${"appearance"===this._tab?this._renderAppearanceTab():null}
            ${"home"===this._tab?this._renderHomeTab():null}
            ${"areas"===this._tab?this._renderAreasTab():null}
            ${"devices"===this._tab?this._renderDevicesTab():null}
            ${"advanced"===this._tab?this._renderAdvancedTab():null}
          </div>

          <footer class="foot">
            <span class="status">${this._status}</span>
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn" @click=${this._close}>取消</button>
              <button type="button" class="btn btn-primary" ?disabled=${this._saving} @click=${this._save}>保存并应用</button>
            </div>
          </footer>
        </section>
      </div>
    `}}$i.properties={hass:{attribute:!1},config:{attribute:!1},open:{type:Boolean},themeMode:{type:String},_tab:{state:!0},_homeName:{state:!0},_avatarUrl:{state:!0},_primaryColor:{state:!0},_cardStyle:{state:!0},_layoutDensity:{state:!0},_borderRadius:{state:!0},_showWallpaper:{state:!0},_backgroundImageUrl:{state:!0},_wallpaperBlur:{state:!0},_wallpaperScrim:{state:!0},_selectedBgSlot:{state:!0},_cardBackgrounds:{state:!0},_themePreset:{state:!0},_sectionOrder:{state:!0},_hiddenSections:{state:!0},_favorites:{state:!0},_favQuery:{state:!0},_weatherEntity:{state:!0},_alarmEntity:{state:!0},_hiddenAreas:{state:!0},_areaOrder:{state:!0},_hideUnavailable:{state:!0},_hiddenPersons:{state:!0},_hiddenDomains:{state:!0},_hiddenKeywordsText:{state:!0},_visibleKeywordsText:{state:!0},_restrictNonAdmin:{state:!0},_restrictSettings:{state:!0},_shareInput:{state:!0},_confirmReset:{state:!0},_saving:{state:!0},_status:{state:!0}},$i.styles=[ye,n`
      :host {
        display: contents;
      }

      .mask {
        position: fixed;
        inset: 0;
        z-index: 60;
        background: rgba(5, 8, 16, 0.52);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        display: flex;
        justify-content: flex-end;
      }

      .sheet {
        width: min(560px, 100%);
        height: 100%;
        background: var(--hdp-surface-card-strong);
        border-left: 1px solid var(--hdp-border-strong);
        box-shadow: -20px 0 60px rgba(0, 0, 0, 0.38);
        display: flex;
        flex-direction: column;
        color: var(--hdp-text);
      }

      .head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 16px 20px 12px;
        border-bottom: 1px solid var(--hdp-border);
      }

      .title { margin: 0; font-size: 17px; font-weight: 700; }
      .sub { font-size: 11.5px; color: var(--hdp-text-muted); margin-top: 2px; }

      .close-btn {
        appearance: none;
        width: 34px;
        height: 34px;
        border-radius: 999px;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
        color: var(--hdp-text);
        font-size: 18px;
        cursor: pointer;
      }

      .tabs {
        display: flex;
        gap: 4px;
        padding: 10px 18px;
        border-bottom: 1px solid var(--hdp-border);
        overflow-x: auto;
        scrollbar-width: none;
      }
      .tabs::-webkit-scrollbar { display: none; }

      .tab-btn {
        appearance: none;
        border: 1px solid transparent;
        background: transparent;
        color: var(--hdp-text-secondary);
        font: inherit;
        font-size: 12px;
        font-weight: 650;
        padding: 6px 12px;
        border-radius: 999px;
        cursor: pointer;
        white-space: nowrap;
      }
      .tab-btn:hover { background: var(--hdp-surface-tile-hover); }
      .tab-btn[data-active="true"] {
        background: color-mix(in srgb, var(--hdp-primary) 20%, transparent);
        border-color: color-mix(in srgb, var(--hdp-primary) 45%, transparent);
        color: var(--hdp-text);
      }

      .scroll {
        flex: 1 1 auto;
        min-height: 0;
        overflow-y: auto;
        padding: 16px 20px;
        display: flex;
        flex-direction: column;
        gap: 18px;
      }

      .group {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .group-title {
        font-size: 11.5px;
        font-weight: 700;
        letter-spacing: 0.04em;
        color: var(--hdp-text-muted);
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .field {
        display: flex;
        flex-direction: column;
        gap: 6px;
        font-size: 12.5px;
        color: var(--hdp-text-secondary);
      }

      .input,
      .select,
      .textarea {
        width: 100%;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
        color: var(--hdp-text);
        border-radius: 11px;
        padding: 8px 11px;
        font: inherit;
        font-size: 12.5px;
        outline: none;
      }
      .input:focus, .select:focus, .textarea:focus { border-color: var(--hdp-primary); }

      .mood-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
      }

      .mood-card {
        appearance: none;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
        color: var(--hdp-text);
        border-radius: 12px;
        padding: 9px 10px;
        font: inherit;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 8px;
        transition: border-color 0.16s ease, transform 0.16s var(--hdp-ease);
      }
      .mood-card:hover { border-color: var(--hdp-border-strong); transform: translateY(-1px); }
      .mood-card[data-active="true"] {
        border-color: var(--hdp-primary);
        box-shadow: 0 0 0 1px var(--hdp-primary);
      }
      .swatch-dot { width: 14px; height: 14px; border-radius: 999px; flex-shrink: 0; }

      .gen-row {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        align-items: center;
      }

      .pill-btn {
        appearance: none;
        border: 1px solid var(--hdp-border-strong);
        background: var(--hdp-surface-tile);
        color: var(--hdp-text);
        font: inherit;
        font-size: 12px;
        font-weight: 600;
        padding: 7px 12px;
        border-radius: 999px;
        cursor: pointer;
      }
      .pill-btn:hover { background: var(--hdp-surface-tile-hover); border-color: var(--hdp-primary); }
      .pill-btn[data-active="true"] {
        background: var(--hdp-primary);
        border-color: var(--hdp-primary);
        color: #FFFFFF;
      }

      .color-picker {
        width: 34px;
        height: 30px;
        border: 1px solid var(--hdp-border);
        border-radius: 8px;
        padding: 2px;
        background: transparent;
        cursor: pointer;
      }

      .seg {
        display: inline-flex;
        padding: 3px;
        border-radius: 999px;
        background: var(--hdp-surface-tile);
        border: 1px solid var(--hdp-border);
        width: fit-content;
      }
      .seg-btn {
        appearance: none;
        border: none;
        background: transparent;
        color: var(--hdp-text-secondary);
        font: inherit;
        font-size: 12px;
        font-weight: 600;
        padding: 5px 13px;
        border-radius: 999px;
        cursor: pointer;
      }
      .seg-btn[data-active="true"] { background: var(--hdp-primary); color: #FFFFFF; }

      .sec-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 9px 12px;
        border-radius: 12px;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
      }
      .sec-meta { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
      .sec-name { font-size: 12.5px; font-weight: 650; }
      .sec-desc { font-size: 11px; color: var(--hdp-text-muted); }
      .sec-actions { display: inline-flex; align-items: center; gap: 5px; flex-shrink: 0; }

      .mini-btn {
        appearance: none;
        width: 27px;
        height: 27px;
        border-radius: 8px;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-card);
        color: var(--hdp-text);
        font: inherit;
        font-size: 12px;
        cursor: pointer;
      }
      .mini-btn:disabled { opacity: 0.35; cursor: not-allowed; }

      .switch {
        appearance: none;
        width: 38px;
        height: 21px;
        border-radius: 999px;
        background: var(--hdp-track);
        border: none;
        position: relative;
        cursor: pointer;
        transition: background 0.18s ease;
        flex-shrink: 0;
      }
      .switch::after {
        content: '';
        position: absolute;
        width: 15px;
        height: 15px;
        border-radius: 999px;
        background: #FFFFFF;
        top: 3px;
        left: 3px;
        transition: transform 0.18s var(--hdp-ease);
      }
      .switch[data-on="true"] { background: var(--hdp-primary); }
      .switch[data-on="true"]::after { transform: translateX(17px); }

      .fav-list {
        max-height: 220px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .fav-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 7px 10px;
        border-radius: 10px;
        background: var(--hdp-surface-tile);
        font-size: 12.5px;
        cursor: pointer;
      }

      .chip-wrap { display: flex; flex-wrap: wrap; gap: 6px; }

      .bg-preview {
        height: 76px;
        border-radius: 12px;
        border: 1px solid var(--hdp-border);
        background-size: cover;
        background-position: center;
        position: relative;
        overflow: hidden;
        display: flex;
        align-items: flex-end;
        padding: 8px 10px;
        font-size: 11px;
        color: #FFFFFF;
      }
      .bg-preview::before {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(180deg, rgba(10, 14, 24, 0.25), rgba(10, 14, 24, 0.72));
      }
      .bg-preview span { position: relative; z-index: 1; }

      .foot {
        padding: 12px 20px;
        border-top: 1px solid var(--hdp-border);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }

      .btn {
        appearance: none;
        border: 1px solid var(--hdp-border-strong);
        background: var(--hdp-surface-tile);
        color: var(--hdp-text);
        font: inherit;
        font-size: 12.5px;
        font-weight: 650;
        padding: 9px 15px;
        border-radius: 11px;
        cursor: pointer;
      }
      .btn-primary { background: var(--hdp-primary); border-color: var(--hdp-primary); color: #FFFFFF; }
      .btn-danger { color: var(--hdp-rose); border-color: rgba(251, 113, 133, 0.40); }
      .status { font-size: 11.5px; color: var(--hdp-emerald); font-weight: 600; }

      @media (max-width: 640px) {
        .mask { align-items: flex-end; }
        .sheet { width: 100%; height: 92vh; border-left: none; border-radius: 22px 22px 0 0; }
        .mood-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
    `],customElements.get("hdp-settings-sheet")||customElements.define("hdp-settings-sheet",$i);const ki="hdp_v6_theme_mode";class Ai extends st{constructor(){super(),this._view="home",this._drawer=null,this._drawerSearch="",this._drawerActiveOnly=!1,this._deviceSearch="",this._deviceDomain="all",this._deviceLimit=48,this._themeOverride="auto",this._studioOpen=!1,this._studioInitial=null,this._settingsOpen=!1,this._fullscreen=!1,this._configOverride=null,this._boundKeyDown=t=>{"Escape"===t.key&&(this._studioOpen?(this._studioOpen=!1,t.stopPropagation()):this._settingsOpen?(this._settingsOpen=!1,t.stopPropagation()):this._drawer?(this._drawer=null,t.stopPropagation()):this._fullscreen&&(this._exitFullscreen(),t.stopPropagation()))},this._boundFullscreenChange=()=>{!document.fullscreenElement&&this._fullscreen&&this._enteredNativeFullscreen&&(this._enteredNativeFullscreen=!1,this._fullscreen=!1)},this._enteredNativeFullscreen=!1;try{const t=localStorage.getItem(ki);"dark"!==t&&"light"!==t&&"auto"!==t||(this._themeOverride=t)}catch{}}_toggleFullscreen(){if(this._fullscreen)this._exitFullscreen();else{this._fullscreen=!0;try{const t=document.documentElement;if("function"==typeof t?.requestFullscreen&&!document.fullscreenElement){const e=t.requestFullscreen();e&&"function"==typeof e.then&&e.then(()=>{this._enteredNativeFullscreen=!0}).catch(()=>{this._enteredNativeFullscreen=!1})}}catch{this._enteredNativeFullscreen=!1}}}_exitFullscreen(){this._fullscreen=!1,this._enteredNativeFullscreen=!1;try{if(document.fullscreenElement&&"function"==typeof document.exitFullscreen){const t=document.exitFullscreen();t&&"function"==typeof t.catch&&t.catch(()=>{})}}catch{}}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._boundKeyDown),document.addEventListener("fullscreenchange",this._boundFullscreenChange)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._boundKeyDown),document.removeEventListener("fullscreenchange",this._boundFullscreenChange)}setConfig(t){this.config=t}getCardSize(){return 12}_getEffectiveConfig(){return function(t){const e=Mt(t);return e?{...t,hdp_config:e}:t}(this._configOverride||this.config||{type:"custom:hass-dashboard-pro"})}_openStudio(t=null){this._studioInitial=t||{tab:"prompt"},this._studioOpen=!0}_setThemeMode(t){this._themeOverride=t;try{localStorage.setItem(ki,t)}catch{}}_openDomain(t,e){this._drawer={kind:"domain",domain:t,label:e},this._drawerSearch="",this._drawerActiveOnly=!1}_openArea(t,e){const a=e.find(e=>e.area_id===t),r=a?.area_name||this.hass?.areas?.[t]?.name||t;this._drawer={kind:"area",areaId:t,label:r},this._drawerSearch="",this._drawerActiveOnly=!1}_closeDrawer(){this._drawer=null}_turnOffDrawerEntities(t){const e=this.hass;if(e?.callService)for(const a of t)a.active&&("light"!==a.domain&&"switch"!==a.domain&&"fan"!==a.domain&&"input_boolean"!==a.domain||e.callService(a.domain,"turn_off",{entity_id:a.entity_id}))}_getCustomCards(t){const e=t.hdp_config?.cards?.slots||{},a=[];for(const[t,r]of Object.entries(e)){if(!t.startsWith("home.custom."))continue;if(!r||"object"!=typeof r)continue;const e="string"==typeof r.yaml?r.yaml.trim():"";if(!e)continue;const i=ke(e),n=r.v6_span,s="full"===n||"half"===n?n:"auto";if(i.isHtmlProCard){if(!i.html)continue;const n="full"===s||"half"!==s&&Me(i.html);a.push({id:t,kind:"ai",title:"string"==typeof r.title?r.title:"",html:i.html,yaml:e,wide:n,spanMode:s})}else i.cardType&&a.push({id:t,kind:"ha",title:"string"==typeof r.title?r.title:"",html:"",yaml:e,wide:"full"===s,spanMode:s})}return a}_wrapWithCardBg(t,e,a,r){const i=e.hdp_config?.cards?.slots?.[t]?.background_image_url,n=_e(i);return n?U`
      <div class="slot-bg-wrap" data-theme="${a}">
        <div class="slot-bg-layer" style="background-image:url('${n}');"></div>
        <div class="slot-bg-content">${r}</div>
      </div>
    `:r}_renderHomeSection(t,e,a,r,i,n,s){const o="domain"===this._drawer?.kind?this._drawer.domain:"";switch(t){case"welcome":return U`<div class="span-12">${this._wrapWithCardBg("home.welcome",a,r,U`<hdp-welcome-card .hass=${this.hass} .config=${a} .themeMode=${r}></hdp-welcome-card>`)}</div>`;case"people":{const t=this.hass?function(t,e=[]){const a=[];for(const[r,i]of Object.entries(t.states)){if(!r.startsWith("person."))continue;if(e.includes(r))continue;if(!te(t,r))continue;const n=i.state,s=i.attributes.friendly_name||r.replace("person.","").replace(/_/g," "),o=i.attributes.entity_picture||null;a.push({entity_id:r,name:s,state:n,display:Qt(n),is_home:"home"===n,picture:o,last_changed:i.last_changed})}return a.sort((t,e)=>t.is_home!==e.is_home?t.is_home?-1:1:t.name.localeCompare(e.name)),a}(this.hass,a.hdp_config?.people?.hidden_persons||[]):[];return t.length?U`
          <div class="span-12 people-row">
            ${t.map(t=>{const e=_e(t.picture);return U`
                <div class="person-pill" data-home="${t.is_home?"true":"false"}">
                  <span class="person-avatar">${e?U`<img src="${e}" alt="${t.name}" />`:t.name.slice(0,1)}</span>
                  <span>${t.name}</span>
                  <span class="person-dot"></span>
                  <span style="font-size:11px;color:var(--hdp-text-muted);">${t.display}</span>
                </div>
              `})}
          </div>
        `:null}case"status_badges":return U`
          <div class="span-12">
            <hdp-status-pills
              .hass=${this.hass}
              .config=${a}
              .activeDomain=${o}
              @hdp-open-domain=${t=>this._openDomain(t.detail.domain,t.detail.label)}
            ></hdp-status-pills>
          </div>
        `;case"environment":return U`<div class="span-12">${this._wrapWithCardBg("home.environment",a,r,U`<hdp-env-card .hass=${this.hass} .config=${a}></hdp-env-card>`)}</div>`;case"power_usage":return U`
          <div class="${e}">
            ${this._wrapWithCardBg("home.power_usage",a,r,U`
              <hdp-power-card
                .hass=${this.hass}
                .config=${a}
                @hdp-open-area=${t=>this._openArea(t.detail.areaId,i)}
              ></hdp-power-card>
            `)}
          </div>
        `;case"summary":return U`
          <div class="${e}">
            ${this._wrapWithCardBg("home.summary",a,r,U`
              <hdp-summary-card
                .hass=${this.hass}
                .config=${a}
                @hdp-summary-click=${t=>{const e=t.detail?.target;"devices"===e||"active"===e?(this._view="devices",this._deviceDomain="all",this._deviceSearch=""):"automations"===e?(this._view="devices",this._deviceDomain="automation"):"updates"===e&&(this._view="devices",this._deviceDomain="update")}}
              ></hdp-summary-card>
            `)}
          </div>
        `;case"scene_3d":return i.length?U`
          <div class="span-12">
            ${this._wrapWithCardBg("home.scene_3d",a,r,U`
              <hdp-scene3d-card
                .hass=${this.hass}
                .config=${a}
                .themeMode=${r}
                @hdp-open-area=${t=>{const e=t.detail?.areaId;e&&this._openArea(e,i)}}
                @hdp-scene3d-save=${async t=>{const e=t.detail;if(!e||"object"!=typeof e)return;const a=await async function(t,e,a){const r=JSON.parse(JSON.stringify(e||{type:"custom:hass-dashboard-pro"}));r.hdp_config||(r.hdp_config={}),r.hdp_config.home||(r.hdp_config.home={section_order:[],hidden_sections:[],hidden_info_cards:[]}),r.hdp_config.home.scene_3d=JSON.parse(JSON.stringify(a)),Sr(r);const i=t,n=Ar();let s=!1;if(i?.callWS&&n)try{const t=await i.callWS({type:"lovelace/config",url_path:n});if(t?.strategy){const e=JSON.parse(JSON.stringify(t.strategy));e.hdp_config||(e.hdp_config={}),e.hdp_config.home||(e.hdp_config.home={section_order:[],hidden_sections:[],hidden_info_cards:[]}),e.hdp_config.home.scene_3d=JSON.parse(JSON.stringify(a)),await i.callWS({type:"lovelace/config/save",url_path:n,config:{...t,strategy:e}}),s=!0}}catch{s=!1}return{persistedToLovelace:s,nextConfig:r}}(this.hass,this._getEffectiveConfig(),e);this._configOverride=a.nextConfig}}
              ></hdp-scene3d-card>
            `)}
          </div>
        `:null;case"favorites":return n.length?U`
          <div class="span-12 section-block">
            <div class="section-heading">
              <h2>常用设备</h2>
              <span class="hint tabular">${n.length} 项</span>
            </div>
            <div class="tile-grid">
              ${n.map(t=>U`
                <hdp-entity-tile .hass=${this.hass} .entityId=${t.entity_id}></hdp-entity-tile>
              `)}
            </div>
          </div>
        `:null;case"custom_ai":return U`
          <div class="span-12 section-heading">
            <h2>自定义与 AI 卡片</h2>
            <button type="button" class="new-ai-btn" @click=${()=>this._openStudio({tab:"prompt"})}>✦ 新建卡片</button>
          </div>
          ${s.length>0?s.map(t=>U`
                <div class="${t.wide?"span-12":"span-6"} ai-wrap">
                  <button
                    type="button"
                    class="ai-edit-btn"
                    @click=${()=>this._openStudio({slotId:t.id,title:t.title,code:"ai"===t.kind?t.html:t.yaml,spanMode:t.spanMode,tab:"edit"})}
                  >编辑</button>
                  ${"ai"===t.kind?U`<hdp-ai-card .hass=${this.hass} .htmlContent=${t.html} .cardTitle=${t.title}></hdp-ai-card>`:U`<hdp-ha-card-slot .hass=${this.hass} .yaml=${t.yaml} .cardTitle=${t.title}></hdp-ha-card-slot>`}
                </div>
              `):U`
                <div class="span-12 card" style="padding:20px 22px;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;">
                  <span style="font-size:13px;color:var(--hdp-text-secondary);">支持粘贴 AI 生成的 HTML 卡片，或任意第三方 Lovelace 卡片 YAML（如 mini-graph-card / Bubble-Card）。</span>
                  <button type="button" class="new-ai-btn" @click=${()=>this._openStudio({tab:"prompt"})}>打开 AI 卡片工坊</button>
                </div>
              `}
        `;default:return null}}_renderHome(t,e,a,r){const i=this.hass?function(t,e){const a=Mt(e)?.home?.favorite_entities,r=Array.isArray(a)?a:e.favorite_entities||[],i=[],n=new Set(Wt(t,Nt(e)).map(t=>t.entity_id));for(const e of r){const a=t.states[e];if(!a)continue;if(!n.has(e))continue;const r=e.split(".")[0],s=a.attributes.friendly_name||e.replace(`${r}.`,"").replace(/_/g," "),o=a.attributes.unit_of_measurement||null,d=a.attributes.device_class,l=yt(a.state,r);let c;if("sensor"!==r&&"number"!==r||!ht(e,d,o))c=o?`${a.state} ${o}`:l?"开启":"off"===a.state?"关闭":a.state;else{const t=ft(a.state,o);c=isNaN(t)?o?`${a.state} ${o}`:a.state:gt(t)}i.push({entity_id:e,name:s,domain:r,state:a.state,display:c,is_active:l,unit:o})}return i}(this.hass,t):[],n=this._getCustomCards(t),s=new Set(t.hdp_config?.home?.hidden_sections||[]),o=Br(t.hdp_config?.home?.section_order).filter(t=>!s.has(t)&&(("favorites"!==t||0!==i.length)&&("scene_3d"!==t||0!==r.length))),d=[];for(let a=0;a<o.length;a++){const s=o[a],l=o[a+1],c="power_usage"===s&&"summary"===l||"summary"===s&&"power_usage"===l||"power_usage"===s&&"summary"===o[a-1]||"summary"===s&&"power_usage"===o[a-1];d.push(this._renderHomeSection(s,c?"span-6":"span-12",t,e,r,i,n))}return U`<div class="bento">${d}</div>`}_renderDevices(t){const e=new Map;for(const a of t)e.set(a.domain,(e.get(a.domain)||0)+1);const a=Array.from(e.entries()).sort((t,e)=>e[1]-t[1]).slice(0,12),r=this._deviceSearch.trim().toLowerCase(),i=t.filter(t=>("all"===this._deviceDomain||t.domain===this._deviceDomain)&&(!r||(t.name.toLowerCase().includes(r)||t.entity_id.toLowerCase().includes(r)||le(t.domain,t.domain).toLowerCase().includes(r)||(t.area_name||"").toLowerCase().includes(r)))),n=i.slice(0,this._deviceLimit);return U`
      <div class="card toolbar">
        <input
          type="search"
          class="search-input"
          placeholder="搜索设备名称、类型、实体 ID 或区域…"
          .value=${this._deviceSearch}
          @input=${t=>{this._deviceSearch=t.target.value,this._deviceLimit=48}}
        />
        <span class="section-heading" style="padding:0;">
          <span class="hint tabular">${i.length} 个匹配实体</span>
        </span>
      </div>

      <div class="chip-row">
        <button
          type="button"
          class="chip tabular"
          data-active="${"all"===this._deviceDomain?"true":"false"}"
          @click=${()=>{this._deviceDomain="all",this._deviceLimit=48}}
        >全部 (${t.length})</button>
        ${a.map(([t,e])=>U`
          <button
            type="button"
            class="chip tabular"
            data-active="${this._deviceDomain===t?"true":"false"}"
            title="${t}"
            @click=${()=>{this._deviceDomain=t,this._deviceLimit=48}}
          >${le(t,t)} (${e})</button>
        `)}
      </div>

      <div class="tile-grid">
        ${n.map(t=>U`
          <hdp-entity-tile
            .hass=${this.hass}
            .entityId=${t.entity_id}
            .areaName=${t.area_name||""}
          ></hdp-entity-tile>
        `)}
      </div>

      ${i.length>n.length?U`
            <button
              type="button"
              class="load-more tabular"
              @click=${()=>{this._deviceLimit+=48}}
            >加载更多 (${i.length-n.length})</button>
          `:null}
    `}_renderDrawer(t){if(!this._drawer)return null;const e=this._drawer,a=this._drawerSearch.trim().toLowerCase(),r=t.filter(t=>{if("area"===e.kind)return t.area_id===e.areaId;if(e.domain.startsWith("binary_sensor.")){const a=e.domain.split(".")[1],r=this.hass?.states?.[t.entity_id]?.attributes?.device_class;return"binary_sensor"===t.domain&&r===a}return t.domain===e.domain}),i=r.filter(t=>!(this._drawerActiveOnly&&!t.active)&&(!a||(t.name.toLowerCase().includes(a)||t.entity_id.toLowerCase().includes(a)||(t.area_name||"").toLowerCase().includes(a))));i.sort((t,e)=>Number(e.active)-Number(t.active)||t.name.localeCompare(e.name));const n=r.filter(t=>t.active&&["light","switch","fan","input_boolean"].includes(t.domain));return U`
      <div class="drawer-mask" @click=${t=>{t.target===t.currentTarget&&this._closeDrawer()}}>
        <section class="drawer" role="dialog" aria-modal="true" aria-label="${e.label}">
          <div class="drawer-head">
            <div>
              <h2 class="drawer-title">${e.label}</h2>
              <div class="drawer-sub tabular">
                ${r.filter(t=>t.active).length} 运行中 / 共 ${r.length} 项
              </div>
            </div>
            <div class="drawer-actions">
              ${n.length>0?U`
                    <button
                      type="button"
                      class="chip"
                      @click=${()=>this._turnOffDrawerEntities(n)}
                    >全关 (${n.length})</button>
                  `:null}
              <button type="button" class="icon-close" aria-label="关闭" @click=${this._closeDrawer}>×</button>
            </div>
          </div>

          <div class="drawer-controls">
            <input
              type="search"
              class="search-input"
              style="padding:7px 12px;"
              placeholder="快速筛选…"
              .value=${this._drawerSearch}
              @input=${t=>{this._drawerSearch=t.target.value}}
            />
            <button
              type="button"
              class="chip"
              data-active="${this._drawerActiveOnly?"true":"false"}"
              @click=${()=>{this._drawerActiveOnly=!this._drawerActiveOnly}}
            >仅看开启</button>
          </div>

          <div class="drawer-scroll">
            ${i.slice(0,120).map(t=>U`
              <hdp-entity-tile
                .hass=${this.hass}
                .entityId=${t.entity_id}
                .areaName=${"domain"===e.kind?t.area_name||"":le(t.domain,t.domain)}
              ></hdp-entity-tile>
            `)}
          </div>
        </section>
      </div>
    `}render(){if(!this.hass)return U`<div class="app"></div>`;const t=this._getEffectiveConfig(),e=function(t,e,a){if("dark"===a||"light"===a)return a;const r=t?.hdp_config?.visual?.theme||t?.visual?.theme;return"dark"===r?"dark":"light"===r||"warm"===r||"forest"===r?"light":e?"dark":"light"}(t,Boolean(this.hass.themes?.darkMode),this._themeOverride),a=function(t,e){const a=e?.hdp_config?.visual||e?.visual||{},r=a.colors?.primary||("forest"===a.theme?"#10B981":"warm"===a.theme?"#D97736":"#6366F1"),i=Math.max(10,Math.min(28,Number(a.border_radius)||20)),n=he(r,t),s=ve(e),o="compact"===s?10:"spacious"===s?20:14,d=Number.isFinite(Number(a.wallpaper_blur))?Math.max(0,Math.min(40,Number(a.wallpaper_blur))):28,l=Number.isFinite(Number(a.wallpaper_scrim))?Math.max(.25,Math.min(.92,Number(a.wallpaper_scrim))):"dark"===t?.72:.74,c=a.colors?.primary||("forest"===a.theme?"dark"===t?"#34D399":"#059669":n.primary||("dark"===t?"#6F8EFF":"#3B5BFF")),p=n.accent||("dark"===t?"#38BDF8":"#0EA5E9"),h=be(e),u={glass:"rgba(20, 25, 37, 0.72)",classic:"rgba(22, 26, 36, 0.92)",aurora:`linear-gradient(145deg, color-mix(in srgb, ${c} 14%, rgba(20, 25, 37, 0.80)), rgba(18, 22, 34, 0.76))`,gradient:"linear-gradient(160deg, rgba(32, 39, 58, 0.88), rgba(16, 20, 30, 0.88))",soft:"rgba(24, 29, 41, 0.86)",neon:"rgba(11, 15, 25, 0.86)","soft-data":"rgba(18, 23, 33, 0.94)"},m={glass:"rgba(255, 255, 255, 0.78)",classic:"rgba(255, 255, 255, 0.96)",aurora:`linear-gradient(145deg, color-mix(in srgb, ${c} 9%, rgba(255, 255, 255, 0.88)), rgba(255, 255, 255, 0.82))`,gradient:"linear-gradient(160deg, rgba(255, 255, 255, 0.96), rgba(241, 245, 252, 0.90))",soft:"rgba(247, 249, 253, 0.95)",neon:"rgba(255, 255, 255, 0.92)","soft-data":"rgba(255, 255, 255, 0.98)"},f="neon"===h?`color-mix(in srgb, ${c} 55%, rgba(255, 255, 255, 0.12))`:"rgba(255, 255, 255, 0.09)",g="neon"===h?`color-mix(in srgb, ${c} 48%, rgba(15, 23, 42, 0.08))`:"rgba(15, 23, 42, 0.075)",b="neon"===h?`0 0 24px color-mix(in srgb, ${c} 22%, transparent), 0 12px 32px rgba(0, 0, 0, 0.36)`:"soft"===h?"0 10px 26px rgba(0, 0, 0, 0.30), inset 0 1px 0 rgba(255, 255, 255, 0.08)":"0 12px 32px rgba(0, 0, 0, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.06)",v="neon"===h?`0 0 20px color-mix(in srgb, ${c} 16%, transparent), 0 10px 28px rgba(15, 23, 42, 0.08)`:"0 10px 28px rgba(15, 23, 42, 0.07), inset 0 1px 0 rgba(255, 255, 255, 0.8)";return"dark"===t?["--hdp-mode: dark",`--hdp-primary: ${c}`,`--hdp-accent: ${p}`,`--hdp-radius: ${i}px`,`--hdp-gap: ${o}px`,`--hdp-bg-blur: ${d}px`,"--hdp-bg: #090C12",`--hdp-scrim: rgba(9, 12, 18, ${l.toFixed(2)})`,"--hdp-surface-sidebar: rgba(13, 17, 26, 0.82)",`--hdp-surface-card: ${u[h]}`,"--hdp-surface-card-strong: rgba(24, 30, 44, 0.90)","--hdp-surface-tile: rgba(255, 255, 255, 0.055)","--hdp-surface-tile-hover: rgba(255, 255, 255, 0.095)",`--hdp-border: ${f}`,"--hdp-border-strong: rgba(255, 255, 255, 0.16)","--hdp-border-specular: rgba(255, 255, 255, 0.14)","--hdp-text: #F8FAFC","--hdp-text-secondary: rgba(226, 232, 240, 0.78)","--hdp-text-muted: rgba(148, 163, 184, 0.78)",`--hdp-shadow-card: ${b}`,"--hdp-shadow-hover: 0 18px 42px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.11)","--hdp-track: rgba(255, 255, 255, 0.09)","--hdp-amber: #FBBF24","--hdp-emerald: #34D399","--hdp-sky: #38BDF8","--hdp-rose: #FB7185","--hdp-violet: #A78BFA"].join(";"):["--hdp-mode: light",`--hdp-primary: ${c}`,`--hdp-accent: ${p}`,`--hdp-radius: ${i}px`,`--hdp-gap: ${o}px`,`--hdp-bg-blur: ${d}px`,"--hdp-bg: #EEF2F7",`--hdp-scrim: rgba(240, 244, 250, ${l.toFixed(2)})`,"--hdp-surface-sidebar: rgba(255, 255, 255, 0.80)",`--hdp-surface-card: ${m[h]}`,"--hdp-surface-card-strong: rgba(255, 255, 255, 0.95)","--hdp-surface-tile: rgba(15, 23, 42, 0.04)","--hdp-surface-tile-hover: rgba(15, 23, 42, 0.075)",`--hdp-border: ${g}`,"--hdp-border-strong: rgba(15, 23, 42, 0.14)","--hdp-border-specular: rgba(255, 255, 255, 0.85)","--hdp-text: #0F172A","--hdp-text-secondary: rgba(15, 23, 42, 0.70)","--hdp-text-muted: rgba(71, 85, 105, 0.78)",`--hdp-shadow-card: ${v}`,"--hdp-shadow-hover: 0 16px 38px rgba(15, 23, 42, 0.11), inset 0 1px 0 rgba(255, 255, 255, 0.95)","--hdp-track: rgba(15, 23, 42, 0.08)","--hdp-amber: #D97706","--hdp-emerald: #059669","--hdp-sky: #0284C7","--hdp-rose: #E11D48","--hdp-violet: #7C3AED"].join(";")}(e,t),r=!1!==t.hdp_config?.visual?.show_wallpaper?_e(t.hdp_config?.dashboard?.background_image_url):null,i=Wt(this.hass,Nt(t)),n=function(t){const e=new Map;for(const a of t)e.has(a.area_id)||e.set(a.area_id,[]),e.get(a.area_id).push(a);return e}(i),s=Xt(this.hass,n,Bt(t),Pt(t)),o=be(t);return U`
      <div
        class="app ${this._fullscreen?"is-fullscreen":""}"
        style="${a}"
        data-theme="${e}"
        data-card-style="${o}"
        data-fullscreen="${this._fullscreen?"true":"false"}"
        @hdp-toggle-fullscreen=${()=>this._toggleFullscreen()}
      >
        ${r?U`<div class="backdrop-img" style="background-image:url('${r}');"></div>`:null}
        <div class="backdrop-scrim"></div>

        <div class="shell">
          <hdp-sidebar
            ?fullscreen=${this._fullscreen}
            .config=${t}
            .areas=${s}
            .activeView=${this._view}
            .activeAreaId=${"area"===this._drawer?.kind?this._drawer.areaId:""}
            .themeMode=${this._themeOverride}
            @hdp-nav=${t=>{this._view="devices"===t.detail.view?"devices":"home",this._drawer=null}}
            @hdp-open-area=${t=>this._openArea(t.detail.areaId,s)}
            @hdp-theme-mode=${t=>this._setThemeMode(t.detail.mode)}
            @hdp-open-studio=${()=>this._openStudio({tab:"prompt"})}
            @hdp-open-settings=${()=>{this._settingsOpen=!0}}
          ></hdp-sidebar>

          <main class="main">
            <div class="main-inner">
              ${"home"===this._view?this._renderHome(t,e,i,s):this._renderDevices(i)}
            </div>
          </main>
        </div>

        ${this._fullscreen?U`<button type="button" class="fs-exit-pill" @click=${()=>this._exitFullscreen()}>退出全屏 · Esc</button>`:null}

        ${this._renderDrawer(i)}

        <hdp-ai-studio
          .hass=${this.hass}
          .config=${t}
          .open=${this._studioOpen}
          .initialCard=${this._studioInitial}
          @hdp-studio-close=${()=>{this._studioOpen=!1}}
          @hdp-config-changed=${t=>{t.detail?.nextConfig&&(this._configOverride=t.detail.nextConfig)}}
        ></hdp-ai-studio>

        <hdp-settings-sheet
          .hass=${this.hass}
          .config=${t}
          .open=${this._settingsOpen}
          .themeMode=${this._themeOverride}
          @hdp-settings-close=${()=>{this._settingsOpen=!1}}
          @hdp-theme-mode=${t=>this._setThemeMode(t.detail.mode)}
          @hdp-config-changed=${t=>{t.detail?.nextConfig&&(this._configOverride=t.detail.nextConfig)}}
        ></hdp-settings-sheet>
      </div>
    `}}Ai.properties={hass:{attribute:!1},config:{attribute:!1},_view:{state:!0},_drawer:{state:!0},_drawerSearch:{state:!0},_drawerActiveOnly:{state:!0},_deviceSearch:{state:!0},_deviceDomain:{state:!0},_deviceLimit:{state:!0},_themeOverride:{state:!0},_studioOpen:{state:!0},_studioInitial:{state:!0},_settingsOpen:{state:!0},_fullscreen:{state:!0},_configOverride:{state:!0}},Ai.styles=[ye,n`
      :host {
        display: block;
        width: 100%;
        min-height: 100vh;
      }

      .app {
        position: relative;
        min-height: calc(100vh - 56px);
        width: 100%;
        background: var(--hdp-bg);
        color: var(--hdp-text);
        overflow-x: clip;
      }

      .app.is-fullscreen {
        position: fixed;
        inset: 0;
        z-index: 9999;
        width: 100vw;
        height: 100vh;
        min-height: 100vh;
        overflow-y: auto;
        overflow-x: hidden;
      }

      .fs-exit-pill {
        position: fixed;
        right: 18px;
        bottom: 18px;
        z-index: 10000;
        appearance: none;
        border: 1px solid var(--hdp-border-strong);
        background: var(--hdp-surface-card-strong);
        color: var(--hdp-text);
        font: inherit;
        font-size: 12px;
        font-weight: 600;
        padding: 7px 14px;
        border-radius: 999px;
        cursor: pointer;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.32);
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        opacity: 0.72;
        transition: opacity 0.16s ease, transform 0.16s ease;
      }
      .fs-exit-pill:hover {
        opacity: 1;
        transform: translateY(-1px);
      }

      .backdrop-img {
        position: fixed;
        inset: 0;
        background-size: cover;
        background-position: center;
        z-index: 0;
        pointer-events: none;
      }

      .backdrop-scrim {
        position: fixed;
        inset: 0;
        z-index: 1;
        pointer-events: none;
        background:
          radial-gradient(900px 600px at 14% 8%, color-mix(in srgb, var(--hdp-primary) 18%, transparent), transparent 62%),
          radial-gradient(800px 560px at 88% 14%, color-mix(in srgb, var(--hdp-violet) 16%, transparent), transparent 60%),
          var(--hdp-scrim);
        backdrop-filter: blur(var(--hdp-bg-blur, 28px)) saturate(140%);
        -webkit-backdrop-filter: blur(var(--hdp-bg-blur, 28px)) saturate(140%);
      }

      .shell {
        position: relative;
        z-index: 2;
        width: 100%;
        max-width: none;
        margin: 0;
        padding: 0;
        min-height: calc(100vh - 56px);
        display: flex;
        align-items: stretch;
        gap: 0;
      }

      .app.is-fullscreen .shell {
        min-height: 100vh;
      }

      .main {
        flex: 1 1 auto;
        min-width: 0;
        padding: 20px 24px 48px;
        display: flex;
        flex-direction: column;
        gap: var(--hdp-gap, 16px);
      }

      .main-inner {
        width: 100%;
        max-width: 1640px;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
        gap: var(--hdp-gap, 16px);
      }

      .bento {
        display: grid;
        grid-template-columns: repeat(12, minmax(0, 1fr));
        gap: var(--hdp-gap, 14px);
        align-items: stretch;
      }

      .slot-bg-wrap {
        position: relative;
        border-radius: calc(var(--hdp-radius, 20px) + 2px);
        overflow: hidden;
        height: 100%;
      }
      .slot-bg-layer {
        position: absolute;
        inset: 0;
        background-size: cover;
        background-position: center;
        pointer-events: none;
        z-index: 0;
      }
      .slot-bg-layer::after {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(155deg, rgba(10, 14, 24, 0.56), rgba(10, 14, 24, 0.78));
      }
      .slot-bg-wrap[data-theme="light"] .slot-bg-layer::after {
        background: linear-gradient(155deg, rgba(255, 255, 255, 0.74), rgba(244, 247, 252, 0.88));
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
      }
      .slot-bg-content {
        position: relative;
        z-index: 1;
        height: 100%;
        --hdp-surface-card: rgba(15, 20, 32, 0.42);
        --hdp-surface-tile: rgba(255, 255, 255, 0.10);
        --hdp-surface-tile-hover: rgba(255, 255, 255, 0.16);
        --hdp-border: rgba(255, 255, 255, 0.16);
        --hdp-border-strong: rgba(255, 255, 255, 0.28);
        --hdp-text: #F8FAFC;
        --hdp-text-secondary: rgba(241, 245, 249, 0.86);
        --hdp-text-muted: rgba(226, 232, 240, 0.78);
        --hdp-track: rgba(255, 255, 255, 0.16);
        color: #F8FAFC;
      }
      .slot-bg-wrap[data-theme="light"] .slot-bg-content {
        --hdp-surface-card: rgba(255, 255, 255, 0.52);
        --hdp-surface-tile: rgba(255, 255, 255, 0.62);
        --hdp-surface-tile-hover: rgba(255, 255, 255, 0.84);
        --hdp-border: rgba(15, 23, 42, 0.08);
        --hdp-border-strong: rgba(15, 23, 42, 0.14);
        --hdp-text: #0F172A;
        --hdp-text-secondary: rgba(15, 23, 42, 0.72);
        --hdp-text-muted: rgba(71, 85, 105, 0.80);
        --hdp-track: rgba(15, 23, 42, 0.09);
        color: #0F172A;
      }

      .people-row {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
      }
      .person-pill {
        display: inline-flex;
        align-items: center;
        gap: 9px;
        padding: 7px 13px 7px 8px;
        border-radius: 999px;
        background: var(--hdp-surface-card);
        border: 1px solid var(--hdp-border);
        box-shadow: var(--hdp-shadow-card);
        font-size: 12.5px;
        font-weight: 600;
        color: var(--hdp-text);
      }
      .person-avatar {
        width: 26px;
        height: 26px;
        border-radius: 999px;
        background: color-mix(in srgb, var(--hdp-primary) 30%, transparent);
        color: #FFFFFF;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 11px;
        overflow: hidden;
      }
      .person-avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .person-dot {
        width: 7px;
        height: 7px;
        border-radius: 999px;
        background: var(--hdp-text-muted);
      }
      .person-pill[data-home="true"] .person-dot {
        background: var(--hdp-emerald);
        box-shadow: 0 0 8px var(--hdp-emerald);
      }

      .span-12 { grid-column: span 12; min-width: 0; }
      .span-6 { grid-column: span 6; min-width: 0; }

      .section-block {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .section-heading {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 0 2px;
      }

      .section-heading h2 {
        margin: 0;
        font-size: 13.5px;
        font-weight: 650;
        color: var(--hdp-text-secondary);
        letter-spacing: 0.01em;
      }

      .section-heading .hint {
        font-size: 11.5px;
        color: var(--hdp-text-muted);
      }

      .tile-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr));
        gap: 12px;
      }

      /* ── Devices View ── */
      .toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px;
        padding: 14px 16px;
      }

      .search-input {
        flex: 1 1 220px;
        min-width: 180px;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
        color: var(--hdp-text);
        border-radius: 12px;
        padding: 9px 13px;
        font: inherit;
        font-size: 13px;
        outline: none;
        transition: border-color 0.16s ease;
      }
      .search-input:focus {
        border-color: var(--hdp-primary);
      }

      .chip-row {
        display: flex;
        flex-wrap: wrap;
        gap: 7px;
      }

      .chip {
        appearance: none;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
        color: var(--hdp-text-secondary);
        font: inherit;
        font-size: 12px;
        font-weight: 600;
        border-radius: 999px;
        padding: 6px 12px;
        cursor: pointer;
        transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease;
      }
      .chip[data-active="true"] {
        background: var(--hdp-primary);
        border-color: var(--hdp-primary);
        color: #FFFFFF;
      }

      .load-more {
        appearance: none;
        align-self: center;
        margin-top: 6px;
        padding: 10px 22px;
        border-radius: 999px;
        border: 1px solid var(--hdp-border-strong);
        background: var(--hdp-surface-card);
        color: var(--hdp-text);
        font: inherit;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
      }

      /* ── Slide-over Quick Control Drawer ── */
      .drawer-mask {
        position: fixed;
        inset: 0;
        z-index: 50;
        background: rgba(5, 8, 16, 0.45);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        display: flex;
        justify-content: flex-end;
      }

      .drawer {
        width: min(520px, 100%);
        height: 100%;
        background: var(--hdp-surface-card-strong);
        border-left: 1px solid var(--hdp-border-strong);
        box-shadow: -20px 0 60px rgba(0, 0, 0, 0.36);
        backdrop-filter: blur(26px) saturate(160%);
        -webkit-backdrop-filter: blur(26px) saturate(160%);
        padding: 20px;
        display: flex;
        flex-direction: column;
        gap: 14px;
        animation: slideIn 0.24s var(--hdp-ease);
      }

      @keyframes slideIn {
        from { transform: translateX(32px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }

      .drawer-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }

      .drawer-title {
        margin: 0;
        font-size: 18px;
        font-weight: 700;
        color: var(--hdp-text);
      }

      .drawer-sub {
        font-size: 12px;
        color: var(--hdp-text-muted);
      }

      .drawer-actions {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .icon-close {
        appearance: none;
        width: 34px;
        height: 34px;
        border-radius: 999px;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
        color: var(--hdp-text);
        font-size: 18px;
        line-height: 1;
        cursor: pointer;
      }

      .drawer-controls {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }

      .drawer-scroll {
        flex: 1 1 auto;
        min-height: 0;
        overflow-y: auto;
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 215px), 1fr));
        gap: 10px;
        align-content: start;
        padding-right: 4px;
      }

      .ai-wrap {
        position: relative;
      }

      .ai-edit-btn {
        position: absolute;
        top: 12px;
        right: 12px;
        z-index: 4;
        appearance: none;
        border: 1px solid var(--hdp-border-strong);
        background: var(--hdp-surface-card-strong);
        color: var(--hdp-text);
        font: inherit;
        font-size: 11.5px;
        font-weight: 650;
        padding: 5px 11px;
        border-radius: 999px;
        cursor: pointer;
        opacity: 0.78;
        backdrop-filter: blur(12px);
        transition: opacity 0.16s ease, transform 0.16s var(--hdp-ease), border-color 0.16s ease;
      }

      .ai-wrap:hover .ai-edit-btn,
      .ai-edit-btn:focus-visible {
        opacity: 1;
        border-color: var(--hdp-primary);
        transform: translateY(-1px);
      }

      .new-ai-btn {
        appearance: none;
        border: 1px solid color-mix(in srgb, var(--hdp-primary) 42%, transparent);
        background: color-mix(in srgb, var(--hdp-primary) 16%, transparent);
        color: var(--hdp-text);
        font: inherit;
        font-size: 12px;
        font-weight: 650;
        padding: 6px 12px;
        border-radius: 999px;
        cursor: pointer;
      }
      .new-ai-btn:hover {
        background: var(--hdp-primary);
        color: #FFFFFF;
      }

      @media (max-width: 1120px) {
        .span-6 { grid-column: span 12; }
      }

      @media (max-width: 980px) {
        .shell {
          flex-direction: column;
          padding: 0;
        }
        .main {
          padding: 12px 12px 92px;
        }
        .drawer-mask {
          align-items: flex-end;
        }
        .drawer {
          width: 100%;
          height: min(82vh, 680px);
          border-left: none;
          border-top: 1px solid var(--hdp-border-strong);
          border-radius: 24px 24px 0 0;
        }
      }
    `],customElements.get("hdp-v6-app")||customElements.define("hdp-v6-app",Ai);const Mi="hass-dashboard-pro-v6",Si=`ll-strategy-dashboard-${Mi}`;customElements.get(Si)||customElements.define(Si,class extends HTMLElement{static async generate(t){return{views:[{title:t?.hdp_config?.dashboard?.name||t?.title||"首页",path:"home",icon:t?.hdp_config?.dashboard?.icon||"mdi:home",panel:!0,badges:[],cards:[{...t,type:"custom:hdp-v6-app"}]}]}}});const Fi=window;Fi.customStrategies=Fi.customStrategies||[],Fi.customStrategies.some(t=>t?.type===`custom:${Mi}`)||Fi.customStrategies.push({type:`custom:${Mi}`,strategyType:"dashboard",name:"Hass Dashboard Pro v6 (Preview)",description:"Dual-engine Lit shell + enhanced AI HTML device cards",documentationURL:"https://github.com/SecSunshine/hass-dashboard-pro"}),Fi.customCards=Fi.customCards||[];const Ci=[{type:"hdp-ai-card",name:"HDP AI HTML Card",description:"Isolated AI-generated HTML device card with live entity/bar bindings"},{type:"hdp-scene3d-card",name:"HDP 3D Smart Home",description:"Interactive WebGL2 3D floorplan with real-time solar lighting"},{type:"hdp-welcome-card",name:"HDP Welcome Hero",description:"Sun-phase welcome banner with clock, weather, power & lights-off pill"},{type:"hdp-env-card",name:"HDP Environment KPIs",description:"Indoor temperature, humidity, alarm and active automations"},{type:"hdp-power-card",name:"HDP House Power",description:"Live per-room wattage leaderboard and total consumption"},{type:"hdp-summary-card",name:"HDP System Overview",description:"Balanced 3x2 grid of entities, devices, areas, active, updates & automations"},{type:"hdp-entity-tile",name:"HDP Quick Entity Tile",description:"Tactile tile with inline light/cover/fan/volume sliders and climate steppers"}];for(const t of Ci)Fi.customCards.some(e=>e?.type===t.type)||Fi.customCards.push(t);console.info("%cHass Dashboard Pro %cv6.0.0-alpha.1 %cDual-Engine loaded","color: #5B7CFA; font-weight: bold;","color: #94A3B8;","color: #34D399;");
