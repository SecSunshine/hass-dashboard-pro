function t(t,e){return!e?.hdp_config?.permissions?.restrict_non_admin||!0===t?.user?.is_admin}function e(e,a){return t(e,a)&&(!a?.hdp_config?.permissions?.restrict_settings||!0===e?.user?.is_admin)}const a={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function i(t){return String(t??"").replace(/[&<>"']/g,t=>a[t])}function s(t){return i(t)}function n(t){return String(t??"").replace(/&(?!(?:amp|lt|gt|quot|#39);)|[<>"']/g,t=>a[t])}function r(t){if("string"!=typeof t)return"";const e=String(t??"").trim();if(!e)return"";if(/[\r\n)"'\\]/.test(e))return"";try{const t="undefined"==typeof window?"http://localhost":window.location.origin,a=new URL(e,t);return["http:","https:","data:"].includes(a.protocol)&&("data:"!==a.protocol||/^data:image\//i.test(e))?/^(https?:|data:image\/)/i.test(e)||e.startsWith("/")?e:/^(?:\.{1,2}\/|\/)/.test(e)||!/^[a-z0-9][a-z0-9._/ -]*$/i.test(e)||e.includes("//")||e.split("/").some(t=>"."===t||".."===t)?"":`/local/${e}`:""}catch{return""}}function o(t){return n(function(t){if("string"!=typeof t)return"";const e=t.trim();if(!e||/[\u0000-\u001f\u007f\\]/.test(e))return"";try{const t="undefined"==typeof window?"http://localhost":window.location.origin,a=new URL(e,t);return"http:"===a.protocol||"https:"===a.protocol?e:""}catch{return""}}(t))}function l(t){const e=t.split("\n"),a=function(t){const e={name:"Unnamed Blueprint",description:"",version:"1.0.0",type:"page",inputs:{}};let a=!1,i=!1,s=-1,n=-1,r="",o={};for(const l of t){const t=l.trimEnd();if(!t.trim()||t.trim().startsWith("#"))continue;if(t.match(/^meta:/)){a=!0,i=!1;continue}if(t.match(/^card:/)){a=!1,i=!1;break}const d=y(t);if("inputs:"!==t.trim()){if(a||i){if(i)if(d<=s)r&&o.name&&(e.inputs[r]=o),r="",o={},i=!1,n=-1;else{if(-1===n&&t.trim().endsWith(":")&&(n=d),d===n&&t.trim().endsWith(":")){r&&o.name&&(e.inputs[r]=o),r=t.trim().replace(/:$/,""),o={name:r,type:"text-field"};continue}if(-1!==n&&d>n&&r){const[e,a]=_(t.trim());switch(e){case"name":o.name=a;break;case"description":o.description=a;break;case"type":o.type=a;break;case"default":o.default=w(a);break;case"domain":o.domain=a}continue}}if(!i&&a){const[a,i]=_(t.trim());switch(a){case"name":e.name=i;break;case"description":e.description=i;break;case"version":e.version=i;break;case"type":e.type=i;break;case"custom_cards":e.custom_cards=$(i)}}}}else i=!0,s=d,n=-1}r&&o.name&&(e.inputs[r]=o);return e}(e),i=function(t){let e=!1;const a=[];for(const i of t){const t=i.trimEnd();t.match(/^card:/)?e=!0:e&&a.push(t)}return function(t){const e={},a=[{container:e,indent:-1,isArray:!1}];for(let e=0;e<t.length;e++){const i=t[e];if(!i.trim()||i.trim().startsWith("#"))continue;const s=y(i),n=i.trim(),r="-"===n||n.startsWith("- ");for(;a.length>1;){const t=a[a.length-1];if(r&&t.isArray&&t.indent===s)break;if(!(t.indent>=s))break;a.pop()}const o=a[a.length-1];if(r&&o.isArray&&Array.isArray(o.container)){const i="-"===n?"":n.slice(2).trim();if(!i){const t={};o.container.push(t),a.push({container:t,indent:s,isArray:!1});continue}const r=i.startsWith("<")||i.startsWith('"')||i.startsWith("'")?-1:i.indexOf(":"),l=r>0?i.slice(0,r).trim():"";if(l&&/^[a-zA-Z0-9_-]+$/.test(l)){const n=i.slice(r+1).trim(),d={};if(o.container.push(d),a.push({container:d,indent:s+1,isArray:!1}),""===n){const i=c(t,e+1);if(i&&("-"===i.trimmed||i.trimmed.startsWith("- "))&&i.indent>=s+2){const t=[];d[l]=t,a.push({container:t,indent:s+2,isArray:!0})}else{const t={};d[l]=t,a.push({container:t,indent:s+2,isArray:!1})}}else d[l]=x(n)}else o.container.push(x(i));continue}if(o.isArray)continue;const l=o.container,d=n.match(/^([^:]+):\s*([|>])[-+]?\s*$/);if(d){const a=d[1].trim(),i=">"===d[2],s=[];let n=-1;for(;e+1<t.length;){const a=t[e+1];if(!a.trim()){s.push(""),e++;continue}const i=y(a);if(-1===n&&(n=i),i<n)break;s.push(a.substring(n)),e++}l[a]=i?s.join(" ").replace(/\s+/g," ").trim():s.join("\n");continue}const p=n.indexOf(":");if(-1===p)continue;const h=n.substring(0,p).trim(),u=n.substring(p+1).trim();if(h)if(""===u){const i=c(t,e+1);if(i&&("-"===i.trimmed||i.trimmed.startsWith("- "))&&i.indent>=s){const t=[];l[h]=t,a.push({container:t,indent:s,isArray:!0})}else{const t={};l[h]=t,a.push({container:t,indent:s,isArray:!1})}}else l[h]=x(u)}return e}(a)}(e);return{meta:a,card:i}}function d(t){const e=t.trim();if(!e)return{type:""};if(/^card\s*:/m.test(e))return l(e).card;return l(`card:\n${e.split("\n").map(t=>t?`  ${t}`:t).join("\n")}`).card}function c(t,e){for(let a=e;a<t.length;a++){const e=t[a].trim();if(e&&!e.startsWith("#"))return{indent:y(t[a]),trimmed:e}}return null}function p(t,e){return h(t,e)}function h(t,e){if("string"==typeof t)return t.replace(/\$([a-zA-Z_][a-zA-Z0-9_]*)\$/g,(t,a)=>void 0!==e[a]?String(e[a]):`$${a}$`);if("number"==typeof t||"boolean"==typeof t)return t;if(Array.isArray(t))return t.map(t=>h(t,e));if(t&&"object"==typeof t){const a={};for(const[i,s]of Object.entries(t))a[i]=h(s,e);return a}return t}function u(t,e){if("custom:html-pro-card"===t.type&&"string"==typeof t.content){const a=function(t,e){const a=`${t}\0${e}`;let i=2166136261;for(let t=0;t<a.length;t++)i^=a.charCodeAt(t),i=Math.imul(i,16777619);return`bp-${(i>>>0).toString(36)}`}(e,t.content),n=`.bp-html-card[data-blueprint-scope="${a}"]`;return`<div class="bp-html-card" data-blueprint-card="${s(e)}" data-blueprint-scope="${a}">\n      ${function(t,e,a){return t.replace(/<!--[\s\S]*?-->/g,"").replace(/<\s*(script|iframe|object|embed|form)\b[\s\S]*?<\s*\/\s*\1\s*>/gi,"").replace(/<\s*style\b[^>]*>([\s\S]*?)<\s*\/\s*style\s*>/gi,(t,i)=>`<style>${function(t,e,a){const i=function(t){return t.replace(/@font-face\s*{[^{}]*}/gi,"").replace(/(^|[;{])\s*[^;{}]*:\s*[^;{}]*(?:url|(?:-webkit-)?image-set)\s*\([^;{}]*\)[^;{}]*;?/gi,"$1")}(t).replace(/@import[^;]+;?/gi,"").replace(/javascript\s*:/gi,"").replace(/expression\s*\(/gi,"").replace(/<\/?style/gi,""),s=function(t){const e=[],a=/@(?:-webkit-)?keyframes\s+[_a-zA-Z][_a-zA-Z0-9-]*\s*\{/gi;let i,s="",n=0;for(;null!==(i=a.exec(t));){let r=1,o="",l=-1;for(let e=a.lastIndex-1+1;e<t.length;e++){const a=t[e],i=t[e+1];if(o)"\\"===a?e+=1:a===o&&(o="");else if('"'!==a&&"'"!==a){if("/"===a&&"*"===i){const a=t.indexOf("*/",e+2);e=-1===a?t.length:a+1;continue}if("{"===a&&(r+=1),"}"===a&&(r-=1),0===r){l=e;break}}else o=a}if(-1===l)break;s+=t.slice(n,i.index),e.push(t.slice(i.index,l+1)),n=l+1,a.lastIndex=n}return{css:s+t.slice(n),blocks:e}}(function(t,e){const a={},i=t.replace(/@(-webkit-)?keyframes\s+([_a-zA-Z][_a-zA-Z0-9-]*)/g,(t,i,s)=>{const n=`${e}-${s}`;return a[s]=n,`@${i||""}keyframes ${n}`});return Object.keys(a).length?i.replace(/(^|[;{])(\s*(?:-webkit-)?animation(?:-name)?\s*:\s*)([^;{}]+)/gi,(t,e,i,s)=>`${e}${i}${String(s).replace(/(^|[^_a-zA-Z0-9-])([_a-zA-Z][_a-zA-Z0-9-]*)(?=$|[^_a-zA-Z0-9-])/g,(t,e,i)=>`${e}${a[i]||i}`)}`):i}(i,a)),n=s.css.replace(/(^|[{}])\s*([^@{}\s][^{}]*)\{/g,(t,a,i)=>`${a} ${String(i).split(",").map(t=>t.trim()).filter(Boolean).map(t=>t.startsWith(".bp-html-card")?t.replace(/^\.bp-html-card\b/,e):/^:host\b/.test(t)?t.replace(/^:host\b/,e):`${e} ${t}`).join(", ")} {`);return function(t,e){return e.length?`${t} ${e.join(" ")}`:t}(n,s.blocks)}(String(i),e,a)}</style>`).replace(/<[^>]+>/g,t=>function(t){const e=t.match(/^<\s*(\/)?\s*([a-zA-Z][a-zA-Z0-9-]*)\b([^>]*)>$/);if(!e)return i(t);const[,a,s,n]=e,r=s.toLowerCase();if(m.has(r)||!f.has(r))return i(t);if(a)return`</${r}>`;if("style"===r)return"<style>";const o=function(t){const e=[],a=new Set,i=/([:@a-zA-Z_][:@a-zA-Z0-9_.-]*)(?:\s*=\s*("([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;let s;for(;null!==(s=i.exec(t));){const t=s[1],i=t.toLowerCase();if(i.startsWith("on"))continue;if(!b(i))continue;if(a.has(i))continue;a.add(i);const n=v(i,s[3]??s[4]??s[5]??"");null!==n&&e.push(`${t}="${n}"`)}return e.join(" ")}(n||"");return"input"!==r||/(?:^| )type="range"(?= |$)/i.test(o)?o?`<${r} ${o}>`:`<${r}>`:i(t)}(t))}(t.content,n,a)}\n    </div>`}return`<div class="bp-native-card" data-card-config='${a=t,s(JSON.stringify(a??null))}'>\n    <div class="bp-card-placeholder">\n      <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.5">\n        <rect x="3" y="3" width="18" height="18" rx="4"/>\n        <path d="M9 9h6v6H9z"/>\n      </svg>\n      <span class="bp-card-type">${i(t.type)}</span>\n      <span class="bp-card-hint">此卡片需要在 Home Assistant 中渲染</span>\n    </div>\n  </div>\n  <style>\n    .bp-native-card {\n      background: var(--hdp-card-bg);\n      border-radius: var(--hdp-radius);\n      padding: 20px;\n      border: 1px solid var(--hdp-border);\n    }\n    .bp-native-card[data-hdp-mounted="true"] {\n      padding: 0;\n      border: 0;\n      background: transparent;\n    }\n    .bp-card-placeholder {\n      display: flex;\n      flex-direction: column;\n      align-items: center;\n      gap: 8px;\n      padding: 20px;\n      color: var(--hdp-text-muted);\n    }\n    .bp-card-type {\n      font: inherit;\n      font-size: 13px;\n      font-weight: 600;\n      color: var(--hdp-text-secondary);\n    }\n    .bp-card-hint {\n      font: inherit;\n      font-size: 12px;\n      color: var(--hdp-text-muted);\n    }\n  </style>`;var a}const m=new Set(["base","embed","form","iframe","link","meta","object","script"]),f=new Set(["a","article","aside","b","br","button","canvas","circle","code","dd","details","div","dl","dt","em","footer","h1","h2","h3","h4","h5","h6","ha-icon","ha-state-icon","header","hr","i","img","input","li","line","main","nav","ol","p","path","polygon","polyline","rect","section","small","span","state-badge","strong","style","sub","summary","sup","svg","ul"]),g=new Set(["alt","class","cx","cy","d","data-action","data-area","data-device","data-domain","data-entity","data-view","fill","height","href","icon","id","max","min","r","role","rx","ry","src","stroke","stroke-linecap","stroke-linejoin","stroke-width","step","style","tabindex","title","type","value","viewbox","viewBox","width","x","x1","x2","y","y1","y2"]);function b(t){return g.has(t)||t.startsWith("data-")||t.startsWith("aria-")}function v(t,e){if("tabindex"===t){const t=e.trim();return"0"===t||"-1"===t?t:null}if("href"===t||"src"===t){const a="href"===t?o(e):function(t){return n(r(t))}(e);return a||null}return"style"===t?function(t){const e=t.split(";").map(t=>t.trim()).filter(Boolean).map(t=>{const e=t.indexOf(":");if(-1===e)return"";const a=t.slice(0,e).trim(),i=t.slice(e+1).trim();if(!/^(?:--)?[a-zA-Z][a-zA-Z0-9-]*$/.test(a))return"";if(/javascript\s*:|expression\s*\(|behavior\s*:|@import|url\s*\(/i.test(i))return"";const s=function(t){return String(t??"").replace(/[<>"'`;{}]/g,"")}(i);return s?`${a}: ${s}`:""}).filter(Boolean);return n(e.join("; "))}(e):n(e)}function y(t){const e=t.match(/^(\s*)/);return e?e[1].length:0}function _(t){const e=t.indexOf(":");if(-1===e)return["",""];return[t.substring(0,e).trim(),t.substring(e+1).trim().replace(/^["']|["']$/g,"")]}function x(t){const e=t.trim();if(e.startsWith("[")&&e.endsWith("]")){const t=e.slice(1,-1).trim();return t?t.split(",").map(t=>x(t.trim())):[]}const a=e.replace(/^["']|["']$/g,"");return"true"===e||"false"!==e&&("null"===e||"~"===e?null:/^-?\d+$/.test(e)?parseInt(e,10):/^-?\d+\.\d+$/.test(e)?parseFloat(e):a)}function w(t){return"true"===t||"false"!==t&&(/^-?\d+$/.test(t)?parseInt(t,10):/^-?\d+\.\d+$/.test(t)?parseFloat(t):t)}function $(t){const e=t.replace(/^\[|\]$/g,"").trim();return e?e.split(",").map(t=>t.trim().replace(/^["']|["']$/g,"")):[]}const k=new Set(["sm","md","lg","wide","tall"]),A=["compact","standard","spacious"];function M(t,e="md"){return"string"==typeof t&&k.has(t)?t:e}function S(t,e){const a=t.hdp_config?.cards?.slots?.[e];return a&&"object"==typeof a&&!Array.isArray(a)?a:void 0}function C(t,e,a){const i=e?.yaml?.trim();if(!i)return{html:""};try{const e=d(i);return"custom:html-pro-card"!==e.type?{html:"",error:"仅支持 type: custom:html-pro-card"}:"string"==typeof e.content&&e.content.trim()?{html:u({...e,content:F(e.content,a)},t)}:{html:"",error:"需要 content: | 多行内容"}}catch(t){return{html:"",error:t instanceof Error&&t.message?`YAML 解析失败：${t.message}`:"YAML 解析失败"}}}function F(t,e){if(!e)return t;const a={entity:i(e.entity||""),name:i(e.name||""),state:i(e.state||""),area:i(e.area||""),domain:i(e.domain||"")};return Object.entries(a).reduce((t,[e,a])=>t.split(`$${e}$`).join(a),t)}function E(t,e){return S(t,"entity."+e.entity_id)||S(t,"entity.domain."+e.domain)}function N(t,e,a){return function(t,e,a){return S(t,e)||!S(t,a)?e:a}(t,`area.${e}.domain.${a}`,`area.domain.${a}`)}function z(t,e,a){return t.some(t=>Number.isFinite(e(t)))?t.map((t,a)=>{return{item:t,index:(i={order:e(t)},s=a,"number"==typeof i?.order&&Number.isFinite(i.order)?i.order:s)};var i,s}).sort((t,e)=>t.index-e.index||a(t.item).localeCompare(a(e.item))).map(t=>t.item):t}function I(t,e){return t.hdp_config?.cards?.slots?z(e,e=>E(t,e)?.order,t=>t.entity_id):e}const T={light:{label:"灯光",color:"#FEF3C7"},switch:{label:"开关",color:"#EDE9FE"},climate:{label:"空调",color:"#DBEAFE"},fan:{label:"风扇",color:"#ECFDF5"},cover:{label:"窗帘",color:"#EDE9FE"},lock:{label:"门锁",color:"#FEE2E2"},sensor:{label:"传感器",color:"#F1F5F9"},binary_sensor:{label:"二进制传感器",color:"#F1F5F9"},media_player:{label:"媒体",color:"#DBEAFE"},camera:{label:"摄像头",color:"#F1F5F9"},vacuum:{label:"扫地机",color:"#ECFDF5"},button:{label:"按钮",color:"#EDE9FE"},scene:{label:"场景",color:"#FEF3C7"},automation:{label:"自动化",color:"#FEE2E2"},alarm_control_panel:{label:"安防面板",color:"#FEE2E2"},humidifier:{label:"加湿器",color:"#DBEAFE"},water_heater:{label:"热水器",color:"#FEF3C7"},remote:{label:"遥控器",color:"#EDE9FE"},siren:{label:"警报器",color:"#FEE2E2"},number:{label:"数字",color:"#DBEAFE"},select:{label:"选项",color:"#EDE9FE"},text:{label:"文本",color:"#F1F5F9"},input_boolean:{label:"辅助开关",color:"#EDE9FE"},input_button:{label:"辅助按钮",color:"#EDE9FE"},input_number:{label:"辅助数值",color:"#DBEAFE"},input_select:{label:"辅助选项",color:"#EDE9FE"},input_text:{label:"辅助文本",color:"#F1F5F9"},input_datetime:{label:"日期时间",color:"#DBEAFE"},counter:{label:"计数器",color:"#DBEAFE"},timer:{label:"计时器",color:"#DBEAFE"},device_tracker:{label:"设备跟踪",color:"#ECFDF5"},event:{label:"事件",color:"#F1F5F9"},lawn_mower:{label:"割草机",color:"#ECFDF5"},valve:{label:"阀门",color:"#DBEAFE"},calendar:{label:"日历",color:"#F1F5F9"},todo:{label:"待办事项",color:"#F1F5F9"}},B=new Set(["automation","script","scene","group","zone","person","sun","weather","conversation","update","tts","stt"]);function L(t){const e=String(t||"").trim().toLowerCase();return["°c","℃","c","celsius","degrees celsius","degc"].includes(e)?"celsius":["°f","℉","f","fahrenheit","degrees fahrenheit","degf"].includes(e)?"fahrenheit":null}const D=/(?:^|[._-])(?:temp|temperature)(?:$|[._-])/;function O(t,e,a){const i=String(e||"").trim().toLowerCase();if(i)return"temperature"===i;if(function(t){return null!==L(t)}(a))return!0;if(String(a||"").trim())return!1;const s=String(t||"").toLowerCase();return D.test(s)}const P=/(?:^|[\s._-])(chip|cpu|gpu|soc|pcb|board|disk|drive|ssd|nvme|battery|compressor|motor|water|watertemp|inwatertemp|outwatertemp|storage|freezing|freezer|refrigeration|fridge|hot[\s._-]?pot|pool|inlet|outlet|exhaust|coil|heatsink)(?:$|[\s._-])/i;function j(t,e,a,i){if(!O(t,e,a))return!1;const s=(String(t||"")+" "+String(i||"")).toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g,"_");return!P.test(s)&&!/(芯片|处理器|硬盘|磁盘|电池|压缩机|电机|水温|进水|出水|冰箱|冷藏|冷冻|锅|线圈|散热)/.test(s)}function R(t,e){if("number"!=typeof t&&"string"!=typeof t||""===String(t).trim())return NaN;const a=Number(t);return Number.isFinite(a)?function(t,e){return Number.isFinite(t)&&"fahrenheit"===L(e)}(a,e)?Math.round(5*(a-32)/9*10)/10:a:NaN}function U(t,e=1){if(!Number.isFinite(t))return"--";const a=Number(t.toFixed(e));return`${(Object.is(a,-0)||0===a?0:a).toFixed(e).replace(/\.0$/,"")}°C`}function H(t){return"unavailable"===t||"unknown"===t}function V(t,e={}){const a=t.split(".")[0],i=e.device_class;return"string"==typeof i&&i?`${a}.${i}`:a}function W(t,e){if(H(t))return!1;switch(e){case"light":case"switch":case"input_boolean":case"fan":case"humidifier":case"siren":case"remote":case"automation":case"binary_sensor":return"on"===t;case"climate":case"water_heater":return"off"!==t;case"cover":case"valve":return"open"===t||"opening"===t;case"media_player":return"playing"===t||"on"===t;case"lock":return"unlocked"===t;case"alarm_control_panel":return t.startsWith("armed_")||"triggered"===t;case"timer":return"active"===t;case"vacuum":return"cleaning"===t||"returning"===t;case"camera":return"recording"===t||"streaming"===t;case"lawn_mower":return"mowing"===t||"returning"===t;default:return!1}}const q="hdp_config",X="hdp_config_pending_sync",Y="hdp_config_local_override_at",K=3e5;const J=new Set(["__proto__","constructor","prototype"]);function G(t,e){const a=tt(t,e);return e.cards&&"object"==typeof e.cards&&"slots"in e.cards&&(a.cards={...a.cards||{slots:{}},slots:{...e.cards.slots||{}}}),e.visual&&"object"==typeof e.visual&&!Array.isArray(e.visual)&&(a.visual={...e.visual}),e.dashboard&&"object"==typeof e.dashboard&&!Array.isArray(e.dashboard)&&(a.dashboard={...e.dashboard}),e.home&&"object"==typeof e.home&&!Array.isArray(e.home)&&(a.home={...e.home}),a.devices&&e.devices?.card_templates&&(a.devices.card_templates={...e.devices.card_templates}),t.permissions&&(a.permissions=t.permissions),a}function Z(t){const e=function(){try{if("undefined"==typeof localStorage)return null;const t=localStorage.getItem(q);if(!t)return null;const e=JSON.parse(t);return e&&"object"==typeof e&&!Array.isArray(e)?e:null}catch{return null}}(),a=t.hdp_config||{};if(!e)return Object.keys(a).length?a:t.hdp_config;if(!Object.keys(a).length)return e;if(!function(){try{return"undefined"!=typeof localStorage&&"true"===localStorage.getItem(X)}catch{return!1}}()){if(function(){try{if("undefined"==typeof localStorage)return!1;const t=Number(localStorage.getItem(Y)),e=Date.now()-t;return Number.isFinite(t)&&t>0&&e>=0&&e<K}catch{return!1}}())return G(a,e);const t=e.dashboard;if(!t||"object"!=typeof t)return a;const i={...a.dashboard||{}};return"avatar_url"in t?i.avatar_url=t.avatar_url:Q(e)&&delete i.avatar_url,"background_image_url"in t?i.background_image_url=t.background_image_url:Q(e)&&delete i.background_image_url,{...a,dashboard:i}}return G(a,e)}function Q(t){return Boolean(t.dashboard&&"object"==typeof t.dashboard&&"name"in t.dashboard)}function tt(t,e){if(null==e)return t;if(null==t)return e;if("object"!=typeof t||"object"!=typeof e)return e;if(Array.isArray(t)||Array.isArray(e))return e;const a={...t};for(const t of Object.keys(e))J.has(t)||(a[t]=tt(a[t],e[t]));return a}const et="__unassigned",at="未分配区域";function it(t){const e=Z(t);return{hiddenAreas:st(t),hiddenDomains:nt(t),hideUnavailable:e?.areas?.hide_unavailable||!1,hiddenDeviceTypes:rt(t),hiddenKeywords:ot(t),visibleKeywords:lt(t)}}function st(t){const e=Z(t),a=e;return Array.isArray(e?.areas?.hidden_areas)?ct(e?.areas?.hidden_areas):ct(e?.areas?.hidden_areas,a?.hidden_areas,t.hidden_areas)}function nt(t){const e=Z(t),a=e;return Array.isArray(e?.devices?.hidden_domains)?ct(e?.devices?.hidden_domains):ct(e?.devices?.hidden_domains,a?.hidden_domains,t.hidden_domains)}function rt(t){const e=Z(t),a=e;return Array.isArray(e?.devices?.hidden_device_types)?ct(e?.devices?.hidden_device_types):ct(e?.devices?.hidden_device_types,a?.hidden_device_types,t.hidden_device_types)}function ot(t){const e=Z(t),a=e;return Array.isArray(e?.devices?.hidden_keywords)?pt(e.devices.hidden_keywords):pt(e?.devices?.hidden_keywords,a?.hidden_keywords,a?.hidden_device_keywords)}function lt(t){const e=Z(t),a=e;return Array.isArray(e?.devices?.visible_keywords)?pt(e.devices.visible_keywords):pt(e?.devices?.visible_keywords,a?.visible_keywords,a?.visible_device_keywords)}function dt(t){const e=Z(t),a=e;return ct(e?.areas?.area_order,a?.area_order)}function ct(...t){const e=new Set;for(const a of t)if(Array.isArray(a))for(const t of a)"string"==typeof t&&t&&e.add(t);return Array.from(e)}function pt(...t){const e=new Set;for(const a of t)if(Array.isArray(a))for(const t of a){if("string"!=typeof t)continue;const a=t.trim().toLowerCase();a&&e.add(a)}return Array.from(e)}function ht(t,e=[]){return!B.has(t)&&!e.includes(t)}function ut(t,e){const a=t.entities?.[e];if(a?.area_id)return a.area_id;if(a?.device_id){const e=t.devices?.[a.device_id];if(e?.area_id)return e.area_id}const i=t.states[e]?.attributes?.area_id;return i||null}function mt(t,e){return e===et?{area_id:et,name:at,picture:null}:t.areas[e]||null}function ft(t,e,a){const i=t.split(".")[0],s=e.attributes.friendly_name||t.replace(`${i}.`,"").replace(/_/g," "),n=e.attributes.unit_of_measurement||null,r=e.attributes.icon||null,o=e.attributes.device_class||null;return{entity_id:t,name:s,domain:i,icon:r,state:e.state,unit:n,device_class:o,area_name:a.name}}function gt(t,e){const a=[];for(const[i,s]of Object.entries(t.states)){if(!ht(i.split(".")[0],e.hiddenDomains))continue;if(vt(t,i))continue;if(e.hideUnavailable&&H(s.state))continue;if(e.hiddenDeviceTypes.includes(V(i,s.attributes)))continue;const n=ut(t,i)||et;if(e.hiddenAreas.includes(n))continue;const r=mt(t,n);if(!r)continue;if(!bt(t,i,r,e))continue;const o=ft(i,s,r);a.push({...o,area_id:n,semantic_type:$t(o,s),active:W(o.state,o.domain)})}return a}function bt(t,e,a,i){const s=i.visibleKeywords||[],n=i.hiddenKeywords||[];if(!s.length&&!n.length)return!0;const r=function(t,e,a){const i=t.states[e],s=t.entities?.[e],n=s?.device_id?t.devices?.[s.device_id]:void 0,r=[e,i?.attributes?.friendly_name,s?.name_by_user,s?.name,s?.original_name,n?.name_by_user,n?.name,a.name,V(e,i?.attributes||{})];return r.filter(t=>"string"==typeof t&&t.length>0).join(" ").toLowerCase()}(t,e,a);return!(s.length&&!s.some(t=>r.includes(t)))&&!n.some(t=>r.includes(t))}function vt(t,e){const a=t.entities?.[e];return Boolean(a?.disabled_by||a?.hidden_by)}function yt(t,e,a,i=[]){const s=[];for(const[i,n]of Object.entries(t.areas)){if(a.includes(i))continue;const r=e.get(i)||[];if(0===r.length)continue;const o=r.filter(t=>W(t.state,t.domain)).length;let l=null,d=null;const c={};for(const e of r)if(c[e.domain]=(c[e.domain]||0)+1,"sensor"===e.domain){if(!l&&_t(t,e)){const t=R(e.state,e.unit);isNaN(t)||(l=U(t))}if(!d){const a="humidity"===(t.states[e.entity_id]?.attributes||{}).device_class||"humidity"===e.device_class||"%"===e.unit&&(e.entity_id.includes("humidity")||e.entity_id.includes("humid")),i=parseFloat(e.state);a&&!isNaN(i)&&(d=`${e.state}%`)}}s.push({area_id:i,area_name:n.name,icon:xt(n.name),entity_count:r.length,active_count:o,temp:l,humidity:d,domain_counts:c})}for(const[i,n]of e.entries()){if(t.areas[i]||a.includes(i))continue;const e=n.filter(t=>W(t.state,t.domain)).length,r={};for(const t of n)r[t.domain]=(r[t.domain]||0)+1;s.push({area_id:i,area_name:i===et?at:i,icon:"mdi:home-outline",entity_count:n.length,active_count:e,temp:null,humidity:null,domain_counts:r})}return function(t,e){if(!e.length)return t;const a=new Map(e.map((t,e)=>[t,e]));return t.map((t,e)=>({summary:t,index:e})).sort((t,e)=>{const i=a.get(t.summary.area_id),s=a.get(e.summary.area_id);return void 0!==i||void 0!==s?(i??Number.MAX_SAFE_INTEGER)-(s??Number.MAX_SAFE_INTEGER):t.index-e.index}).map(t=>t.summary)}(s,i)}function _t(t,e){const a=t.states[e.entity_id]?.attributes||{};return j(e.entity_id,a.device_class,e.unit,a.friendly_name||e.name)}function xt(t){const e=t.toLowerCase();return/客厅|起居室|lounge|living/.test(e)?"mdi:sofa":/餐厅|饭厅|dining/.test(e)?"mdi:silverware-fork-knife":/厨房|kitchen/.test(e)?"mdi:chef-hat":/主卧|master/.test(e)?"mdi:bed-king":/卧室|bedroom|bed/.test(e)?"mdi:bed":/儿童|child|kid/.test(e)?"mdi:teddy-bear":/客卧|guest/.test(e)?"mdi:bed-empty":/书房|study|office/.test(e)?"mdi:desk":/浴室|卫生间|bath|toilet|wc/.test(e)?"mdi:shower":/玄关|门厅|entry|foyer|hall/.test(e)?"mdi:door":/车库|garage/.test(e)?"mdi:car":/阳台|balcony|terrace/.test(e)?"mdi:flower":/花园|garden|yard/.test(e)?"mdi:tree":/储物|储藏|storage/.test(e)?"mdi:package-variant":/洗衣|laundry/.test(e)?"mdi:washing-machine":/影院|影音|media|theater|theatre/.test(e)?"mdi:movie":/游戏|game|play/.test(e)?"mdi:gamepad-variant":/楼梯|stair/.test(e)?"mdi:stairs":/走廊|corridor|hallway/.test(e)?"mdi:foot-print":/阁楼|attic/.test(e)?"mdi:home-roof":/地下|basement/.test(e)?"mdi:elevator-passenger":"mdi:home-outline"}function wt(t,e){const a=new Set;for(const i of e){const e=t.entities?.[i.entity_id]?.device_id;e&&a.add(e)}return a.size}function $t(t,e){const a=e?.attributes?.device_class;switch(t.domain){case"light":return"lighting";case"climate":case"fan":return"climate";case"cover":return"opening";case"lock":case"alarm_control_panel":return"security";case"media_player":case"camera":return"media";case"vacuum":return"cleaning";case"button":case"switch":case"input_boolean":return"control";case"binary_sensor":return["door","window","garage_door","opening"].includes(a||"")?"opening":["motion","occupancy","presence"].includes(a||"")?"presence":["smoke","gas","moisture","safety"].includes(a||"")?"security":"sensor";case"sensor":return["temperature","humidity","illuminance","aqi","pm25","carbon_dioxide"].includes(a||"")?"environment":["power","energy","current","voltage"].includes(a||"")||"W"===t.unit||"kW"===t.unit?"power":"sensor";default:return"other"}}const kt=globalThis,At=t=>t,Mt=kt.trustedTypes,St=Mt?Mt.createPolicy("lit-html",{createHTML:t=>t}):void 0,Ct="$lit$",Ft=`lit$${Math.random().toFixed(9).slice(2)}$`,Et="?"+Ft,Nt=`<${Et}>`,zt=document,It=()=>zt.createComment(""),Tt=t=>null===t||"object"!=typeof t&&"function"!=typeof t,Bt=Array.isArray,Lt="[ \t\n\f\r]",Dt=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Ot=/-->/g,Pt=/>/g,jt=RegExp(`>|${Lt}(?:([^\\s"'>=/]+)(${Lt}*=${Lt}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),Rt=/'/g,Ut=/"/g,Ht=/^(?:script|style|textarea|title)$/i,Vt=(t=>(e,...a)=>({_$litType$:t,strings:e,values:a}))(1),Wt=Symbol.for("lit-noChange"),qt=Symbol.for("lit-nothing"),Xt=new WeakMap,Yt=zt.createTreeWalker(zt,129);function Kt(t,e){if(!Bt(t)||!t.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==St?St.createHTML(e):e}let Jt=class t{constructor({strings:e,_$litType$:a},i){let s;this.parts=[];let n=0,r=0;const o=e.length-1,l=this.parts,[d,c]=((t,e)=>{const a=t.length-1,i=[];let s,n=2===e?"<svg>":3===e?"<math>":"",r=Dt;for(let e=0;e<a;e++){const a=t[e];let o,l,d=-1,c=0;for(;c<a.length&&(r.lastIndex=c,l=r.exec(a),null!==l);)c=r.lastIndex,r===Dt?"!--"===l[1]?r=Ot:void 0!==l[1]?r=Pt:void 0!==l[2]?(Ht.test(l[2])&&(s=RegExp("</"+l[2],"g")),r=jt):void 0!==l[3]&&(r=jt):r===jt?">"===l[0]?(r=s??Dt,d=-1):void 0===l[1]?d=-2:(d=r.lastIndex-l[2].length,o=l[1],r=void 0===l[3]?jt:'"'===l[3]?Ut:Rt):r===Ut||r===Rt?r=jt:r===Ot||r===Pt?r=Dt:(r=jt,s=void 0);const p=r===jt&&t[e+1].startsWith("/>")?" ":"";n+=r===Dt?a+Nt:d>=0?(i.push(o),a.slice(0,d)+Ct+a.slice(d)+Ft+p):a+Ft+(-2===d?e:p)}return[Kt(t,n+(t[a]||"<?>")+(2===e?"</svg>":3===e?"</math>":"")),i]})(e,a);if(this.el=t.createElement(d,i),Yt.currentNode=this.el.content,2===a||3===a){const t=this.el.content.firstChild;t.replaceWith(...t.childNodes)}for(;null!==(s=Yt.nextNode())&&l.length<o;){if(1===s.nodeType){if(s.hasAttributes())for(const t of s.getAttributeNames())if(t.endsWith(Ct)){const e=c[r++],a=s.getAttribute(t).split(Ft),i=/([.?@])?(.*)/.exec(e);l.push({type:1,index:n,name:i[2],strings:a,ctor:"."===i[1]?ee:"?"===i[1]?ae:"@"===i[1]?ie:te}),s.removeAttribute(t)}else t.startsWith(Ft)&&(l.push({type:6,index:n}),s.removeAttribute(t));if(Ht.test(s.tagName)){const t=s.textContent.split(Ft),e=t.length-1;if(e>0){s.textContent=Mt?Mt.emptyScript:"";for(let a=0;a<e;a++)s.append(t[a],It()),Yt.nextNode(),l.push({type:2,index:++n});s.append(t[e],It())}}}else if(8===s.nodeType)if(s.data===Et)l.push({type:2,index:n});else{let t=-1;for(;-1!==(t=s.data.indexOf(Ft,t+1));)l.push({type:7,index:n}),t+=Ft.length-1}n++}}static createElement(t,e){const a=zt.createElement("template");return a.innerHTML=t,a}};function Gt(t,e,a=t,i){if(e===Wt)return e;let s=void 0!==i?a._$Co?.[i]:a._$Cl;const n=Tt(e)?void 0:e._$litDirective$;return s?.constructor!==n&&(s?._$AO?.(!1),void 0===n?s=void 0:(s=new n(t),s._$AT(t,a,i)),void 0!==i?(a._$Co??=[])[i]=s:a._$Cl=s),void 0!==s&&(e=Gt(t,s._$AS(t,e.values),s,i)),e}class Zt{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){const{el:{content:e},parts:a}=this._$AD,i=(t?.creationScope??zt).importNode(e,!0);Yt.currentNode=i;let s=Yt.nextNode(),n=0,r=0,o=a[0];for(;void 0!==o;){if(n===o.index){let e;2===o.type?e=new Qt(s,s.nextSibling,this,t):1===o.type?e=new o.ctor(s,o.name,o.strings,this,t):6===o.type&&(e=new se(s,this,t)),this._$AV.push(e),o=a[++r]}n!==o?.index&&(s=Yt.nextNode(),n++)}return Yt.currentNode=zt,i}p(t){let e=0;for(const a of this._$AV)void 0!==a&&(void 0!==a.strings?(a._$AI(t,a,e),e+=a.strings.length-2):a._$AI(t[e])),e++}}class Qt{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,a,i){this.type=2,this._$AH=qt,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=a,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode;const e=this._$AM;return void 0!==e&&11===t?.nodeType&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=Gt(this,t,e),Tt(t)?t===qt||null==t||""===t?(this._$AH!==qt&&this._$AR(),this._$AH=qt):t!==this._$AH&&t!==Wt&&this._(t):void 0!==t._$litType$?this.$(t):void 0!==t.nodeType?this.T(t):(t=>Bt(t)||"function"==typeof t?.[Symbol.iterator])(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==qt&&Tt(this._$AH)?this._$AA.nextSibling.data=t:this.T(zt.createTextNode(t)),this._$AH=t}$(t){const{values:e,_$litType$:a}=t,i="number"==typeof a?this._$AC(t):(void 0===a.el&&(a.el=Jt.createElement(Kt(a.h,a.h[0]),this.options)),a);if(this._$AH?._$AD===i)this._$AH.p(e);else{const t=new Zt(i,this),a=t.u(this.options);t.p(e),this.T(a),this._$AH=t}}_$AC(t){let e=Xt.get(t.strings);return void 0===e&&Xt.set(t.strings,e=new Jt(t)),e}k(t){Bt(this._$AH)||(this._$AH=[],this._$AR());const e=this._$AH;let a,i=0;for(const s of t)i===e.length?e.push(a=new Qt(this.O(It()),this.O(It()),this,this.options)):a=e[i],a._$AI(s),i++;i<e.length&&(this._$AR(a&&a._$AB.nextSibling,i),e.length=i)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){const e=At(t).nextSibling;At(t).remove(),t=e}}setConnected(t){void 0===this._$AM&&(this._$Cv=t,this._$AP?.(t))}}class te{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,a,i,s){this.type=1,this._$AH=qt,this._$AN=void 0,this.element=t,this.name=e,this._$AM=i,this.options=s,a.length>2||""!==a[0]||""!==a[1]?(this._$AH=Array(a.length-1).fill(new String),this.strings=a):this._$AH=qt}_$AI(t,e=this,a,i){const s=this.strings;let n=!1;if(void 0===s)t=Gt(this,t,e,0),n=!Tt(t)||t!==this._$AH&&t!==Wt,n&&(this._$AH=t);else{const i=t;let r,o;for(t=s[0],r=0;r<s.length-1;r++)o=Gt(this,i[a+r],e,r),o===Wt&&(o=this._$AH[r]),n||=!Tt(o)||o!==this._$AH[r],o===qt?t=qt:t!==qt&&(t+=(o??"")+s[r+1]),this._$AH[r]=o}n&&!i&&this.j(t)}j(t){t===qt?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}}class ee extends te{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===qt?void 0:t}}class ae extends te{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==qt)}}class ie extends te{constructor(t,e,a,i,s){super(t,e,a,i,s),this.type=5}_$AI(t,e=this){if((t=Gt(this,t,e,0)??qt)===Wt)return;const a=this._$AH,i=t===qt&&a!==qt||t.capture!==a.capture||t.once!==a.once||t.passive!==a.passive,s=t!==qt&&(a===qt||i);i&&this.element.removeEventListener(this.name,this,a),s&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}}class se{constructor(t,e,a){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=a}get _$AU(){return this._$AM._$AU}_$AI(t){Gt(this,t)}}const ne={I:Qt},re=kt.litHtmlPolyfillSupport;re?.(Jt,Qt),(kt.litHtmlVersions??=[]).push("3.3.3");const oe=2,le=t=>(...e)=>({_$litDirective$:t,values:e});let de=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,a){this._$Ct=t,this._$AM=e,this._$Ci=a}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}};const{I:ce}=ne,pe=t=>t,he=()=>document.createComment(""),ue=(t,e,a)=>{const i=t._$AA.parentNode,s=void 0===e?t._$AB:e._$AA;if(void 0===a){const e=i.insertBefore(he(),s),n=i.insertBefore(he(),s);a=new ce(e,n,t,t.options)}else{const e=a._$AB.nextSibling,n=a._$AM,r=n!==t;if(r){let e;a._$AQ?.(t),a._$AM=t,void 0!==a._$AP&&(e=t._$AU)!==n._$AU&&a._$AP(e)}if(e!==s||r){let t=a._$AA;for(;t!==e;){const e=pe(t).nextSibling;pe(i).insertBefore(t,s),t=e}}}return a},me=(t,e,a=t)=>(t._$AI(e,a),t),fe={},ge=(t,e=fe)=>t._$AH=e,be=t=>{t._$AR(),t._$AA.remove()},ve=(t,e,a)=>{const i=new Map;for(let s=e;s<=a;s++)i.set(t[s],s);return i},ye=le(class extends de{constructor(t){if(super(t),t.type!==oe)throw Error("repeat() can only be used in text expressions")}dt(t,e,a){let i;void 0===a?a=e:void 0!==e&&(i=e);const s=[],n=[];let r=0;for(const e of t)s[r]=i?i(e,r):r,n[r]=a(e,r),r++;return{values:n,keys:s}}render(t,e,a){return this.dt(t,e,a).values}update(t,[e,a,i]){const s=(t=>t._$AH)(t),{values:n,keys:r}=this.dt(e,a,i);if(!Array.isArray(s))return this.ut=r,n;const o=this.ut??=[],l=[];let d,c,p=0,h=s.length-1,u=0,m=n.length-1;for(;p<=h&&u<=m;)if(null===s[p])p++;else if(null===s[h])h--;else if(o[p]===r[u])l[u]=me(s[p],n[u]),p++,u++;else if(o[h]===r[m])l[m]=me(s[h],n[m]),h--,m--;else if(o[p]===r[m])l[m]=me(s[p],n[m]),ue(t,l[m+1],s[p]),p++,m--;else if(o[h]===r[u])l[u]=me(s[h],n[u]),ue(t,s[p],s[h]),h--,u++;else if(void 0===d&&(d=ve(r,u,m),c=ve(o,p,h)),d.has(o[p]))if(d.has(o[h])){const e=c.get(r[u]),a=void 0!==e?s[e]:null;if(null===a){const e=ue(t,s[p]);me(e,n[u]),l[u]=e}else l[u]=me(a,n[u]),ue(t,s[p],a),s[e]=null;u++}else be(s[h]),h--;else be(s[p]),p++;for(;u<=m;){const e=ue(t,l[m+1]);me(e,n[u]),l[u++]=e}for(;p<=h;){const t=s[p++];null!==t&&be(t)}return this.ut=r,ge(t,l),Wt}}),_e=globalThis,xe=_e.ShadowRoot&&(void 0===_e.ShadyCSS||_e.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,we=Symbol(),$e=new WeakMap;let ke=class{constructor(t,e,a){if(this._$cssResult$=!0,a!==we)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o;const e=this.t;if(xe&&void 0===t){const a=void 0!==e&&1===e.length;a&&(t=$e.get(e)),void 0===t&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),a&&$e.set(e,t))}return t}toString(){return this.cssText}};const Ae=(t,...e)=>{const a=1===t.length?t[0]:e.reduce((e,a,i)=>e+(t=>{if(!0===t._$cssResult$)return t.cssText;if("number"==typeof t)return t;throw Error("Value passed to 'css' function must be a 'css' function result: "+t+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(a)+t[i+1],t[0]);return new ke(a,t,we)},Me=(t,e)=>{if(xe)t.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(const a of e){const e=document.createElement("style"),i=_e.litNonce;void 0!==i&&e.setAttribute("nonce",i),e.textContent=a.cssText,t.appendChild(e)}},Se=xe?t=>t:t=>t instanceof CSSStyleSheet?(t=>{let e="";for(const a of t.cssRules)e+=a.cssText;return(t=>new ke("string"==typeof t?t:t+"",void 0,we))(e)})(t):t,{is:Ce,defineProperty:Fe,getOwnPropertyDescriptor:Ee,getOwnPropertyNames:Ne,getOwnPropertySymbols:ze,getPrototypeOf:Ie}=Object,Te=globalThis,Be=Te.trustedTypes,Le=Be?Be.emptyScript:"",De=Te.reactiveElementPolyfillSupport,Oe=(t,e)=>t,Pe={toAttribute(t,e){switch(e){case Boolean:t=t?Le:null;break;case Object:case Array:t=null==t?t:JSON.stringify(t)}return t},fromAttribute(t,e){let a=t;switch(e){case Boolean:a=null!==t;break;case Number:a=null===t?null:Number(t);break;case Object:case Array:try{a=JSON.parse(t)}catch(t){a=null}}return a}},je=(t,e)=>!Ce(t,e),Re={attribute:!0,type:String,converter:Pe,reflect:!1,useDefault:!1,hasChanged:je};Symbol.metadata??=Symbol("metadata"),Te.litPropertyMetadata??=new WeakMap;class Ue extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=Re){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){const a=Symbol(),i=this.getPropertyDescriptor(t,a,e);void 0!==i&&Fe(this.prototype,t,i)}}static getPropertyDescriptor(t,e,a){const{get:i,set:s}=Ee(this.prototype,t)??{get(){return this[e]},set(t){this[e]=t}};return{get:i,set(e){const n=i?.call(this);s?.call(this,e),this.requestUpdate(t,n,a)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??Re}static _$Ei(){if(this.hasOwnProperty(Oe("elementProperties")))return;const t=Ie(this);t.finalize(),void 0!==t.l&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(Oe("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Oe("properties"))){const t=this.properties,e=[...Ne(t),...ze(t)];for(const a of e)this.createProperty(a,t[a])}const t=this[Symbol.metadata];if(null!==t){const e=litPropertyMetadata.get(t);if(void 0!==e)for(const[t,a]of e)this.elementProperties.set(t,a)}this._$Eh=new Map;for(const[t,e]of this.elementProperties){const a=this._$Eu(t,e);void 0!==a&&this._$Eh.set(a,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){const e=[];if(Array.isArray(t)){const a=new Set(t.flat(1/0).reverse());for(const t of a)e.unshift(Se(t))}else void 0!==t&&e.push(Se(t));return e}static _$Eu(t,e){const a=e.attribute;return!1===a?void 0:"string"==typeof a?a:"string"==typeof t?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),void 0!==this.renderRoot&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){const t=new Map,e=this.constructor.elementProperties;for(const a of e.keys())this.hasOwnProperty(a)&&(t.set(a,this[a]),delete this[a]);t.size>0&&(this._$Ep=t)}createRenderRoot(){const t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Me(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,a){this._$AK(t,a)}_$ET(t,e){const a=this.constructor.elementProperties.get(t),i=this.constructor._$Eu(t,a);if(void 0!==i&&!0===a.reflect){const s=(void 0!==a.converter?.toAttribute?a.converter:Pe).toAttribute(e,a.type);this._$Em=t,null==s?this.removeAttribute(i):this.setAttribute(i,s),this._$Em=null}}_$AK(t,e){const a=this.constructor,i=a._$Eh.get(t);if(void 0!==i&&this._$Em!==i){const t=a.getPropertyOptions(i),s="function"==typeof t.converter?{fromAttribute:t.converter}:void 0!==t.converter?.fromAttribute?t.converter:Pe;this._$Em=i;const n=s.fromAttribute(e,t.type);this[i]=n??this._$Ej?.get(i)??n,this._$Em=null}}requestUpdate(t,e,a,i=!1,s){if(void 0!==t){const n=this.constructor;if(!1===i&&(s=this[t]),a??=n.getPropertyOptions(t),!((a.hasChanged??je)(s,e)||a.useDefault&&a.reflect&&s===this._$Ej?.get(t)&&!this.hasAttribute(n._$Eu(t,a))))return;this.C(t,e,a)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(t,e,{useDefault:a,reflect:i,wrapped:s},n){a&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,n??e??this[t]),!0!==s||void 0!==n)||(this._$AL.has(t)||(this.hasUpdated||a||(e=void 0),this._$AL.set(t,e)),!0===i&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}const t=this.scheduleUpdate();return null!=t&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[t,e]of this._$Ep)this[t]=e;this._$Ep=void 0}const t=this.constructor.elementProperties;if(t.size>0)for(const[e,a]of t){const{wrapped:t}=a,i=this[e];!0!==t||this._$AL.has(e)||void 0===i||this.C(e,void 0,a,i)}}let t=!1;const e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(e){throw t=!1,this._$EM(),e}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(t){}firstUpdated(t){}}Ue.elementStyles=[],Ue.shadowRootOptions={mode:"open"},Ue[Oe("elementProperties")]=new Map,Ue[Oe("finalized")]=new Map,De?.({ReactiveElement:Ue}),(Te.reactiveElementVersions??=[]).push("2.1.2");const He=globalThis;let Ve=class extends Ue{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){const e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=((t,e,a)=>{const i=a?.renderBefore??e;let s=i._$litPart$;if(void 0===s){const t=a?.renderBefore??null;i._$litPart$=s=new Qt(e.insertBefore(It(),t),t,void 0,a??{})}return s._$AI(t),s})(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return Wt}};Ve._$litElement$=!0,Ve.finalized=!0,He.litElementHydrateSupport?.({LitElement:Ve});const We=He.litElementPolyfillSupport;We?.({LitElement:Ve}),(He.litElementVersions??=[]).push("4.2.2");const qe=/(?:^|[\s._-])(indicator[_-]?light|indicator|status[_-]?light|status[_-]?led|led[_-]?indicator|power[_-]?led|wifi[_-]?led|network[_-]?led|lcd[_-]?backlight|screen[_-]?backlight|backlight|panel[_-]?light|button[_-]?light|key[_-]?light)(?:$|[\s._-])|(指示灯|状态灯|屏幕背光|背光灯|背光|面板灯|按键灯|电源灯|信号灯|网络灯|wifi灯|呼吸灯)/i;function Xe(t,e){const a=String(e?.attributes?.friendly_name||"");return qe.test(`${t} ${a}`)}function Ye(t){switch(t){case"home":return"在家";case"not_home":return"不在家";default:return t}}function Ke(t,e){let a=0,i=0,s=0,n=0;const r=e?gt(t,it(e)).filter(t=>"sensor"===t.domain):Object.entries(t.states).filter(([t])=>t.startsWith("sensor.")).map(([t,e])=>({entity_id:t,state:e.state,attributes:e.attributes}));for(const e of r){const r=e.entity_id,o="attributes"in e?e.attributes:t.states[r]?.attributes||{},l="state"in e?e.state:t.states[r]?.state,d=o.unit_of_measurement,c=o.device_class;if(null==l||""===String(l).trim())continue;const p=Number(l);if(!Number.isFinite(p))continue;const h=r.toLowerCase();if(j(r,c,d,o.friendly_name)){if(h.includes("outdoor")||h.includes("weather")||h.includes("external"))continue;const t=R(p,d);if(isNaN(t))continue;a+=t,i++}else if("%"===d&&("humidity"===o.device_class||r.includes("humidity"))){if(r.includes("outdoor")||r.includes("weather"))continue;s+=p,n++}}return 0===i&&0===n?{avg_temp:"--",avg_humidity:"--",temp_sensors:0,humidity_sensors:0,has_data:!1}:{avg_temp:i>0?`${(a/i).toFixed(1)}°C`:"--",avg_humidity:n>0?`${Math.round(s/n)}%`:"--",temp_sensors:i,humidity_sensors:n,has_data:!0}}function Je(t,e){const a=t.entities?.[e];return!a?.disabled_by&&!a?.hidden_by}function Ge(t){return Object.keys(t.states).filter(e=>e.startsWith("automation.")&&Je(t,e)).length}function Ze(t,e){return e?e.startsWith("weather.")&&t.states[e]&&Je(t,e)?e:"":function(t){for(const e of Object.keys(t.states))if(e.startsWith("weather.")&&Je(t,e)&&!["unknown","unavailable"].includes(t.states[e].state))return e;return null}(t)||""}function Qe(t){return{"clear-night":"晴夜",cloudy:"多云",fog:"雾",hail:"冰雹",lightning:"雷电","lightning-rainy":"雷阵雨",partlycloudy:"局部多云",pouring:"大雨",rainy:"雨",snowy:"雪","snowy-rainy":"雨夹雪",sunny:"晴",windy:"大风","windy-variant":"大风",exceptional:"异常"}[t]||t}function ta(t){return H(t)?{state:t,display:"不可用",badge:"离线",badge_class:"info",has_alarm:!0}:"armed_away"===t||"armed_home"===t||"armed_night"===t||"armed_vacation"===t||"armed_custom_bypass"===t?{state:t,display:"已布防",badge:"安全",badge_class:"ok",has_alarm:!0}:"triggered"===t?{state:t,display:"报警中",badge:"警报",badge_class:"danger",has_alarm:!0}:"arming"===t||"pending"===t?{state:t,display:"布防中",badge:"等待",badge_class:"warn",has_alarm:!0}:{state:t,display:"已撤防",badge:"未布防",badge_class:"info",has_alarm:!0}}function ea(t){const e="currentColor";return{light:`<svg viewBox="0 0 24 24" fill="${e}"><path d="M12 2C8.13 2 5 5.13 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.87-3.13-7-7-7z"/></svg>`,switch:`<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2"><rect x="1" y="5" width="22" height="14" rx="7"/><circle cx="16" cy="12" r="3" fill="${e}" opacity="0.4"/></svg>`,fan:`<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>`,cover:`<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="12" x2="21" y2="12"/><path d="M3 7h18M3 17h18" opacity="0.4"/></svg>`,lock:`<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,climate:`<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2"><path d="M15 13V5a3 3 0 0 0-6 0v8a5 5 0 1 0 6 0z"/></svg>`,media:`<svg viewBox="0 0 24 24" fill="${e}"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>`,vacuum:`<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="${e}"/></svg>`,camera:`<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2"><path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>`,window:`<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="12" y1="3" x2="12" y2="21"/><line x1="3" y1="12" x2="21" y2="12"/></svg>`,door:`<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2"><path d="M5 2h14a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z"/><circle cx="15" cy="12" r="1" fill="${e}"/></svg>`,motion:`<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2"><circle cx="12" cy="5" r="2"/><path d="M9 22l3-9 3 9M12 13V8"/><path d="M7 12l5-4 5 4"/></svg>`,smoke:`<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2"><path d="M12 2C8 2 5 5 5 9c0 3 2 5 4 6v3h6v-3c2-1 4-3 4-6 0-4-3-7-7-7z"/><path d="M9 22h6" opacity="0.5"/></svg>`,moisture:`<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2"><path d="M12 2C8 8 4 12 4 16a8 8 0 0 0 16 0c0-4-4-8-8-14z"/></svg>`}[t]||`<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2"><circle cx="12" cy="12" r="9"/></svg>`}const aa={...Object.fromEntries(Object.entries(T).map(([t,e])=>[t,e.label])),binary_sensor:"二进制传感器",number:"数字",update:"系统更新",notify:"通知",weather:"天气",person:"人员",sun:"太阳",zone:"地理围栏",script:"脚本",tts:"语音合成",stt:"语音识别",conversation:"对话助手",assist_satellite:"语音卫星",todo:"待办清单",group:"分组",schedule:"日程计划",tag:"标签",date:"日期",time:"时间",datetime:"日期时间",image:"图像",backup:"备份",ai_task:"AI 任务","binary_sensor.window":"窗户","binary_sensor.door":"门","binary_sensor.motion":"人体感应","binary_sensor.smoke":"烟雾","binary_sensor.moisture":"漏水"},ia={on:"开启",off:"关闭",unavailable:"不可用",unknown:"未知",open:"已打开",opening:"打开中",closed:"已关闭",closing:"关闭中",stopped:"已停止",locked:"已上锁",unlocked:"未上锁",locking:"上锁中",unlocking:"解锁中",jammed:"卡住",home:"在家",not_home:"不在家",heat:"制热",cool:"制冷",heat_cool:"冷暖自动",auto:"自动",dry:"除湿",fan_only:"送风",playing:"播放中",paused:"已暂停",idle:"空闲",buffering:"缓冲中",standby:"待机",cleaning:"清扫中",docked:"已回充",returning:"回充中",error:"故障",armed_home:"在家布防",armed_away:"离家布防",armed_night:"夜间布防",armed_vacation:"度假布防",armed_custom_bypass:"自定义布防",disarmed:"已撤防",arming:"布防中",pending:"等待中",triggered:"报警中",recording:"录制中",streaming:"推流中",above_horizon:"昼间",below_horizon:"夜间",active:"运行中",inactive:"未运行",ok:"正常",problem:"异常",normal:"正常",Normal:"正常",clear:"正常",detected:"检测到",wet:"潮湿",connected:"已连接",disconnected:"已断开",pressed:"已触发",sunny:"晴","clear-night":"晴夜",cloudy:"多云",partlycloudy:"局部多云",rainy:"雨",pouring:"大雨","lightning-rainy":"雷阵雨",lightning:"雷电",snowy:"雪","snowy-rainy":"雨夹雪",fog:"雾",hail:"冰雹",windy:"大风","windy-variant":"大风",exceptional:"异常"};function sa(t,e="其他设备"){return aa[t]||T[t]?.label||e}function na(t,e,a){const i=e/100,s=a/100,n=(1-Math.abs(2*s-1))*i,r=n*(1-Math.abs(t/60%2-1)),o=s-n/2;let l=0,d=0,c=0;t<60?(l=n,d=r,c=0):t<120?(l=r,d=n,c=0):t<180?(l=0,d=n,c=r):t<240?(l=0,d=r,c=n):t<300?(l=r,d=0,c=n):(l=n,d=0,c=r);const p=t=>Math.round(255*(t+o)).toString(16).padStart(2,"0");return`#${p(l)}${p(d)}${p(c)}`}function ra(t,e,a,i){const s=e/100,n=a/100,r=(1-Math.abs(2*n-1))*s,o=r*(1-Math.abs(t/60%2-1)),l=n-r/2;let d=0,c=0,p=0;t<60?(d=r,c=o,p=0):t<120?(d=o,c=r,p=0):t<180?(d=0,c=r,p=o):t<240?(d=0,c=o,p=r):t<300?(d=o,c=0,p=r):(d=r,c=0,p=o);const h=t=>Math.round(255*(t+l));return`rgba(${h(d)}, ${h(c)}, ${h(p)}, ${i})`}function oa(t,e){const{h:a,s:i,l:s}=function(t){let e=t.replace("#","");3===e.length&&(e=e[0]+e[0]+e[1]+e[1]+e[2]+e[2]);const a=parseInt(e.substring(0,2),16)/255,i=parseInt(e.substring(2,4),16)/255,s=parseInt(e.substring(4,6),16)/255,n=Math.max(a,i,s),r=Math.min(a,i,s),o=n-r,l=(n+r)/2;let d=0,c=0;if(0!==o){switch(c=o/(1-Math.abs(2*l-1)),n){case a:d=(i-s)/o%6;break;case i:d=(s-a)/o+2;break;case s:d=(a-i)/o+4}d*=60,d<0&&(d+=360)}return{h:Math.round(d),s:Math.round(100*c),l:Math.round(100*l)}}(t),n=Math.max(i,40),r=Math.max(30,Math.min(s,70)),o=na(a,n,r),l=na((a+150)%360,n,r);if("light"===e){const e=na(a,Math.min(.15*n,12),96),i=na(a,Math.min(.08*n,8),99),s=na(a,Math.min(.3*n,20),15),d=na(a,Math.min(.2*n,15),45),c=na(a,Math.min(.15*n,12),62),p=ra(a,n,r,.06),h=na(142,Math.max(.7*n,50),45),u=na(38,Math.max(.8*n,60),50),m=na(0,Math.max(.8*n,60),50),f=na(210,Math.max(.7*n,55),50),g=ra(a,n,r,.1),b=`linear-gradient(135deg, ${o} 0%, ${na((a+30)%360,n,r)} 100%)`,v=ra(a,n,r,.04),y=ra(a,n,r,.08);return{primary:o,accent:l,page_bg:e,card_bg:i,text_primary:s,text_secondary:d,text_muted:c,border:p,success:h,success_light:ra(142,70,45,.12),warning:u,warning_light:ra(38,80,50,.12),danger:m,danger_light:ra(0,70,50,.12),info:f,info_light:ra(210,70,50,.12),primary_light:g,gradient_primary:b,shadow_card:`0 1px 3px ${v}, 0 4px 12px ${v}`,shadow_elevated:`0 4px 24px ${y}`,mode:"light",seed:t}}{const e=na(a,Math.min(.2*n,15),7),i=na(a,Math.min(.15*n,12),12),s=na(a,Math.min(.15*n,10),95),d=na(a,Math.min(.12*n,10),65),c=na(a,Math.min(.1*n,8),48),p=ra(a,Math.min(.35*n,28),76,.12),h=na(142,Math.max(.7*n,50),55),u=na(38,Math.max(.8*n,60),58),m=na(0,Math.max(.8*n,60),58),f=na(210,Math.max(.7*n,55),58),g=ra(a,n,r,.16),b=`linear-gradient(135deg, ${o} 0%, ${na((a+30)%360,n,r)} 100%)`,v="rgba(0, 0, 0, 0.34)",y="rgba(0, 0, 0, 0.44)";return{primary:o,accent:l,page_bg:e,card_bg:i,text_primary:s,text_secondary:d,text_muted:c,border:p,success:h,success_light:ra(142,70,55,.15),warning:u,warning_light:ra(38,80,58,.15),danger:m,danger_light:ra(0,70,58,.15),info:f,info_light:ra(210,70,58,.15),primary_light:g,gradient_primary:b,shadow_card:`0 1px 3px ${v}, 0 4px 12px ${v}`,shadow_elevated:`0 4px 24px ${y}`,mode:"dark",seed:t}}}const la=[{id:"coral",name:"晨曦",name_en:"Coral",seed:"#FF6B6B",hue_shift:20,lightness_mode:"light",radius:16,shadow_style:"soft",card_skin:"glass",icon:"🌅"},{id:"abyss",name:"深海",name_en:"Abyss",seed:"#1A73E8",hue_shift:0,lightness_mode:"dark",radius:12,shadow_style:"deep",card_skin:"aurora",icon:"🌊"},{id:"forest",name:"森境",name_en:"Forest",seed:"#2D7A4F",hue_shift:10,lightness_mode:"medium",radius:14,shadow_style:"natural",card_skin:"classic",icon:"🌿"},{id:"amber",name:"暮金",name_en:"Amber",seed:"#C2702E",hue_shift:-15,lightness_mode:"medium",radius:18,shadow_style:"warm",card_skin:"gradient",icon:"🌇"},{id:"mono",name:"极简",name_en:"Mono",seed:"#6366F1",hue_shift:0,lightness_mode:"light",radius:8,shadow_style:"none",card_skin:"classic",icon:"⚪"},{id:"neon",name:"霓虹",name_en:"Neon",seed:"#8B5CF6",hue_shift:40,lightness_mode:"dark",radius:20,shadow_style:"glow",card_skin:"neon",icon:"💜"}],da=[{id:"indigo",name:"极夜靛蓝",primary:"#6366F1",theme:"dark",cardStyle:"glass",radius:20,density:"standard"},{id:"emerald",name:"森林翡翠",primary:"#10B981",theme:"dark",cardStyle:"aurora",radius:20,density:"standard"},{id:"sky",name:"海雾天蓝",primary:"#0EA5E9",theme:"light",cardStyle:"soft-data",radius:18,density:"standard"},{id:"warm",name:"晨曦暖橙",primary:"#F59E0B",theme:"light",cardStyle:"soft",radius:22,density:"spacious"},{id:"rose",name:"玫瑰晚霞",primary:"#F43F5E",theme:"dark",cardStyle:"gradient",radius:22,density:"standard"},{id:"cyber",name:"霓虹极客",primary:"#22D3EE",theme:"dark",cardStyle:"neon",radius:14,density:"compact"}],ca=[{id:"glass",label:"毛玻璃"},{id:"classic",label:"经典"},{id:"aurora",label:"极光"},{id:"gradient",label:"渐变"},{id:"soft",label:"柔和"},{id:"neon",label:"霓虹"},{id:"soft-data",label:"数据"}];function pa(t,e,a){const i=e/100,s=a/100,n=(1-Math.abs(2*s-1))*i,r=n*(1-Math.abs(t/60%2-1)),o=s-n/2;let l=0,d=0,c=0;[l,d,c]=t<60?[n,r,0]:t<120?[r,n,0]:t<180?[0,n,r]:t<240?[0,r,n]:t<300?[r,0,n]:[n,0,r];const p=t=>Math.round(255*(t+o)).toString(16).padStart(2,"0");return`#${p(l)}${p(d)}${p(c)}`}function ha(t){const e=String(t?.hdp_config?.visual?.card_style||t?.visual?.card_style||"glass");return new Set(["classic","glass","gradient","aurora","soft","neon","soft-data"]).has(e)?e:"glass"}function ua(t){const e=String(t?.hdp_config?.visual?.layout_density||t?.visual?.layout_density||"standard");return"compact"===e||"spacious"===e?e:"standard"}const ma=Ae`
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
`;function fa(t){if("string"!=typeof t)return null;const e=t.trim();return e&&(e.startsWith("https://")||e.startsWith("http://")||e.startsWith("/")||e.startsWith("data:image/"))?e:null}function ga(t){const e=(t||"家").trim();if(!e)return"家";if(/^[\u4e00-\u9fa5]/.test(e))return e.slice(0,2);const a=e.split(/\s+/).filter(Boolean);return a.length>=2?(a[0][0]+a[1][0]).toUpperCase():e.slice(0,2).toUpperCase()}function ba(t,e){e&&t.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0}))}function va(t,e){const a=t;if(!a?.callService||!e)return;const i=e.split(".")[0];if("button"!==i&&"input_button"!==i)if("scene"!==i&&"script"!==i){if("lock"!==i){if("cover"===i){const t=a.states[e]?.state,i="open"===t||"opening"===t?"close_cover":"open_cover";return void a.callService("cover",i,{entity_id:e})}a.callService(i,"toggle",{entity_id:e})}}else a.callService(i,"turn_on",{entity_id:e});else a.callService(i,"press",{entity_id:e})}function ya(t){if(!t||"string"!=typeof t)return{isHtmlProCard:!1,html:"",cardType:null};const e=t.match(/^\s*type\s*:\s*['"]?([^\r\n'"]+)['"]?/m),a=e?e[1].trim():null;if(!("custom:html-pro-card"===a||"custom:hdp-ai-card"===a))return{isHtmlProCard:!1,html:"",cardType:a};const i=t.split(/\r?\n/),s=i.findIndex(t=>/^\s*content\s*:\s*(\|[-+]?|>[-+]?)/.test(t));if(s<0)return{isHtmlProCard:!0,html:"",cardType:a};const n=i[s].match(/^(\s*)/)?.[1].length??0;let r=null;const o=[];for(let t=s+1;t<i.length;t++){const e=i[t];if(""===e.trim()){o.push("");continue}const a=e.match(/^(\s*)/)?.[1].length??0;if(null===r){if(a<=n)break;r=a}else if(a<r)break;o.push(e.slice(r))}return{isHtmlProCard:!0,html:o.join("\n").trim(),cardType:a}}function _a(t){return t?t.replace(/<script\b[\s\S]*?<\/script>/gi,"").replace(/<script\b[^>]*\/?>/gi,"").replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi,""):""}function xa(t){if(!t)return!1;const e=Array.from(t.matchAll(/width\s*:\s*(\d+)px/gi)).map(t=>Number(t[1])).filter(t=>Number.isFinite(t));return!!e.some(t=>t>=300)||(!!/grid-template-columns\s*:\s*repeat\(\s*[3-9]/i.test(t)||!!/viewBox\s*=\s*["']0\s+0\s+([3-9]\d\d|\d{4,})/i.test(t))}function wa(t){switch(t){case"light":case"binary_sensor.motion":return"#FBBF24";case"switch":case"input_boolean":return"#60A5FA";case"climate":return"#38BDF8";case"cover":return"#A78BFA";case"fan":return"#34D399";case"media_player":return"#F472B6";case"lock":case"binary_sensor.smoke":case"binary_sensor.moisture":return"#FB7185";case"vacuum":return"#2DD4BF";case"camera":return"#818CF8";default:return"#94A3B8"}}function $a(t,e,a){return Math.max(e,Math.min(a,t))}function ka(t,e,a){return t+(e-t)*$a(a,0,1)}function Aa(t,e,a){const i=$a(a,0,1);return[ka(t[0],e[0],i),ka(t[1],e[1],i),ka(t[2],e[2],i)]}function Ma(t){const e=t=>$a(Math.round(255*t),0,255).toString(16).padStart(2,"0");return`#${e(t[0])}${e(t[1])}${e(t[2])}`}function Sa(t){const e=$a(t,1800,1e4)/100;let a,i,s;return e<=66?(a=255,i=99.4708025861*Math.log(e)-161.1195681661,s=e<=19?0:138.5177312231*Math.log(e-10)-305.0447927307):(a=329.698727446*Math.pow(e-60,-.1332047592),i=288.1221695283*Math.pow(e-60,-.0755148492),s=255),[$a(a,0,255)/255,$a(i,0,255)/255,$a(s,0,255)/255]}function Ca(t){if(!t)return Sa(3200);const e=t.rgb_color;if(Array.isArray(e)&&e.length>=3){const t=Number(e[0]),a=Number(e[1]),i=Number(e[2]);if(Number.isFinite(t)&&Number.isFinite(a)&&Number.isFinite(i))return[$a(t,0,255)/255,$a(a,0,255)/255,$a(i,0,255)/255]}const a=t.hs_color;if(Array.isArray(a)&&a.length>=2){const t=Number(a[0]),e=Number(a[1]);if(Number.isFinite(t)&&Number.isFinite(e))return function(t,e){const a=(t%360+360)%360,i=$a(e,0,100)/100,s=i*(1-Math.abs(a/60%2-1)),n=1-i;let r=0,o=0,l=0;return[r,o,l]=a<60?[i,s,0]:a<120?[s,i,0]:a<180?[0,i,s]:a<240?[0,s,i]:a<300?[s,0,i]:[i,0,s],[r+n,o+n,l+n]}(t,e)}const i=Number(t.color_temp_kelvin);if(Number.isFinite(i)&&i>0)return Sa(i);const s=Number(t.color_temp);return Number.isFinite(s)&&s>0?Sa(Math.round(1e6/s)):Sa(3200)}function Fa(t){const e=(t%24+24)%24,a=(e-12.5)/12*Math.PI,i=56*Math.cos(a)+6,s=((e-.5)/24*360+360)%360;return{azimuth:Math.round(10*s)/10,elevation:Math.round(10*$a(i,-55,72))/10}}function Ea(t){const e="number"==typeof t.simulatedHour&&Number.isFinite(t.simulatedHour),a=e?Fa(t.simulatedHour):{azimuth:t.sun.azimuth,elevation:t.sun.elevation},i=e?(t.simulatedHour%24+24)%24:function(t,e,a=new Date){return Number.isFinite(t)?e<-12?a.getHours()+a.getMinutes()/60:$a((t/360*24+.5)%24,0,23.95):a.getHours()+a.getMinutes()/60}(a.azimuth,a.elevation),s=function(t){const e=String(t||"").toLowerCase();return e&&"sunny"!==e&&"clear-night"!==e?"partlycloudy"===e||"windy"===e||"windy-variant"===e?.82:"cloudy"===e?.58:"fog"===e?.48:"rainy"===e||"snowy"===e||"snowy-rainy"===e?.42:"pouring"===e||"lightning"===e||"lightning-rainy"===e||"hail"===e?.34:.85:1}(t.weatherCondition||""),n=Number.isFinite(t.northAngle)?t.northAngle:0,r=((a.azimuth-n)%360+360)%360*Math.PI/180,o=a.elevation,l=o>=-3?$a(o,4,80):$a(28+.35*Math.abs(o),22,54),d=o>=-3?r:r+Math.PI,c=l*Math.PI/180,p=Math.cos(c),h=Math.sin(d)*p,u=Math.sin(c),m=-Math.cos(d)*p,f=Math.hypot(h,u,m)||1,g=[h/f,u/f,m/f],b=a.azimuth<180,v=$a((o+6)/28,0,1);let y,_;if(o<-8?(y="night",_="夜晚 · 静谧月光"):o<2?(y=b?"dawn":"twilight",_=b?"黎明 · 晨曦微露":"暮光 · 蓝调时刻"):o<16?(y=b?"dawn":"sunset",_=b?"清晨 · 暖金斜阳":"黄昏 · 日落余晖"):o<44?(y=b?"morning":"afternoon",_=b?"上午 · 明媚日光":"午后 · 暖阳斜射"):(y="noon",_="正午 · 朗朗晴空"),s<=.58){const e=t.weatherCondition?.includes("snowy")?"雪天漫射光":"fog"===t.weatherCondition?"雾中柔光":"cloudy"===t.weatherCondition?"云层柔光":"阴雨天光";_=_.split(" · ")[0]+" · "+e}const x=[.46,.58,.88],w=[1,.68,.38],$=[1,.97,.91];let k,A;if(o<-3)k=x,A=.24*ka(.85,1,s);else if(o<18){const t=$a((o+3)/21,0,1);k=Aa(x,w,$a(1.4*t,0,1)),A=ka(.28,1.08,t)*s}else{const t=$a((o-18)/36,0,1);k=Aa(w,$,t),A=ka(1.08,1.32,t)*s}const M=[.58,.52,.62],S=[.36,.29,.26],C=$a((o+6)/18,0,1),F=$a((o-12)/30,0,1),E=o<12?Aa([.13,.17,.28],M,C):Aa(M,[.74,.83,.96],F),N=o<12?Aa([.08,.1,.16],S,C):Aa(S,[.44,.43,.41],F),z=t.darkMode?[.19,.18,.3]:[.34,.46,.68],I=t.darkMode?[.42,.26,.24]:[.95,.72,.56],T=t.darkMode?[.13,.22,.34]:[.56,.76,.96],B=t.darkMode?[.18,.27,.37]:[.89,.94,.99],L=o<12?Aa([.06,.09,.17],z,C):Aa(z,T,F),D=o<12?Aa([.11,.16,.27],I,C):Aa(I,B,F),O=(L[0]+L[1]+L[2])/3,P=(D[0]+D[1]+D[2])/3,j=$a(.75*(1-s),0,.55),R=Aa(L,[.92*O,.94*O,.98*O],j),U=Aa(D,[.92*P,.94*P,.97*P],j),H=o>2?$a((o-2)/14,0,1)*s:0;return{azimuth:a.azimuth,elevation:o,hour:i,simulated:e,lightDir:g,sunColor:k,sunIntensity:A,ambientTop:E,ambientBottom:N,skyTop:Ma(R),skyBottom:Ma(U),dayFactor:v,beamStrength:H,weatherFactor:s,phase:y,phaseLabel:_}}function Na(t,e,a,i,s=1.55,n=.25,r=1.38){const o=$a(i,0,1);if(o<=.03||a[1]<=.05)return null;let l=0,d=0;"south"===e?d=1:"north"===e?d=-1:l="east"===e?1:-1;const c=a[0]*l+a[2]*d;if(c<=.06)return null;const p=(1-.32)*o,h=.5-p/2,u=.5+p/2;let m=0,f=0,g=0,b=0;"south"===e?(m=t.x+t.w*h,g=t.x+t.w*u,f=b=t.y+t.h-.08):"north"===e?(m=t.x+t.w*h,g=t.x+t.w*u,f=b=t.y+.08):"east"===e?(m=g=t.x+t.w-.08,f=t.y+t.h*h,b=t.y+t.h*u):(m=g=t.x+.08,f=t.y+t.h*h,b=t.y+t.h*u);const v=Math.max(.24,a[1]),y=n/v,_=Math.min(r/v,1.15*Math.max(t.w,t.h)),x=-a[0],w=-a[2],$=.1,k=t.x+$,A=t.x+t.w-$,M=t.y+$,S=t.y+t.h-$,C=(t,e)=>[$a(t,k,A),$a(e,M,S)],F=C(m+x*y,f+w*y),E=C(g+x*y,b+w*y),N=C(g+x*_,b+w*_),z=C(m+x*_,f+w*_);if(.5*Math.abs(F[0]*E[1]-E[0]*F[1]+(E[0]*N[1]-N[0]*E[1])+(N[0]*z[1]-z[0]*N[1])+(z[0]*F[1]-F[0]*z[1]))<.02||s<=0)return null;return{points:[F,E,N,z],intensity:$a(1.15*c*o,.05,1)}}function za(t){const e=(t%24+24)%24,a=Math.round(60*e)%1440,i=Math.floor(a/60),s=a%60;return`${String(i).padStart(2,"0")}:${String(s).padStart(2,"0")}`}const Ia=["architectural","nordic_warm","midnight_glass","blueprint_cad"],Ta=["iso","top","low"],Ba=["living","bedroom","study","kitchen","bathroom","balcony","hallway"],La=["north","south","east","west"],Da=999,Oa=/(机柜|弱电|强电|配电|服务器|存储|nas|云端|虚拟|系统|测试|公共|默认|未分配|网关|路由|rack|server|storage|cloud|virtual|system|test|network|cluster|homelab|docker|vm)/i;function Pa(t,e=""){return Oa.test(`${t} ${e}`)}function ja(t){const e=String(t||"").trim();if(!e)return!1;if(e.startsWith("/"))return!e.startsWith("//");if(e.startsWith("blob:"))return!0;if(e.startsWith("data:model/gltf-binary")||e.startsWith("data:application/octet-stream"))return!0;try{const t=new URL(e);return"http:"===t.protocol||"https:"===t.protocol}catch{return!1}}function Ra(t,e){const a="string"==typeof e?e.trim():"";return a||(t<=-2?`B${Math.abs(t)} 地库`:-1===t?"B1 地下室":0===t?"G 夹层":1===t?"1F 一楼":2===t?"2F 二楼":3===t?"3F 三楼":`${t}F`)}function Ua(t,e="",a){if("number"==typeof a&&Number.isFinite(a))return Math.round(a);const i=`${t} ${e}`.toLowerCase();return/负二|地下二|b2|basement\s*2|sub\s*2/.test(i)?-2:/负一|地下一|地下室|地库|车库|储藏室|影音室.*地下|b1|basement|garage|cellar/.test(i)?-1:/三楼|三层|3f|3楼|顶层|阁楼|露台.*顶|attic|loft/.test(i)?3:/二楼|二层|2f|2楼|复式上|跃层|second\s*floor/.test(i)?2:/四楼|四层|4f|4楼/.test(i)?4:1}function Ha(t){return"string"==typeof t&&Ta.includes(t)?t:"iso"}function Va(t,e="living"){return"string"==typeof t&&Ba.includes(t)?t:e}function Wa(t){const e=Number(t?.north_angle),a=Number(t?.floor_spacing),i=Number.isFinite(a)?Math.max(2,Math.min(5,Math.round(10*a)/10)):void 0,s=Array.isArray(t?.hidden_areas)?Array.from(new Set(t.hidden_areas.filter(t=>"string"==typeof t&&t.trim().length>0).map(t=>t.trim()))):void 0,n=Array.isArray(t?.rooms)?t.rooms.filter(t=>Boolean(t&&"object"==typeof t&&"string"==typeof t.area_id&&t.area_id.trim())).map(t=>({area_id:t.area_id.trim(),label:"string"==typeof t.label&&t.label.trim()?t.label.trim().slice(0,32):void 0,room_type:t.room_type?Va(t.room_type):void 0,floor:Number.isFinite(Number(t.floor))?Math.max(-5,Math.min(20,Math.round(Number(t.floor)))):void 0,x:Number.isFinite(Number(t.x))?Math.max(0,Math.min(24,Math.round(10*Number(t.x))/10)):0,y:Number.isFinite(Number(t.y))?Math.max(0,Math.min(24,Math.round(10*Number(t.y))/10)):0,w:Number.isFinite(Number(t.w))?Math.max(1.5,Math.min(10,Math.round(10*Number(t.w))/10)):2,h:Number.isFinite(Number(t.h))?Math.max(1.5,Math.min(10,Math.round(10*Number(t.h))/10)):2,windows:Array.isArray(t.windows)?Array.from(new Set(t.windows.filter(t=>La.includes(t)))):void 0,light_entities:Array.isArray(t.light_entities)?t.light_entities.filter(t=>"string"==typeof t&&t.startsWith("light.")):void 0,cover_entities:Array.isArray(t.cover_entities)?t.cover_entities.filter(t=>"string"==typeof t&&t.startsWith("cover.")):void 0,climate_entities:Array.isArray(t.climate_entities)?t.climate_entities.filter(t=>"string"==typeof t&&t.startsWith("climate.")):void 0,fan_entities:Array.isArray(t.fan_entities)?t.fan_entities.filter(t=>"string"==typeof t&&t.startsWith("fan.")):void 0})):void 0,r="string"==typeof t?.custom_model_url?t.custom_model_url.trim():"";return{style:(o=t?.style,"string"==typeof o&&Ia.includes(o)?o:"architectural"),north_angle:Number.isFinite(e)?(Math.round(e)%360+360)%360:0,camera_preset:Ha(t?.camera_preset),show_labels:!1!==t?.show_labels,show_time_scrubber:!1!==t?.show_time_scrubber,floor_spacing:i,hidden_areas:s&&s.length?s:void 0,rooms:n&&n.length?n:void 0,custom_model_url:r&&ja(r)?r:void 0};var o}function qa(t,e=""){const a=`${t} ${e}`.toLowerCase();return/客厅|起居|会客|大厅|living|lounge|salon|family/.test(a)?"living":/主卧|次卧|卧室|儿童房|客房|睡房|bed|master|guest/.test(a)?"bedroom":/书房|办公|工作|电竞|电脑|study|office|desk|work/.test(a)?"study":/厨房|餐厅|饭厅|餐厨|kitchen|dining|pantry/.test(a)?"kitchen":/卫|浴|洗|厕|bath|toilet|wash|restroom|shower/.test(a)?"bathroom":/阳台|露台|花园|庭院|院子|balcony|patio|terrace|garden/.test(a)?"balcony":/玄关|走廊|过道|门厅|入户|hall|entry|corridor|foyer/.test(a)?"hallway":"living"}function Xa(t){switch(t){case"living":return{w:3.4,h:2.6};case"bedroom":return{w:2.6,h:2.4};case"kitchen":return{w:2.5,h:2.2};case"study":return{w:2.4,h:2.2};case"bathroom":return{w:2,h:2};case"balcony":return{w:3,h:1.5};case"hallway":return{w:2,h:1.8}}}function Ya(t){if(!t.length)return[];if(1===t.length){const e=Xa(t[0].room_type);return[{...t[0],x:0,y:0,w:Math.max(3.6,e.w),h:Math.max(2.8,e.h)}]}const e=t=>"balcony"===t?4:"living"===t?3:"bedroom"===t?2:"study"===t?1:0,a=[...t].sort((t,a)=>e(t.room_type)-e(a.room_type)),i=a.length<=2?1:a.length<=7?2:3,s=Array.from({length:i},()=>[]),n=Math.ceil(a.length/i);a.forEach((t,e)=>{const a=Math.min(i-1,Math.floor(e/n));s[a].push(t)});const r=s.map(t=>t.map(t=>{const e=Xa(t.room_type);return{...t,w:e.w,h:e.h}})),o=Math.max(...r.map(t=>t.reduce((t,e)=>t+e.w,0)),3.6),l=[];let d=0;for(const t of r){if(!t.length)continue;const e=t.reduce((t,e)=>t+e.w,0),a=e>0?o/e:1,i=Math.round(2*Math.max(...t.map(t=>t.h)))/2;let s=0;for(let e=0;e<t.length;e++){const n=t[e],r=e===t.length-1?Math.max(1.5,Math.round(2*(o-s))/2):Math.max(1.5,Math.round(n.w*a*2)/2);l.push({area_id:n.area_id,room_type:n.room_type,hasCovers:n.hasCovers,x:Math.round(2*s)/2,y:Math.round(2*d)/2,w:r,h:i}),s+=r}d+=i}return l}function Ka(t,e){const a=.08,i=i=>{for(const s of e){if(s.area_id===t.area_id)continue;const e=Math.min(t.x+t.w,s.x+s.w)-Math.max(t.x,s.x),n=Math.min(t.y+t.h,s.y+s.h)-Math.max(t.y,s.y);if("south"===i&&Math.abs(t.y+t.h-s.y)<=a&&e>.3)return!0;if("north"===i&&Math.abs(t.y-(s.y+s.h))<=a&&e>.3)return!0;if("east"===i&&Math.abs(t.x+t.w-s.x)<=a&&n>.3)return!0;if("west"===i&&Math.abs(t.x-(s.x+s.w))<=a&&n>.3)return!0}return!1},s=[];for(const t of["south","east","west","north"])i(t)||s.push(t);return s.length?"balcony"===t.room_type?s.slice(0,3):"living"===t.room_type||t.hasCovers?s.slice(0,2):"hallway"===t.room_type&&s.includes("north")?[]:s.slice(0,1):[]}function Ja(t,e){const a=e.attributes||{},i="on"===e.state,s=Number(a.brightness),n=Number.isFinite(s)?Math.max(.05,Math.min(1,s/255)):i?.85:0,r=Array.isArray(a.supported_color_modes)?a.supported_color_modes.map(String):[],o=Number.isFinite(s)||r.some(t=>"onoff"!==t&&"unknown"!==t),l=Number(a.min_color_temp_kelvin),d=Number(a.max_color_temp_kelvin),c=Number(a.color_temp_kelvin)||(Number(a.color_temp)?Math.round(1e6/Number(a.color_temp)):void 0),p=Boolean(c)||r.includes("color_temp");return{entity_id:t,name:String(a.friendly_name||t.replace(/^light\./,"").replace(/_/g," ")),on:i,brightness:i?n:0,rgb:Ca(a),kelvin:c,min_kelvin:Number.isFinite(l)?l:2700,max_kelvin:Number.isFinite(d)?d:6500,supports_brightness:o,supports_color_temp:p}}function Ga(t,e){const a=e.attributes||{},i=Number(a.current_position);let s;return s=Number.isFinite(i)?Math.max(0,Math.min(100,Math.round(i))):"closed"===e.state?0:"closing"===e.state?30:100,{entity_id:t,name:String(a.friendly_name||t.replace(/^cover\./,"").replace(/_/g," ")),position:s,state:String(e.state||"open")}}const Za=/(?:^|[\s._-])(fridge|refrigerator|storage[_-]?zone|freezing[_-]?zone|freezer|flex[_-]?zone|towel|blanket|water[_-]?heater|heater[_-]?pad)(?:$|[\s._-])|(冰箱|冷藏|冷冻|变温|毛巾架|电热毯|水暖毯|浴霸|热水器)/i;function Qa(t,e){const a=String(e.attributes?.friendly_name||"");return!Za.test(`${t} ${a}`)}function ti(t,e){const a=e.attributes||{},i=String(e.state||"off").toLowerCase(),s=!["off","unavailable","unknown","idle"].includes(i),n=a.current_temperature,r=a.temperature,o="number"==typeof n||"string"==typeof n&&""!==n.trim()?Number(n):NaN,l="number"==typeof r||"string"==typeof r&&""!==r.trim()?Number(r):NaN;return{entity_id:t,name:String(a.friendly_name||t.replace(/^climate\./,"").replace(/_/g," ")),mode:i,active:s,current_temp:Number.isFinite(o)?o:void 0,target_temp:Number.isFinite(l)?l:void 0}}function ei(t,e){const a=e.attributes||{},i="on"===e.state,s=Number(a.percentage);return{entity_id:t,name:String(a.friendly_name||t.replace(/^fan\./,"").replace(/_/g," ")),on:i,percentage:Number.isFinite(s)?Math.max(0,Math.min(100,Math.round(s))):i?60:0}}function ai(t,e,a){const i=Z(e),s=Wa(i?.home?.scene_3d),n=it(e),r=new Set(st(e)),o=dt(e),l=gt(t,n),d=new Map,c=new Map,p=new Map,h=new Map,u=new Map,m=(t,e,a)=>{const i=t.get(e)||[];i.push(a),t.set(e,i)},f=!1!==i?.devices?.hide_indicator_lights,g={lights:[],covers:[],climates:[],fans:[]};for(const e of l){const a=ut(t,e.entity_id)||"_default",i=t.states[e.entity_id];if(!i)continue;const s=String(i.attributes?.friendly_name||e.entity_id);if("light"===e.domain){const t=Xe(e.entity_id,i);f&&t||(m(d,a,Ja(e.entity_id,i)),g.lights.push({entity_id:e.entity_id,name:s,area_id:a,state:i.state}))}else if("cover"===e.domain)m(c,a,Ga(e.entity_id,i)),g.covers.push({entity_id:e.entity_id,name:s,area_id:a,state:i.state});else if("climate"===e.domain)Qa(e.entity_id,i)&&(m(p,a,ti(e.entity_id,i)),g.climates.push({entity_id:e.entity_id,name:s,area_id:a,state:i.state}));else if("fan"===e.domain)m(h,a,ei(e.entity_id,i)),g.fans.push({entity_id:e.entity_id,name:s,area_id:a,state:i.state});else if("sensor"===e.domain&&!u.has(a)){const t=i.attributes||{},s=i.state,n="string"==typeof s&&""!==s.trim()?Number(s):NaN;if(Number.isFinite(n)&&j(e.entity_id,t.device_class,t.unit_of_measurement,t.friendly_name)){const e=R(n,t.unit_of_measurement);u.set(a,U(e))}}}const b=Object.values(t.areas||{}).filter(t=>t&&t.area_id&&!r.has(t.area_id)),v=new Map;o.forEach((t,e)=>v.set(t,e)),b.sort((t,e)=>{const a=v.has(t.area_id)?v.get(t.area_id):9999,i=v.has(e.area_id)?v.get(e.area_id):9999;return a!==i?a-i:t.name.localeCompare(e.name)});const y=b.length>0?b:[{area_id:"_default",name:"全屋空间",picture:null,floor_id:null}],_=new Map;for(const t of s.rooms||[])_.set(t.area_id,t);const x=new Set(s.hidden_areas||[]),w=y.map(e=>{const a=e.floor_id?t.floors?.[e.floor_id]:void 0,i=_.get(e.area_id),s=i?.floor??Ua(e.name,e.area_id,a?.level);return{area_id:e.area_id,name:i?.label||e.name,floor:s,hidden:x.has(e.area_id),virtual_hint:Pa(e.name,e.area_id)}}),$=y.filter(t=>!x.has(t.area_id)),k=$.length>0?$:y,A=new Map,M=new Map;for(const e of k){const a=e.floor_id?t.floors?.[e.floor_id]:void 0,i=_.get(e.area_id),s="number"==typeof a?.level&&Number.isFinite(a.level)?a.level:void 0,n=i?.floor??Ua(e.name,e.area_id,s),r=Ra(n,a?.name&&(void 0===s||Math.round(s)===n)?a.name:void 0);A.has(n)||A.set(n,r);const o=M.get(n)||[];o.push(e),M.set(n,o)}const S=[],C=Array.from(M.keys()).sort((t,e)=>t-e);for(const e of C){const a=M.get(e)||[],i=A.get(e)||Ra(e),s=Ya(a.map(t=>{const e=_.get(t.area_id),a=e?.room_type||qa(t.name,t.area_id),i=(c.get(t.area_id)||[]).length>0;return{area_id:t.area_id,room_type:a,hasCovers:i}})).map(t=>{const e=_.get(t.area_id);return e?{...t,room_type:e.room_type||t.room_type,x:e.x,y:e.y,w:e.w,h:e.h}:t});for(const n of s){const r=a.find(t=>t.area_id===n.area_id),o=_.get(n.area_id),l=(e,a,i)=>{if(!e||!e.length)return i;const s=[];for(const i of e){const e=t.states[i];e&&s.push(a(i,e))}return s},m=l(o?.light_entities,Ja,d.get(n.area_id)||[]),f=l(o?.cover_entities,Ga,c.get(n.area_id)||[]),g=l(o?.climate_entities,ti,p.get(n.area_id)||[]),b=l(o?.fan_entities,ei,h.get(n.area_id)||[]),v=void 0!==o?.windows?o.windows:Ka(n,s);S.push({area_id:n.area_id,name:o?.label||r?.name||n.area_id,room_type:n.room_type,floor:o?.floor??e,floor_name:i,x:n.x,y:n.y,w:n.w,h:n.h,windows:v,temp:u.get(n.area_id)||null,lights:m,covers:f,climates:g,fans:b})}}let F=1/0,E=1/0,N=-1/0,z=-1/0;for(const t of S)F=Math.min(F,t.x),E=Math.min(E,t.y),N=Math.max(N,t.x+t.w),z=Math.max(z,t.y+t.h);Number.isFinite(F)||(F=0,E=0,N=4,z=3);const I=!1===i?.header?.weather_scene?"":Ze(t,i?.header?.weather_entity??e.weather_entity),T=t.states[I]?.state||"",B=function(t,e=new Date){const a=t?.states?.["sun.sun"];if(a){const t=Number(a.attributes?.azimuth),e=Number(a.attributes?.elevation);if(Number.isFinite(t)&&Number.isFinite(e))return{source:"sun.sun",azimuth:(t%360+360)%360,elevation:$a(e,-90,90),state:e>=0||"above_horizon"===a.state?"above_horizon":"below_horizon",next_rising:"string"==typeof a.attributes?.next_rising?a.attributes.next_rising:void 0,next_setting:"string"==typeof a.attributes?.next_setting?a.attributes.next_setting:void 0}}const i=Fa(e.getHours()+e.getMinutes()/60);return{source:"clock",azimuth:i.azimuth,elevation:i.elevation,state:i.elevation>=0?"above_horizon":"below_horizon"}}(t),L=C.map(t=>({level:t,name:A.get(t)||Ra(t)}));return{config:s,sun:B,weather_entity:I,weather_condition:["unavailable","unknown"].includes(T)?"":T,floors:L,rooms:S,all_areas:w,available_entities:g,bounds:{minX:F,minY:E,maxX:N,maxY:z,width:Math.max(2,N-F),depth:Math.max(2,z-E)},dark_mode:Boolean(a?.darkMode??t.themes?.darkMode),can_customize:!1!==a?.canCustomize}}class ii extends Ve{constructor(){super(),this.areas=[],this.blueprints=[],this.activeView="home",this.activeAreaId="",this.activeBlueprintId="",this.themeMode="auto",this.fullscreen=!1,this._avatarFailed=!1,this._lastAvatarUrl=null,this._collapsed=!1,this._mobileAreasOpen=!1;try{this._collapsed="true"===localStorage.getItem("hdp_v6_sidebar_collapsed")}catch{}}_renderAreaItem(t){return Vt`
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
          ${t.active_count>0?Vt`<span class="badge tabular">${t.active_count} 开</span>`:null}
          ${t.temp?Vt`<span class="temp tabular">${t.temp}</span>`:null}
        </span>
      </button>
    `}_renderAreaGroups(){const t=new Map;for(const e of this.config?.hdp_config?.home?.scene_3d?.rooms||[])"number"==typeof e.floor&&Number.isFinite(e.floor)&&t.set(e.area_id,Math.round(e.floor));const e=new Map;for(const a of this.areas){const i=this.hass?.areas?.[a.area_id],s=i?.floor_id?this.hass?.floors?.[i.floor_id]:void 0,n=t.get(a.area_id)??Ua(a.area_name,a.area_id,"number"==typeof s?.level?s.level:void 0),r=Ra(n,s?.name&&s.level===n?s.name:void 0),o=e.get(n)||{label:r,items:[]};o.items.push(a),e.set(n,o)}if(e.size<=1)return this.areas.map(t=>this._renderAreaItem(t));const a=Array.from(e.entries()).sort((t,e)=>e[0]-t[0]);return a.map(([,t])=>Vt`
      <div class="nav-label" style="padding:8px 8px 3px;font-size:10px;opacity:0.78;">${t.label}</div>
      ${t.items.map(t=>this._renderAreaItem(t))}
    `)}_emitView(t){this.dispatchEvent(new CustomEvent("hdp-nav",{detail:{view:t},bubbles:!0,composed:!0}))}_emitArea(t){this.dispatchEvent(new CustomEvent("hdp-open-area",{detail:{areaId:t},bubbles:!0,composed:!0}))}_emitTheme(t){this.dispatchEvent(new CustomEvent("hdp-theme-mode",{detail:{mode:t},bubbles:!0,composed:!0}))}_emitFullscreen(){this.dispatchEvent(new CustomEvent("hdp-toggle-fullscreen",{bubbles:!0,composed:!0}))}_toggleCollapse(){this._collapsed=!this._collapsed,this._collapsed?this.setAttribute("data-collapsed","true"):this.removeAttribute("data-collapsed");try{localStorage.setItem("hdp_v6_sidebar_collapsed",String(this._collapsed))}catch{}}connectedCallback(){super.connectedCallback(),this._collapsed&&this.setAttribute("data-collapsed","true")}render(){const a=this.config?.hdp_config?.dashboard?.name||this.config?.title||"我的家",i=fa(this.config?.hdp_config?.dashboard?.avatar_url);return i!==this._lastAvatarUrl&&(this._lastAvatarUrl=i,this._avatarFailed=!1),Vt`
      <aside class="aside" aria-label="主导航">
        <div
          class="brand"
          title="${this.fullscreen?"双击或点击按钮退出全屏":"双击此处或点击按钮切换全屏"}"
          @dblclick=${this._emitFullscreen}
        >
          <div class="avatar">
            ${i&&!this._avatarFailed?Vt`<img src="${i}" alt="${a}" @error=${()=>{this._avatarFailed=!0}} />`:Vt`<span>${ga(a)}</span>`}
          </div>
          <div class="brand-meta">
            <span class="brand-name">${a}</span>
            <span class="brand-sub">${this.fullscreen?"全屏模式 · 双击退出":"智能家居 · 双击全屏"}</span>
          </div>
          <button
            type="button"
            class="collapse-btn"
            aria-label="${this._collapsed?"展开侧边栏":"折叠侧边栏"}"
            title="${this._collapsed?"展开侧边栏":"折叠侧边栏"}"
            @click=${t=>{t.stopPropagation(),this._toggleCollapse()}}
          >${this._collapsed?"»":"«"}</button>
          <button
            type="button"
            class="fs-btn"
            data-active="${this.fullscreen?"true":"false"}"
            aria-label="${this.fullscreen?"退出全屏":"切换全屏"}"
            title="${this.fullscreen?"退出全屏 (Esc)":"切换全屏仪表盘"}"
            @click=${t=>{t.stopPropagation(),this._emitFullscreen()}}
          >
            <span class="icon-svg" style="width:15px;height:15px;">
              ${this.fullscreen?Vt`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg>`:Vt`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>`}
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
          <button type="button" class="nav-item" data-active="${"blueprints"!==this.activeView||this.activeBlueprintId?"false":"true"}" @click=${()=>this._emitView("blueprints")}>
            <span class="nav-left">
              <span class="icon-svg" style="width:17px;height:17px;">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
              </span>
              <span>蓝图${this.blueprints.length?` (${this.blueprints.length})`:""}</span>
            </span>
          </button>
          ${t(this.hass,this.config)?Vt`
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
          `:null}
          ${e(this.hass,this.config)?Vt`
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
          `:null}
        </nav>

        ${this.blueprints.length>0?Vt`
              <div class="nav-label">蓝图页面 (${this.blueprints.length})</div>
              <div style="display:grid;gap:2px;">
                ${this.blueprints.map(t=>Vt`
                  <button
                    type="button"
                    class="nav-item"
                    data-active="${"blueprints"===this.activeView&&this.activeBlueprintId===t.id?"true":"false"}"
                    @click=${()=>this.dispatchEvent(new CustomEvent("hdp-open-blueprint",{detail:{pageId:t.id},bubbles:!0,composed:!0}))}
                  >
                    <span class="nav-left"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${t.name}</span></span>
                  </button>
                `)}
              </div>
            `:null}

        <div class="nav-label">区域 (${this.areas.length})</div>
        <div class="areas-scroll">
          ${this._renderAreaGroups()}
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
        <button type="button" class="m-btn" data-active="${"area"===this.activeView?"true":"false"}" @click=${()=>{this._mobileAreasOpen=!0}}>区域</button>
        <button type="button" class="m-btn" data-active="${"devices"===this.activeView?"true":"false"}" @click=${()=>this._emitView("devices")}>设备</button>
        <button type="button" class="m-btn" data-active="${"blueprints"===this.activeView?"true":"false"}" @click=${()=>this._emitView("blueprints")}>蓝图</button>
        ${e(this.hass,this.config)?Vt`<button type="button" class="m-btn" @click=${()=>this.dispatchEvent(new CustomEvent("hdp-open-settings",{bubbles:!0,composed:!0}))}>设置</button>`:null}
      </nav>

      ${this._mobileAreasOpen?Vt`
            <div class="m-areas-mask" @click=${t=>{t.target===t.currentTarget&&(this._mobileAreasOpen=!1)}}>
              <div class="m-areas-sheet" role="dialog" aria-label="选择区域">
                <div class="m-areas-head">
                  <span>选择区域 (${this.areas.length})</span>
                  <button type="button" class="collapse-btn" aria-label="关闭" @click=${()=>{this._mobileAreasOpen=!1}}>×</button>
                </div>
                <div class="m-areas-grid">
                  ${this.areas.map(t=>Vt`
                    <button
                      type="button"
                      class="nav-item"
                      data-active="${this.activeAreaId===t.area_id?"true":"false"}"
                      @click=${()=>{this._mobileAreasOpen=!1,this._emitArea(t.area_id)}}
                    >
                      <span class="area-name">${t.area_name}</span>
                      ${t.temp?Vt`<span class="temp tabular">${t.temp}</span>`:null}
                    </button>
                  `)}
                </div>
              </div>
            </div>
          `:null}
    `}}function si(t,e){const a=new Map,i=gt(t,it(e||{}));for(const e of i){if("sensor"!==e.domain)continue;const i=t.states[e.entity_id]?.attributes||{},s=i.device_class,n=i.unit_of_measurement;if(!("power"===s||"W"===n||"kW"===n))continue;if(""===e.state.trim())continue;const r=Number(e.state);if(!Number.isFinite(r)||r<0)continue;const o="kW"===n?1e3*r:r;if(!Number.isFinite(o))continue;const l=e.area_id||i.area_id||"unknown",d=e.area_name||t.areas[l]?.name||l;a.has(l)||a.set(l,{watts:0,count:0,name:d});const c=a.get(l);c.watts+=o,c.count+=1}if(0===a.size)return{total_watts:0,total_display:"-- W",rooms:[],has_data:!1};let s=0;for(const[,t]of a)s+=t.watts;const n=[];for(const[t,e]of a){const a=s>0?Math.round(e.watts/s*100):0;n.push({area_id:t,area_name:e.name,watts:e.watts,display:ni(e.watts),percent:a,entity_count:e.count})}return n.sort((t,e)=>e.watts-t.watts),{total_watts:s,total_display:ni(s),rooms:n,has_data:!0}}function ni(t){return t>=1e3?`${(t/1e3).toFixed(1)} kW`:`${Math.round(t)} W`}ii.properties={hass:{attribute:!1},config:{attribute:!1},areas:{attribute:!1},blueprints:{attribute:!1},activeView:{type:String},activeAreaId:{type:String},activeBlueprintId:{type:String},themeMode:{type:String},fullscreen:{type:Boolean},_avatarFailed:{state:!0},_collapsed:{state:!0},_mobileAreasOpen:{state:!0}},ii.styles=[ma,Ae`
      :host {
        display: block;
        width: 248px;
        flex-shrink: 0;
        align-self: stretch;
        transition: width 0.2s var(--hdp-ease);
      }

      :host([data-collapsed="true"]) {
        width: 72px;
      }

      :host([data-collapsed="true"]) .brand {
        justify-content: center;
        padding: 6px 0 12px;
      }

      :host([data-collapsed="true"]) .brand-meta,
      :host([data-collapsed="true"]) .nav-label,
      :host([data-collapsed="true"]) .areas-scroll,
      :host([data-collapsed="true"]) .footer,
      :host([data-collapsed="true"]) .nav-item .nav-left > span:last-child,
      :host([data-collapsed="true"]) .fs-btn {
        display: none;
      }

      :host([data-collapsed="true"]) .nav-item {
        justify-content: center;
        padding: 10px 0;
      }

      .collapse-btn {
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
        font-size: 13px;
        line-height: 1;
      }
      .collapse-btn:hover {
        background: var(--hdp-surface-tile-hover);
        color: var(--hdp-text);
      }

      .m-areas-mask {
        position: fixed;
        inset: 0;
        z-index: 60;
        background: rgba(6, 10, 20, 0.54);
        backdrop-filter: blur(8px);
        display: flex;
        align-items: flex-end;
        pointer-events: auto;
      }
      .m-areas-sheet {
        width: 100%;
        max-height: 70vh;
        overflow-y: auto;
        border-radius: 22px 22px 0 0;
        background: var(--hdp-surface-card-strong);
        border-top: 1px solid var(--hdp-border-strong);
        padding: 16px 16px 26px;
        display: grid;
        gap: 8px;
      }
      .m-areas-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 15px;
        font-weight: 700;
        color: var(--hdp-text);
        padding-bottom: 6px;
        border-bottom: 1px solid var(--hdp-border);
      }
      .m-areas-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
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
    `],customElements.get("hdp-sidebar")||customElements.define("hdp-sidebar",ii);class ri extends Ve{constructor(){super(...arguments),this.themeMode="dark",this._nowMs=Date.now(),this._avatarFailed=!1,this._lastAvatarUrl=null,this._clockTimer=null}connectedCallback(){super.connectedCallback(),this._nowMs=Date.now(),this._clockTimer=window.setInterval(()=>{this._nowMs=Date.now()},3e4)}disconnectedCallback(){super.disconnectedCallback(),null!==this._clockTimer&&(window.clearInterval(this._clockTimer),this._clockTimer=null)}setConfig(t){this.config=t}getCardSize(){return 3}_getActiveLightIds(){if(!this.hass)return[];const t=this.config||{},e=!1!==t.hdp_config?.devices?.hide_indicator_lights;return gt(this.hass,it(t)).filter(t=>"light"===t.domain&&"on"===t.state).filter(t=>!e||!Xe(t.entity_id,this.hass?.states?.[t.entity_id])).map(t=>t.entity_id)}_turnOffAllLights(){const t=this.hass;if(!t?.callService)return;const e=this._getActiveLightIds();e.length&&t.callService("light","turn_off",{entity_id:e})}render(){const t=new Date(this._nowMs),e=!1!==this.config?.hdp_config?.header?.show_time,a=this.config?.hdp_config?.dashboard?.name||this.config?.title||"我的家",i=fa(this.config?.hdp_config?.dashboard?.avatar_url);i!==this._lastAvatarUrl&&(this._lastAvatarUrl=i,this._avatarFailed=!1);const s=this.hass?Ke(this.hass,this.config):null,n=this.hass?si(this.hass,this.config):null,r=this._getActiveLightIds().length;return Vt`
      <section
        class="hero"
        data-theme="${this.themeMode}"
        title="双击切换全屏仪表盘"
        @dblclick=${()=>this.dispatchEvent(new CustomEvent("hdp-toggle-fullscreen",{bubbles:!0,composed:!0}))}
      >
        <div class="inner">
          <div class="left">
            <div class="date-row">
              ${e?Vt`<span>${function(t=new Date){return`${t.getMonth()+1}月${t.getDate()}日 ${["周日","周一","周二","周三","周四","周五","周六"][t.getDay()]}`}(t)}</span>`:null}
              ${s?.has_data?Vt`${e?Vt`<span class="dot-sep"></span>`:null}<span class="tabular">室内 ${s.avg_temp} · ${s.avg_humidity}</span>`:null}
            </div>
            <h1 class="greeting">
              ${function(t=new Date){const e=t.getHours();return e<5?"夜深了":e<9?"早上好":e<12?"上午好":e<14?"中午好":e<18?"下午好":e<22?"晚上好":"夜深了"}(t)}<span>，${a}</span>
            </h1>
            <div class="chips">
              ${n?.has_data?Vt`
                    <span class="pill tabular">
                      <span style="color:#FBBF24;">⚡</span>
                      <span>实时 ${n.total_display}</span>
                    </span>
                  `:null}
              ${r>0?Vt`
                    <button
                      type="button"
                      class="pill pill-btn tabular"
                      @click=${this._turnOffAllLights}
                      title="关闭全部已开启灯光"
                    >
                      <span class="pill-dot"></span>
                      <span>${r} 盏灯开启 · 一键全关</span>
                    </button>
                  `:Vt`<span class="pill" style="opacity:.8;">全屋灯光已关闭</span>`}
            </div>
          </div>

          <div class="right">
            <div class="hero-top-right">
              ${e?Vt`<div class="clock tabular">${function(t=new Date){return`${String(t.getHours()).padStart(2,"0")}:${String(t.getMinutes()).padStart(2,"0")}`}(t)}</div>`:null}
              <div class="avatar-wrap" aria-label="${a}">
                ${i&&!this._avatarFailed?Vt`<img src="${i}" alt="${a}" @error=${()=>{this._avatarFailed=!0}} />`:Vt`<span>${ga(a)}</span>`}
              </div>
            </div>
          </div>
        </div>
      </section>
    `}}ri.properties={hass:{attribute:!1},config:{attribute:!1},themeMode:{type:String},_nowMs:{state:!0},_avatarFailed:{state:!0}},ri.styles=[ma,Ae`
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

      :host { height: 100%; container-type: inline-size; }
      .hero { box-sizing: border-box; display: grid; align-content: center; height: 100%; }
      @container (max-width: 645px) {
        .avatar-wrap { display: none; }
        .hero { padding: 20px; }
        .clock { font-size: 35px; }
      }
      @container (max-width: 510px) {
        .hero {
          padding: 17px 16px;
          grid-template-columns: minmax(0, 1fr) auto;
          align-items: center;
          row-gap: 7px;
        }
        .inner, .left { display: contents; }
        .date-row, .chips { grid-column: 1/3; }
        .date-row { grid-row: 1; font-size: 11.5px; gap: 7px; }
        .greeting { grid-row: 2; grid-column: 1; font-size: clamp(20px, 6vw, 25px); overflow-wrap: anywhere; }
        .right { grid-row: 2; grid-column: 2; width: auto; }
        .clock { font-size: 26px; }
        .chips { grid-row: 3; gap: 6px; }
        .pill { font-size: 11px; padding: 5px 8px; }
        .hero > * { position: relative; }
        .hero::before, .hero::after { display: none; }
      }
      @container (max-width: 320px) {
        .pill { font-size: 10px; padding: 5px 6px; }
        .date-row { font-size: 10.5px; }
        .clock { font-size: 22px; }
      }
    `],customElements.get("hdp-welcome-card")||customElements.define("hdp-welcome-card",ri);const oi=Ae`
  .weather {
    min-height: 83px;
    padding: 13px 18px;
    border-radius: 20px;
    grid-template-columns: auto 1fr;
    column-gap: 18px;
    align-content: center;
    row-gap: 3px;
  }
  .weather .vista {
    width: 240px;
    left: auto;
    right: 0;
  }
  .now {
    grid-column: 1;
    grid-row: 1/3;
    gap: 11px;
  }
  .now strong {
    font-size: 39px;
  }
  .place {
    grid-column: 2;
    grid-row: 1;
    font-size: 13px;
  }
  .rain {
    grid-column: 2;
    grid-row: 2;
    font-size: 12px;
  }
  .arr {
    top: calc(50% - 13px);
    background: #182b4480;
  }
`,li=Ae`
  :host {
    display: block;
    min-width: 0;
  }
  .place {
    max-width: calc(100% - 28px);
    min-width: 0;
  }
  .place span,
  header span,
  .rain span {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .rain {
    min-width: 0;
    max-width: 100%;
  }
  .desc b {
    max-width: 7em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .weather {
    grid-template-columns: minmax(0, 1fr);
    gap: 6px;
    text-shadow: 0 1px 4px #15294580;
  }
  .night {
    filter: brightness(0.64) saturate(0.85);
  }
  .dusk {
    filter: hue-rotate(23deg) saturate(1.25);
  }
  .wet {
    filter: grayscale(0.55) brightness(0.83);
  }
  @media (prefers-reduced-motion: no-preference) {
    .move .cloud {
      animation: drift 12s ease-in-out infinite alternate;
    }
    .move .drops {
      animation: fall 1.3s linear infinite;
    }
    .move .snow {
      animation: fall 4s linear infinite;
    }
  }
  @keyframes drift {
    to {
      transform: translateX(18px);
    }
  }
  @keyframes fall {
    from {
      transform: translateY(-14px);
      opacity: 0;
    }
    50% {
      opacity: 1;
    }
    to {
      transform: translateY(28px);
      opacity: 0;
    }
  }
  .weather {
    box-sizing: border-box;
    display: grid;
    position: relative;
    width: 100%;
    height: 100%;
    min-width: 0;
    padding: 17px 22px;
    overflow: hidden;
    align-content: space-between;
    align-items: center;
    justify-items: start;
    isolation: isolate;
    border-radius: calc(var(--hdp-radius) + 4px);
    border: 1px solid #ffffff2b;
    background: #1b345d;
    color: #fff;
    text-align: left;
    cursor: pointer;
    font-family: inherit;
    box-shadow: var(--hdp-shadow-card);
    font-variant-numeric: tabular-nums;
  }
  .weather:hover {
    border-color: #c2dcff99;
  }
  .weather:focus-visible {
    outline: 3px solid #80baff;
    outline-offset: 2px;
  }
  .weather .vista {
    position: absolute;
    inset: 0;
    height: 100%;
    width: 100%;
    z-index: -1;
  }
  .place,
  .now,
  .desc,
  .rain,
  .arr,
  dialog header,
  dialog .obs,
  dialog .tip {
    display: flex;
    align-items: center;
  }
  .place {
    font-size: 14px;
    gap: 5px;
    font-weight: 600;
  }
  .place svg {
    width: 16px;
  }
  .now {
    gap: 15px;
  }
  .now strong {
    font-size: 54px;
    letter-spacing: -0.055em;
    line-height: 1.02;
    font-weight: 570;
  }
  .now strong span {
    font-size: 0.76em;
    vertical-align: top;
    position: relative;
    top: 1px;
  }
  .desc {
    flex-direction: column;
    align-items: start;
    font-size: 13px;
    line-height: 1.5;
    gap: 2px;
    color: #f3f8ff;
  }
  .desc b {
    font-size: 16px;
    font-weight: 560;
    color: white;
  }
  .rain {
    font-size: 12.5px;
    gap: 6px;
    color: #f3f8ff;
    font-weight: 500;
    white-space: nowrap;
  }
  .rain > svg {
    width: 15px;
    color: #9fdaff;
  }
  .arr {
    position: absolute;
    right: 13px;
    top: 12px;
    width: 26px;
    height: 26px;
    justify-content: center;
    border-radius: 50%;
    background: #22345840;
  }
  .arr svg {
    width: 16px;
  }
  @container (width > 920px) {
    :host([layout='compact']) {
      ${oi}
    }
    :host([layout='floating']) {
      .weather {
        padding: 12px 16px;
        border-radius: 18px;
      }
      .rain,
      .place {
        display: none;
      }
      .now {
        gap: 9px;
      }
      .now strong {
        font-size: 32px;
      }
      .desc b {
        font-size: 14px;
      }
      .desc {
        font-size: 11px;
      }
      .arr {
        right: 3px;
        top: 3px;
        width: 20px;
        height: 20px;
      }
      .vista {
        opacity: 0.56;
      }
    }
  }
  @container (max-width:920px) {
    ${oi}
  }
  @container (max-width:570px) {
    .weather {
      padding: 12px 15px;
      min-height: 92px;
      row-gap: 6px;
      column-gap: 12px;
    }
    .weather .vista {
      width: 183px;
      opacity: 1;
    }
    .now {
      grid-row: 1;
      gap: 8px;
    }
    .now strong {
      font-size: 36px;
    }
    .desc {
      font-size: 11px;
      gap: 0;
    }
    .desc b {
      font-size: 14px;
    }
    .place {
      gap: 2px;
      font-size: 12px;
    }
    .place svg {
      width: 13px;
    }
    .rain {
      grid-column: 1/3;
      font-size: 11.5px;
      gap: 4px;
      text-shadow: 0 1px 3px #1c2c4a;
    }
    .arr {
      right: 8px;
      top: 9px;
      width: 20px;
      height: 20px;
    }
  }
  @container (max-width:340px) {
    .weather .vista {
      width: 133px;
    }
    .weather {
      padding-inline: 12px;
      column-gap: 8px;
    }
    .rain {
      font-size: 11px;
    }
  }
  dialog {
    box-sizing: border-box;
    border-radius: 26px;
    background: var(--hdp-surface-card-strong, #18243a);
    backdrop-filter: blur(38px);
    color: var(--hdp-text);
    padding: 24px 26px;
    border: 1px solid var(--hdp-border-strong);
    width: min(490px, 95vw);
    max-width: 100vw;
    max-height: 92dvh;
    box-shadow: 0 30px 120px #0006;
    font-family: inherit;
    font-size: 14px;
    line-height: 1.5;
    font-variant-numeric: tabular-nums;
    overscroll-behavior: contain;
  }
  dialog::backdrop {
    background: #0209148f;
    backdrop-filter: blur(5px);
  }
  dialog header {
    gap: 6px;
    font-size: 17px;
    font-weight: 650;
  }
  dialog header small {
    font-size: 11px;
    font-weight: 500;
    color: var(--hdp-text-secondary);
    margin-left: 6px;
  }
  dialog header button {
    border: none;
    color: inherit;
    display: grid;
    place-items: center;
    margin-left: auto;
    background: var(--hdp-border);
    border-radius: 50%;
    width: 34px;
    height: 34px;
    cursor: pointer;
  }
  .obs {
    flex-wrap: wrap;
    gap: 12px;
    font-size: 14px;
    padding: 13px 0;
  }
  .obs b {
    font-size: 40px;
    letter-spacing: -2px;
    font-weight: 570;
    line-height: 1.2;
  }
  .obs span {
    font-size: 12px;
    color: var(--hdp-text-secondary);
  }
  .tip {
    gap: 7px;
    padding: 12px;
    border-radius: 12px;
    font-size: 13px;
    background: #649fff22;
  }
  dialog h3 {
    font-size: 14px;
    margin: 22px 0 10px;
  }
  .hours {
    display: flex;
    overflow: auto;
    gap: 5px;
    scrollbar-width: thin;
    padding: 0 0 8px;
    scrollbar-color: var(--hdp-border-strong) transparent;
  }
  .hours div {
    display: grid;
    justify-items: center;
    align-items: center;
    flex: 0 0 52px;
    gap: 7px;
    font-size: 12px;
    background: var(--hdp-border);
    padding: 11px 0;
    border-radius: 12px;
    color: var(--hdp-text-secondary);
  }
  .hours b {
    font-size: 14px;
    color: var(--hdp-text);
  }
  .hours em {
    font-size: 11px;
    color: var(--hdp-primary);
    font-weight: 650;
    filter: brightness(1.28);
    font-style: normal;
  }
  .hours svg,
  .days svg {
    display: block;
    color: #aac1dc;
    width: 23px;
    height: 23px;
  }
  .days div {
    display: grid;
    grid-template-columns: 1fr 1.4fr 0.6fr 2fr 0.6fr;
    gap: 10px;
    align-items: center;
    border-top: 1px solid var(--hdp-border);
    padding: 10px 0;
    font-size: 13px;
  }
  .days div span:nth-child(2) {
    display: flex;
    gap: 7px;
    align-items: center;
  }
  .days small {
    font-size: 13px;
    text-align: right;
    color: var(--hdp-text-secondary);
  }
  .days b {
    font-weight: 550;
  }
  .bar {
    position: relative;
    height: 5px;
    border-radius: 3px;
    background: var(--hdp-border-strong);
  }
  .bar i {
    position: absolute;
    height: 100%;
    border-radius: 4px;
    background: linear-gradient(90deg, #77bfff, #ffcd7a);
  }
  @media (max-width: 620px) {
    dialog {
      margin: auto 0 0;
      width: 100%;
      padding: 18px 16px 26px;
      border-radius: 24px 24px 0 0;
    }
    .obs {
      gap: 9px;
      flex-wrap: wrap;
    }
    .obs b {
      font-size: 32px;
    }
    .obs span {
      font-size: 11px;
    }
    .tip {
      font-size: 12px;
    }
    .days div {
      gap: 7px;
    }
  }

  .days div {
    grid-template-columns: 3.2em minmax(5em, 1.6fr) 2.4em minmax(1em, 2fr) 2.4em;
  }
  .days b {
    text-align: right;
  }
  .days span:nth-child(2) {
    overflow: hidden;
    white-space: nowrap;
  }
  .place svg,
  header svg,
  .days svg,
  .rain svg {
    flex-shrink: 0;
  }
  .hours span {
    height: 23px;
  }
  .hours span[title='晴'] svg {
    color: #ffc56a;
  }
  .obs span {
    white-space: nowrap;
  }
  .empty {
    color: var(--hdp-text-secondary);
  }
  @container (max-width:400px) {
    .weather {
      grid-template-columns: auto minmax(0, 1fr);
    }
    .desc b {
      max-width: 4em;
    }
    .place {
      max-width: calc(100% - 14px);
    }
  }
`;let di=class extends de{constructor(t){if(super(t),this.it=qt,t.type!==oe)throw Error(this.constructor.directiveName+"() can only be used in child bindings")}render(t){if(t===qt||null==t)return this._t=void 0,this.it=t;if(t===Wt)return t;if("string"!=typeof t)throw Error(this.constructor.directiveName+"() called with a non-string value");if(t===this.it)return this._t;this.it=t;const e=[t];return e.raw=e,this._t={_$litType$:this.constructor.resultType,strings:e,values:[]}}};di.directiveName="unsafeHTML",di.resultType=1;const ci=le(di);function pi(t){if("number"!=typeof t&&"string"!=typeof t||!String(t).trim())return;const e=Number(t);return Number.isFinite(e)?e:void 0}function hi(t,e){const a=R(t,e);return Number.isFinite(a)?Math.round(a):void 0}function ui(t){const e=pi(t);return void 0===e?"string"==typeof t?t:"":["北","东北","东","东南","南","西南","西","西北"][Math.round((e%360+360)%360/45)%8]+"风"}function mi(t){function e(e,a){try{return new Intl.DateTimeFormat(e,{...a,timeZone:t})}catch{return new Intl.DateTimeFormat(e,a)}}const a=e("sv-SE",{year:"numeric",month:"2-digit",day:"2-digit"}),i=e("zh-CN",{hour:"2-digit",minute:"2-digit",hourCycle:"h23"}),s=e("zh-CN",{weekday:"short"});return{date:t=>a.format(t),time:t=>i.format(t),weekday:t=>s.format(t)}}function fi(t,e,a,i,s=Date.now()){if(!Array.isArray(t))return[];const n=i.date(s),r="hourly"===e,o=[],l=new Set;for(const e of t){if("string"!=typeof e?.datetime)continue;const t=Date.parse(e.datetime);if(!Number.isFinite(t))continue;const d=!r&&/^\d{4}-\d\d-\d\d$/.test(e.datetime),c=d?e.datetime:i.date(t);if(r?t<s:c<n||l.has(c))continue;const p=hi(e.temperature,a),h=hi(e.templow,a),u="string"==typeof e.condition?e.condition:"",m=pi(e.precipitation_probability),f=void 0!==m&&m>=0&&m<=100?m:void 0;if(void 0===p&&void 0===h&&!u&&void 0===f)continue;const g=r?i.time(t):c===n?"今天":d?c.slice(5):i.weekday(t);if(o.push({day:c,label:g,condition:u,high:p,low:h,probability:f,today:c===n}),l.add(c),o.length===(r?12:5))break}return o}const gi=Vt`<svg
  aria-hidden="true"
  width="18"
  height="18"
  fill="none"
  stroke="currentColor"
  stroke-width="1.8"
  stroke-linecap="round"
  stroke-linejoin="round"
  viewBox="0 0 24 24"
>
  <path d="M12 22S4.5 14 4.5 9.8a7.5 7.5 0 1115 0C19.5 14 12 22 12 22Z" />
  <circle cx="12" cy="9.6" r="2.7" />
</svg>`,bi=Vt`<svg
  aria-hidden="true"
  width="18"
  height="18"
  fill="none"
  stroke="currentColor"
  stroke-width="1.8"
  stroke-linecap="round"
  stroke-linejoin="round"
  viewBox="0 0 24 24"
>
  <path d="m9 5 7 7-7 7" />
</svg>`,vi=Vt`<svg
  aria-hidden="true"
  width="18"
  height="18"
  fill="none"
  stroke="currentColor"
  stroke-width="1.8"
  stroke-linecap="round"
  stroke-linejoin="round"
  viewBox="0 0 24 24"
>
  <path d="M12 2C10 6 5.3 10.4 5.3 14.5a6.7 6.7 0 0 0 13.4 0C18.7 10.4 14 6 12 2z" />
  <path d="M8.5 14.8q.3 2.6 2.5 3.1" />
</svg>`,yi=Vt`<svg
  aria-hidden="true"
  width="18"
  height="18"
  fill="none"
  stroke="currentColor"
  stroke-width="1.8"
  stroke-linecap="round"
  stroke-linejoin="round"
  viewBox="0 0 24 24"
>
  <path d="M5 5l14 14M19 5 5 19" />
</svg>`;class _i extends Ve{constructor(){super(...arguments),this.entityId="",this.motion=!0,this._open=!1,this._forecasts={},this._key="",this._cleanup=[],this._clock=mi()}_landscape(t){const e=this.hass?.states["sun.sun"],a=pi(e?.attributes.elevation),i="clear-night"===t||"below_horizon"===e?.state,s=!i&&void 0!==a&&a<10,n="sunny"===t||"clear-night"===t,r=/rainy|pouring/.test(t),o=/snowy|hail/.test(t),l=r||o||["cloudy","lightning","fog","unknown","unavailable"].includes(t);return Vt`<svg
      aria-hidden="true"
      class="vista ${i?"night":l?"wet":s?"dusk":""}"
      viewBox="0 0 400 176"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="sky" x2=".2" y2="1">
          <stop stop-color="#476eac" />
          <stop offset=".5" stop-color="${i?"#364582":s?"#e7978d":"#74abd6"}" />
          <stop offset=".82" stop-color="${i?"#786c99":"#f4ccb0"}" />
          <stop offset="1" stop-color="#b79db5" />
        </linearGradient>
        <radialGradient id="haze">
          <stop stop-color="#fff8d4" />
          <stop offset=".38" stop-color="#ffdfaa" stop-opacity=".6" />
          <stop offset="1" stop-color="#ffcb88" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="tint">
          <stop stop-color="#1b345d" />
          <stop offset=".4" stop-color="#223d68" stop-opacity=".8" />
          <stop offset=".76" stop-color="#223d68" stop-opacity="0" />
        </linearGradient>
        <linearGradient id="cloud" x2="0" y2="1">
          <stop stop-color="#fffafa" />
          <stop offset="1" stop-color="#c5d8f3" />
        </linearGradient>
        <linearGradient id="base" x2="0" y2="1">
          <stop stop-color="#425d91" />
          <stop offset="1" stop-color="#203156" />
        </linearGradient>
      </defs>
      <path fill="url(#sky)" d="M0 0H400V176H0z" />
      <g style="display:${l?"none":"inline"}">
        <g style="display:${i?"none":"inline"}" transform="translate(0 ${s?32:0})">
          <circle fill="url(#haze)" cx="310" cy="62" r="86" />
          <circle fill="#ffdc85" cx="310" cy="62" r="26" />
          <circle fill="#fff3ca" cx="310" cy="62" r="24" />
        </g>
        <g style="display:${i?"inline":"none"}" fill="#fffbd4">
          <path d="M306 36a23 23 0 1 0 27 29a22 22 0 0 1-27-29" />
          <circle cx="246" cy="40" r="2" />
          <circle cx="369" cy="25" r="1.6" />
          <circle cx="286" cy="16" r="1.3" />
          <circle cx="192" cy="26" r="1.9" />
        </g>
      </g>
      <path
        fill="#fff"
        opacity=".49"
        d="M334 54q7-5 15-5q9-11 22-7 8-11 29-10v22zM172 36q6-5 16-5 12-12 24-1 16-2 25 6z"
      />
      <path
        class="cloud"
        style="display:${n?"none":"inline"}"
        fill="url(#cloud)"
        opacity=".9"
        d="M221 89q7-5 17-6 4-7 16-6 7-18 22-13 19-22 37 5 12-3 20 7 16-2 25 5 8-1 26 8Z"
      />
      <path
        class="drops"
        style="display:${r?"inline":"none"}"
        stroke="#c8efff"
        stroke-width="2.5"
        stroke-linecap="round"
        d="M256 94l-4 9m29-8-5 9m29-11-5 9m31-6-4 9m28-13-5 9"
      />
      <path
        class="snow"
        style="display:${o?"inline":"none"}"
        stroke="white"
        stroke-width="5"
        stroke-linecap="round"
        d="M255 91h0m22 8h0m21-6h0m27 2h0m22-7h0"
      />
      <path
        fill="#788fbb"
        d="M0 129L165 118 194 107 221 111 248 99 282 106 319 94 335 99 351 91 380 85 400 77V176H0Z"
      />
      <path
        fill="#5876a7"
        d="M0 176V123L180 126 216 118 235 107 254 110 288 122 312 116 337 112 364 99 383 97 400 92V176Z"
      />
      <path
        fill="url(#base)"
        d="M0 125L159 135 222 126 273 139 312 130 331 121 346 118 365 113 379 112 400 103V176H0Z"
      />
      <path fill="#1b2e51" d="M0 176V124L121 130Q160 131 218 148T320 153Q350 140 400 134V176Z" />
      <path fill="url(#tint)" d="M0 0H400V176H0z" />
    </svg>`}connectedCallback(){super.connectedCallback(),this.requestUpdate()}disconnectedCallback(){this._release(),super.disconnectedCallback()}shouldUpdate(t){if(1!==t.size||!t.has("hass"))return!0;const e=t.get("hass");return e?.connection!==this.hass?.connection||e?.config!==this.hass?.config||e?.states[this.entityId]!==this.hass?.states[this.entityId]||e?.states["sun.sun"]!==this.hass?.states["sun.sun"]}_release(){this._key="",this._connection=void 0;const t=this._cleanup;this._cleanup=[],t.forEach(t=>t())}willUpdate(){const t=this.hass?.config?.time_zone;if(t!==this._zone&&(this._zone=t,this._clock=mi(t)),!this.isConnected)return;const e=this.hass?.states[this.entityId],a=this.hass?.connection,i=!e||["unknown","unavailable"].includes(e.state)?0:3&Number(e.attributes.supported_features),s=this.entityId+":"+i;s===this._key&&a===this._connection||(this._release(),this._forecasts={},this._key=s,this._connection=a,a?.subscribeMessage&&(1&i&&this._subscribe(a,"daily"),2&i&&this._subscribe(a,"hourly")))}async _subscribe(t,e){const a=this._cleanup;try{const i=await t.subscribeMessage(t=>{a===this._cleanup&&(this._forecasts={...this._forecasts,[e]:t?.forecast})},{type:"weather/subscribe_forecast",forecast_type:e,entity_id:this.entityId});a===this._cleanup?a.push(i):i()}catch{a===this._cleanup&&(this._forecasts={...this._forecasts,[e]:null})}}_icon(t){const e=Qe(t.condition);return Vt`<span title=${e} aria-label=${e}
      >${t.condition?ci(function(t){const e="currentColor";switch(t){case"sunny":case"clear-night":return`<svg viewBox="0 0 24 24" fill="${e}"><circle cx="12" cy="12" r="5"/><g stroke="${e}" stroke-width="2"><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/></g></svg>`;case"cloudy":case"partlycloudy":return`<svg viewBox="0 0 24 24" fill="${e}"><path d="M19 15h1c1.1 0 2-.9 2-2s-.9-2-2-2h-.5C19 8.8 16.8 7 14 7c-2 0-3.7 1-4.7 2.5C8.5 9.2 7.8 9 7 9 4.8 9 3 10.8 3 13s1.8 4 4 4h12c1.1 0 2-.9 2-2s-.9-2-2-2z" opacity="0.7"/></svg>`;case"rainy":case"pouring":case"lightning-rainy":return`<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2"><path d="M16 13V7a4 4 0 0 0-8 0v6"/><path d="M8 17l-2 4M12 17l-2 4M16 17l-2 4"/></svg>`;case"snowy":case"snowy-rainy":return`<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2"><path d="M16 13V7a4 4 0 0 0-8 0v6"/><circle cx="8" cy="19" r="1" fill="${e}"/><circle cx="12" cy="21" r="1" fill="${e}"/><circle cx="16" cy="19" r="1" fill="${e}"/></svg>`;default:return`<svg viewBox="0 0 24 24" fill="none" stroke="${e}" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M8 12h8"/></svg>`}}(t.condition)):"–"}</span
    >`}_days(t){const e=t.flatMap(t=>[t.low,t.high]).filter(t=>void 0!==t),a=Math.min(...e),i=Math.max(1,Math.max(...e)-a);return Vt`<h3>每日预报</h3>
      <div class="days">
        ${t.map(t=>Vt` <div>
              <span>${t.label}</span><span>${this._icon(t)}${Qe(t.condition)}</span>
              <small>${void 0===t.low?"–":t.low+"°"}</small>
              <span class="bar"
                >${void 0!==t.low&&void 0!==t.high?Vt`<i
                        style="left:${(t.low-a)/i*100}%;width:${Math.max(0,t.high-t.low)/i*100}%"
                      ></i>`:null}</span
              >
              <b>${void 0===t.high?"–":t.high+"°"}</b>
            </div>`)}
      </div>`}render(){const t=this.hass?.states[this.entityId];if(!t)return null;const e=t.attributes,a=String(e.friendly_name||this.hass?.config?.location_name||"室外天气"),i=!["unknown","unavailable"].includes(t.state),s=i?Qe(t.state):"暂无数据",n=e.temperature_unit||e.unit_of_measurement||e.unit,r=i?hi(e.temperature,n):void 0,o=hi(e.apparent_temperature,n),l=pi(e.humidity),d=pi(e.wind_speed),c=pi(e.uv_index),p=this.hass?.states["sun.sun"]?.attributes,h=Date.parse(String(p?.next_rising)),u=Date.parse(String(p?.next_setting)),m=i?[void 0!==o&&`体感 ${o}°`,void 0!==l&&`湿度 ${l}%`,void 0!==d&&`${ui(e.wind_bearing)||"风速"} ${d} ${e.wind_speed_unit||""}`,void 0!==c&&`紫外线指数 ${c}`,Number.isFinite(h)&&`下次日出 ${this._clock.time(h)}`,Number.isFinite(u)&&`下次日落 ${this._clock.time(u)}`].filter(Boolean):[],f=Date.now(),g=fi(this._forecasts.hourly,"hourly",n,this._clock,f),b=fi(this._forecasts.daily,"daily",n,this._clock,f),v=b.find(t=>t.today),y=function(t){const e=t.find(t=>/^(rainy|pouring|lightning-rainy|snowy-rainy|hail)$/.test(t.condition)||(t.probability??0)>=60);if(!e)return"";const a=/^(rainy|pouring|lightning-rainy|snowy-rainy|hail)$/.test(e.condition)?Qe(e.condition):"可能降水";return`${e.today?"":e.day.slice(5)+" "}${e.label} ${a}${void 0===e.probability?"":" · 降水概率 "+e.probability+"%"}`}(g),_=void 0===r?"–":r+"°";return Vt` <button
        type="button"
        class="weather ${this.motion?"move":""}"
        aria-haspopup="dialog"
        aria-label="${a}，${_} ${s}，查看天气详情"
        @click=${()=>{this._open=!0,this.renderRoot.querySelector("dialog")?.showModal()}}
      >
        ${this._landscape(t.state)}
        <span class="place">${gi}<span>${a}</span></span>
        <span class="now"
          ><strong>${r??"–"}<span>${void 0===r?"":"°"}</span></strong>
          <span class="desc"
            ><b>${s}</b
            ><span
              >${void 0!==v?.low&&void 0!==v.high?`${v.low}° – ${v.high}°`:"室外天气"}</span
            ></span
          ></span
        >
        <span class="rain"
          >${y?vi:null}<span
            >${y||m.slice(0,2).join(" · ")||(i?"查看天气详情":"等待天气实体恢复")}</span
          ></span
        >
        <span class="arr">${bi}</span>
      </button>
      <dialog
        aria-label="天气详情"
        @close=${()=>{this._open=!1}}
        @click=${t=>{const e=t.currentTarget;if(t.target!==e)return;const a=e.getBoundingClientRect();(t.clientX<a.left||t.clientX>a.right||t.clientY<a.top||t.clientY>a.bottom)&&e.close()}}
      >
        <header>
          ${gi}<span>${a} · 室外天气</span>
          <button
            type="button"
            aria-label="关闭天气详情"
            @click=${()=>this.renderRoot.querySelector("dialog")?.close()}
          >
            ${yi}
          </button>
        </header>
        ${this._open?Vt`
                <div class="obs">
                  <b>${_}</b> ${s} ${m.map(t=>Vt`<span>${t}</span>`)}
                </div>
                ${y?Vt`<div class="tip">${vi} ${y}，出门记得带伞。</div>`:null}
                ${g.length?Vt`<h3>逐小时预报</h3>
                        <div class="hours" tabindex="0">
                          ${g.map(t=>Vt`<div>
                                ${t.label}${this._icon(t)}
                                <b>${void 0===t.high?"–":t.high+"°"}</b>
                                <em>${void 0!==t.probability?t.probability+"%":""}</em>
                              </div>`)}
                        </div>`:null}
                ${b.length?this._days(b):null}
                ${g.length||b.length?null:Vt`<p class="empty">暂无预报数据</p>`}
              `:null}
      </dialog>`}}_i.properties={hass:{attribute:!1},entityId:{attribute:!1},motion:{attribute:!1},_open:{state:!0},_forecasts:{state:!0}},_i.styles=li,customElements.get("hdp-weather-card")||customElements.define("hdp-weather-card",_i);class xi extends Ve{constructor(){super(...arguments),this.activeDomain=""}setConfig(t){this.config=t}getCardSize(){return 1}_select(t){this.dispatchEvent(new CustomEvent("hdp-open-domain",{detail:{domain:t.domain,label:t.label},bubbles:!0,composed:!0}))}render(){if(!this.hass)return null;const t=function(t,e){const a=[],i=e?gt(t,it(e)):null,s=Boolean(e&&!1!==Z(e)?.devices?.hide_indicator_lights),n=[{domain:"light",label:"灯光",icon:"light",color:"warning"},{domain:"switch",label:"开关",icon:"switch",color:"accent"},{domain:"fan",label:"风扇",icon:"fan",color:"info"},{domain:"cover",label:"窗帘",icon:"cover",color:"accent"},{domain:"lock",label:"门锁",icon:"lock",color:"danger"},{domain:"climate",label:"空调",icon:"climate",color:"info"},{domain:"media_player",label:"媒体",icon:"media",color:"info"},{domain:"vacuum",label:"扫地机",icon:"vacuum",color:"success"},{domain:"camera",label:"摄像头",icon:"camera",color:"info"}];for(const e of n){let n=0,r=0;const o=i?i.filter(t=>t.domain===e.domain):Object.entries(t.states).filter(([t])=>t.startsWith(`${e.domain}.`)).map(([t,a])=>({entity_id:t,state:a.state,domain:e.domain}));for(const a of o)"light"===e.domain&&s&&Xe(a.entity_id,t.states[a.entity_id])||(r++,W(a.state,e.domain)&&n++);r>0&&a.push({domain:e.domain,label:e.label,active:n,total:r,icon_svg:ea(e.icon),color_class:e.color})}const r=[{cls:"window",label:"窗户",icon:"window",color:"info"},{cls:"door",label:"门",icon:"door",color:"info"},{cls:"motion",label:"人体感应",icon:"motion",color:"warning"},{cls:"smoke",label:"烟雾",icon:"smoke",color:"danger"},{cls:"moisture",label:"漏水",icon:"moisture",color:"info"}];for(const e of r){let s=0,n=0;const r=i?i.filter(t=>"binary_sensor"===t.domain):Object.entries(t.states).filter(([t])=>t.startsWith("binary_sensor.")).map(([t,e])=>({entity_id:t,state:e.state,attributes:e.attributes}));for(const a of r){const i=("attributes"in a?a.attributes:t.states[a.entity_id]?.attributes)?.device_class;i===e.cls&&(n++,"on"===a.state&&s++)}n>0&&a.push({domain:`binary_sensor.${e.cls}`,label:e.label,active:s,total:n,icon_svg:ea(e.icon),color_class:e.color})}return a}(this.hass,this.config);return t.length?Vt`
      <div class="strip" role="list" aria-label="设备域快捷状态">
        ${t.map(t=>{const e=t.active>0,a=wa(t.domain),i=this.activeDomain===t.domain;return Vt`
            <button
              type="button"
              class="pill"
              role="listitem"
              data-active="${e?"true":"false"}"
              data-selected="${i?"true":"false"}"
              title="点击打开 ${t.label} 快捷控制 (${t.active}/${t.total})"
              @click=${()=>this._select(t)}
            >
              <span
                class="icon-well"
                style="background:${e?`${a}28`:"var(--hdp-surface-tile)"};color:${e?a:"var(--hdp-text-muted)"};"
              >
                <span class="icon-svg" style="width:15px;height:15px;">${ci(t.icon_svg)}</span>
              </span>
              <span>${t.label}</span>
              <span
                class="count tabular"
                style="${e?`background:${a};color:#0B1120;`:""}"
              >${t.active}</span>
            </button>
          `})}
      </div>
    `:null}}xi.properties={hass:{attribute:!1},config:{attribute:!1},activeDomain:{type:String}},xi.styles=[ma,Ae`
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
    `],customElements.get("hdp-status-pills")||customElements.define("hdp-status-pills",xi);class wi extends Ve{setConfig(t){this.config=t}getCardSize(){return 2}render(){if(!this.hass)return null;const t=Ke(this.hass,this.config),e=this.config?.hdp_config?.header?.alarm_entity||"",a=function(t,e,a){const i=a?new Set(gt(t,it(a)).map(t=>t.entity_id)):null;if(e&&t.states[e]&&(!i||i.has(e))){const a=t.states[e];if(e.startsWith("alarm_control_panel."))return{entity_id:e,...ta(a.state)};if(e.startsWith("lock.")){const t="locked"===a.state;return{entity_id:e,state:a.state,display:t?"1/1 已锁":"0/1 已锁",badge:t?"安全":"未锁定",badge_class:t?"ok":"warn",has_alarm:!0}}}for(const[e,a]of Object.entries(t.states))if(e.startsWith("alarm_control_panel.")&&(!i||i.has(e))&&(i||Je(t,e)))return{entity_id:e,...ta(a.state)};let s=0,n=0;for(const[e,a]of Object.entries(t.states))e.startsWith("lock.")&&(i&&!i.has(e)||(i||Je(t,e))&&(n++,"locked"===a.state&&s++));if(n>0){const t=s===n;return{state:t?"locked":"partial",display:`${s}/${n} 已锁`,badge:t?"安全":"部分锁定",badge_class:t?"ok":"warn",has_alarm:!0}}return{state:"none",display:"--",badge:"无设备",badge_class:"info",has_alarm:!1}}(this.hass,e,this.config),i=function(t){let e=0;for(const[a,i]of Object.entries(t.states))a.startsWith("automation.")&&"on"===i.state&&Je(t,a)&&e++;return e}(this.hass),s="danger"===a.badge_class?"#FB7185":"warn"===a.badge_class?"#FBBF24":"ok"===a.badge_class?"#34D399":"#94A3B8",n=[{label:"室内温度",value:t.avg_temp,sub:t.temp_sensors>0?`${t.temp_sensors} 路均值`:"暂无温度计",color:"#FB7185",icon:Vt`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/></svg>`},{label:"室内湿度",value:t.avg_humidity,sub:t.humidity_sensors>0?`${t.humidity_sensors} 路均值`:"暂无湿度计",color:"#38BDF8",icon:Vt`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`},{label:"安防状态",value:a.display,sub:a.has_alarm?a.badge:"未接入安防",color:s,icon:Vt`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`},{label:"自动化运行",value:String(i),sub:i>0?"已启用":"未启用",color:"#A78BFA",icon:Vt`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>`}];return Vt`
      <div class="grid">
        ${n.map(t=>Vt`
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
    `}}wi.properties={hass:{attribute:!1},config:{attribute:!1}},wi.styles=[ma,Ae`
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
    `],customElements.get("hdp-env-card")||customElements.define("hdp-env-card",wi);class $i extends Ve{setConfig(t){this.config=t}getCardSize(){return 4}_openArea(t){t&&"unknown"!==t&&this.dispatchEvent(new CustomEvent("hdp-open-area",{detail:{areaId:t},bubbles:!0,composed:!0}))}render(){if(!this.hass)return null;const t=si(this.hass,this.config),e=t.rooms.slice(0,6);return Vt`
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

        ${t.has_data?Vt`
              <div class="rooms">
                ${e.map(t=>Vt`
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
            `:Vt`<div class="empty">添加 W / kW 功率传感器后自动呈现分布</div>`}
      </section>
    `}}$i.properties={hass:{attribute:!1},config:{attribute:!1}},$i.styles=[ma,Ae`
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
    `],customElements.get("hdp-power-card")||customElements.define("hdp-power-card",$i);class ki extends Ve{setConfig(t){this.config=t}getCardSize(){return 4}_navigate(t){this.dispatchEvent(new CustomEvent("hdp-summary-click",{detail:{target:t},bubbles:!0,composed:!0}))}render(){if(!this.hass)return null;const t=function(t,e){let a=0,i=0;const s=e?gt(t,it(e)):null;for(const[e,a]of Object.entries(t.states))e.startsWith("update.")&&"on"===a.state&&Je(t,e)&&i++;const n=["sensor.repairs","binary_sensor.repairs"].find(e=>t.states[e]&&Je(t,e)),r=n?t.states[n]:void 0;return r&&(a="on"===r.state?1:parseInt(r.state,10)||0),{repairs_count:a,updates_count:i,automations_count:Ge(t),total_entities:s?s.length:Object.keys(t.states).length,total_devices:s?wt(t,s):Object.keys(t.devices||{}).length,total_areas:s?new Set(s.map(t=>t.area_id)).size:Object.keys(t.areas||{}).length,active_entities:s?s.filter(t=>W(t.state,t.domain)).length:Object.entries(t.states).filter(([t,e])=>W(e.state,t.split(".")[0])).length}}(this.hass,this.config),e=[{key:"entities",label:"实体",value:t.total_entities,color:"#60A5FA",target:"devices"},{key:"devices",label:"设备",value:t.total_devices,color:"#A78BFA",target:"devices"},{key:"areas",label:"区域",value:t.total_areas,color:"#38BDF8",target:"areas"},{key:"active",label:"运行中",value:t.active_entities,color:"#34D399",target:"active"},{key:"updates",label:"待更新",value:t.updates_count,color:t.updates_count>0?"#FBBF24":"#94A3B8",target:"updates"},{key:"automations",label:"自动化",value:t.automations_count,color:"#FB7185",target:"automations"}];return Vt`
      <section class="card wrap">
        <div class="head">
          <div style="display:flex;flex-direction:column;gap:2px;">
            <h2 class="title">系统概览</h2>
            <span class="sub">全屋规模与活跃状态一览</span>
          </div>
        </div>
        <div class="grid">
          ${e.map(t=>Vt`
            <button type="button" class="cell" @click=${()=>this._navigate(t.target)}>
              <span class="dot" style="background:${t.color};box-shadow:0 0 8px ${t.color}88;"></span>
              <span class="num tabular">${t.value}</span>
              <span class="lbl">${t.label}</span>
            </button>
          `)}
        </div>
      </section>
    `}}function Ai(t,e,a,i){return Array.isArray(e)&&e.length?Vt`<select class="select-ctrl" aria-label=${t}
    @change=${t=>i(t.target.value)}>
    ${e.includes(a)?null:Vt`<option disabled selected>${t}</option>`}
    ${e.map(t=>Vt`<option .value=${String(t)} ?selected=${a===t}>${t}</option>`)}
  </select>`:qt}function Mi(t,e,a,i,s){return"number"==typeof e&&Number.isFinite(e)&&i>a?Vt`<div class="slider-wrap">
    <input type="range" class="slider" aria-label=${t} min=${a} max=${i} .value=${String(e)}
      style="--pct:${100*(e-a)/(i-a)}%"
      @change=${t=>s(t.target.valueAsNumber)} />
    <span class="slider-val tabular">${e}%</span>
  </div>`:qt}ki.properties={hass:{attribute:!1},config:{attribute:!1}},ki.styles=[ma,Ae`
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
    `],customElements.get("hdp-summary-card")||customElements.define("hdp-summary-card",ki);const Si={},Ci=le(class extends de{constructor(){super(...arguments),this.ot=Si}render(t,e){return e()}update(t,[e,a]){if(Array.isArray(e)){if(Array.isArray(this.ot)&&this.ot.length===e.length&&e.every((t,e)=>t===this.ot[e]))return Wt}else if(this.ot===e)return Wt;return this.ot=Array.isArray(e)?Array.from(e):e,this.render(e,a)}}),Fi={minimal:"Apple 极简状态卡",hardware_svg:"拟物硬件面板 (SVG)",control_panel:"快捷设备控制卡",metrics_bars:"监控与动态进度条"},Ei=/(_update|_firmware|_restart|_identify|_led|_indicator|_child_lock|_diagnostic)/i;const Ni={sensor:0,binary_sensor:1,climate:2,light:3,cover:4,fan:5,media_player:6,switch:7,select:8,number:9,button:10};function zi(t,e){if(!t?.entities||!e)return[];const a=[];for(const[i,s]of Object.entries(t.entities)){if(s?.device_id!==e||s.disabled_by||s.hidden_by)continue;const n=t.states[i];if(!n)continue;const r=i.split(".")[0],o=n.attributes||{},l=String(o.friendly_name||s.name_by_user||s.original_name||i),d="string"==typeof o.unit_of_measurement?o.unit_of_measurement:"",c="string"==typeof o.device_class?o.device_class:"",p=!Ei.test(i)&&["sensor","binary_sensor","switch","light","climate","fan","cover","media_player","button","number","select"].includes(r),h="unknown"!==n.state&&"unavailable"!==n.state&&""!==n.state.trim();a.push({entity_id:i,name:l,domain:r,state:n.state,unit:d,deviceClass:c,recommended:p,hasLiveState:h})}return a.sort((t,e)=>{const a=Number(e.recommended)-Number(t.recommended);if(0!==a)return a;const i=Number(e.hasLiveState)-Number(t.hasLiveState);if(0!==i)return i;const s=(Ni[t.domain]??99)-(Ni[e.domain]??99);return 0!==s?s:t.name.localeCompare(e.name)}),a}function Ii(t){if(!t||"string"!=typeof t)return"";const e=t.trim();if(!e)return"";const a=e.match(/^```(?:html|yaml|yml)?\s*\r?\n([\s\S]*?)\r?\n```$/i),i=a?a[1].trim():e;if(/^\s*type\s*:/m.test(i)){return ya(i).html||""}return i}function Ti(t,e=""){const a=Ii(t).split(/\r?\n/).map(t=>t?`  ${t}`:"").join("\n"),i=["type: custom:html-pro-card","do_not_parse: true"];return e.trim()&&i.push(`# ${e.trim()}`),i.push("content: |",a),i.join("\n")}const Bi={stateText:'<span data-entity="sensor.example" data-state-text data-decimals="1" data-unit="°C">--</span>',barSingle:'<div style="height:6px;border-radius:999px;background:rgba(128,128,128,.2);overflow:hidden;"><div data-bar-entity="sensor.cpu_usage" data-bar-max="100" data-bar-auto-color style="height:100%;width:0%;border-radius:999px;transition:width .6s ease;"></div></div>',barRatio:'<div style="height:6px;border-radius:999px;background:rgba(128,128,128,.2);overflow:hidden;"><div data-bar-num-entity="sensor.used" data-bar-den-entity="sensor.total" style="height:100%;width:0%;border-radius:999px;background:var(--primary-color);transition:width .6s ease;"></div></div>',actionBtn:'<button type="button" data-entity="switch.example" data-action="toggle" style="padding:8px 14px;border-radius:10px;border:1px solid var(--divider-color);background:transparent;color:var(--primary-text-color);cursor:pointer;">切换开关</button>'};function Li(t,e){return"string"==typeof e&&/^[a-z0-9_]+$/.test(e)?`${t}.${e}`:t}const Di='<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap">\n  <strong>{{name}}</strong>\n  <b style="color:var(--hdp-primary)">{{state}}</b>\n</div>\n<small style="opacity:0.75">{{area}}</small>',Oi="div span strong b em small p br",Pi="display flex-direction flex-wrap align-items justify-content gap padding margin font-size font-weight line-height text-align color background-color border-radius opacity",ji=new Set([...Pi.split(" "),"row-gap","column-gap",...["top","right","bottom","left"].flatMap(t=>[`padding-${t}`,`margin-${t}`]),...["top-left","top-right","bottom-left","bottom-right"].map(t=>`border-${t}-radius`)]),Ri=/{{\s*(name|state|raw_state|area|unit|entity_id|attr\.[a-zA-Z0-9_]+)\s*}}/g;const Ui=new Map;function Hi(t){if(t.length>8192)return{error:"模板最多支持 8192 个字符"};const e=Ui.get(t);if(e)return e;const a=function(t){const e=document.createElement("template");e.innerHTML=Ii(t);const a=e.content,i=document.createTreeWalker(a,NodeFilter.SHOW_TEXT),s=[];for(;i.nextNode();)s.push(i.currentNode.textContent||"");const n=s.join("\0");if(!n.match(Ri)||/{{|}}/.test(n.replace(Ri,"")))return{error:"请在文本中使用有效变量，例如 {{name}} 和 {{state}}"};for(const t of a.querySelectorAll("*")){if(!Oi.split(" ").includes(t.localName)||"http://www.w3.org/1999/xhtml"!==t.namespaceURI||t.getAttributeNames().some(t=>"style"!==t))return{error:"只允许基础排版标签和内联 style，请参考提示词"};const e=t.getAttribute("style")||"";if(/[{}\\@]|url\s*\(|\/\*/i.test(e)||Array.from(t.style).some(t=>!ji.has(t)))return{error:"样式包含不支持的属性，请参考提示词"}}return{content:a}}(t);return Ui.size>=64&&Ui.delete(Ui.keys().next().value),Ui.set(t,a),a}const Vi="currentColor";function Wi(t,e=!1){switch(t){case"cover":return`<svg viewBox="0 0 24 24" fill="none" stroke="${Vi}" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9" opacity="0.5"/><line x1="3" y1="15" x2="21" y2="15" opacity="0.3"/><line x1="12" y1="3" x2="12" y2="21"/></svg>`;case"switch":case"input_boolean":return`<svg viewBox="0 0 24 24" fill="none" stroke="${Vi}" stroke-width="2"><rect x="1" y="5" width="22" height="14" rx="7"/><circle cx="${e?16:8}" cy="12" r="4" fill="${Vi}" opacity="0.5"/></svg>`;case"lock":return`<svg viewBox="0 0 24 24" fill="none" stroke="${Vi}" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/><circle cx="12" cy="16" r="1" fill="${Vi}"/></svg>`;case"sensor":case"binary_sensor":return`<svg viewBox="0 0 24 24" fill="none" stroke="${Vi}" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4" fill="${Vi}" opacity="0.4"/></svg>`;default:return function(t){switch(t){case"light":return`<svg viewBox="0 0 24 24" fill="${Vi}"><path d="M12 2C8.13 2 5 5.13 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.87-3.13-7-7-7z"/></svg>`;case"switch":case"input_boolean":return`<svg viewBox="0 0 24 24" fill="none" stroke="${Vi}" stroke-width="2"><rect x="1" y="5" width="22" height="14" rx="7"/><circle cx="16" cy="12" r="3" fill="${Vi}" opacity="0.4"/></svg>`;case"climate":return`<svg viewBox="0 0 24 24" fill="none" stroke="${Vi}" stroke-width="2"><path d="M15 13V5a3 3 0 0 0-6 0v8a5 5 0 1 0 6 0z"/></svg>`;case"cover":return`<svg viewBox="0 0 24 24" fill="none" stroke="${Vi}" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="12" x2="21" y2="12"/></svg>`;case"fan":return`<svg viewBox="0 0 24 24" fill="none" stroke="${Vi}" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>`;case"lock":return`<svg viewBox="0 0 24 24" fill="none" stroke="${Vi}" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;case"media_player":return`<svg viewBox="0 0 24 24" fill="${Vi}"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>`;case"vacuum":return`<svg viewBox="0 0 24 24" fill="none" stroke="${Vi}" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg>`;case"camera":return`<svg viewBox="0 0 24 24" fill="none" stroke="${Vi}" stroke-width="2"><path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>`;case"alarm_control_panel":return`<svg viewBox="0 0 24 24" fill="none" stroke="${Vi}" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;case"humidifier":case"water_heater":case"valve":return`<svg viewBox="0 0 24 24" fill="none" stroke="${Vi}" stroke-width="2"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`;case"timer":return`<svg viewBox="0 0 24 24" fill="none" stroke="${Vi}" stroke-width="2"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5"/><path d="M9 2h6"/></svg>`;case"sensor":case"binary_sensor":return`<svg viewBox="0 0 24 24" fill="none" stroke="${Vi}" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4" fill="${Vi}" opacity="0.3"/></svg>`;case"button":case"input_button":return`<svg viewBox="0 0 24 24" fill="none" stroke="${Vi}" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3" fill="${Vi}"/></svg>`;default:return`<svg viewBox="0 0 24 24" fill="none" stroke="${Vi}" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="12" cy="12" r="3" fill="${Vi}" opacity="0.3"/></svg>`}}(t)}}const qi=[{label:"暖白",rgb:[255,224,178],hex:"#FFE0B2"},{label:"日光",rgb:[255,250,240],hex:"#FFFAF0"},{label:"琥珀",rgb:[255,171,64],hex:"#FFAB40"},{label:"冰蓝",rgb:[128,216,255],hex:"#80D8FF"},{label:"柔紫",rgb:[206,147,216],hex:"#CE93D8"}],Xi={cool:"制冷",heat:"制热",auto:"自动",heat_cool:"冷暖",dry:"除湿",fan_only:"送风",off:"关"};class Yi extends Ve{constructor(){super(...arguments),this.entityId="",this.areaName="",this._dragBrightness=null,this._dragKelvin=null,this._dragPosition=null,this._dragFanPct=null,this._dragVolume=null,this._alarmPin="",this._confirmUnlock=!1,this._sensitiveEntity="",this._expiresAt=0,this._controlError=""}_resetSensitive(){clearTimeout(this._expiryTimer),this._confirmUnlock=!1,this._alarmPin="",this._sensitiveEntity="",this._expiresAt=0}_expireAfter(t){clearTimeout(this._expiryTimer),this._sensitiveEntity=this.entityId,this._expiresAt=Date.now()+t,this._expiryTimer=setTimeout(()=>this._resetSensitive(),t)}_updateCountdown(){const t=this.hass?.states[this.entityId],e=this.isConnected&&this.entityId.startsWith("timer.")&&"active"===t?.state&&Date.parse(String(t.attributes.finishes_at))>Date.now();e&&!this._tick&&(this._tick=setInterval(()=>this.requestUpdate(),1e3)),!e&&this._tick&&(clearInterval(this._tick),this._tick=void 0)}connectedCallback(){super.connectedCallback(),this._updateCountdown()}willUpdate(t){if(this._updateCountdown(),t.has("entityId")&&(this._controlError=""),!this._sensitiveEntity)return;const e=this.hass?.states[this.entityId]?.state;(this._sensitiveEntity!==this.entityId||!e||"unavailable"===e||"unknown"===e||this._confirmUnlock&&"locked"!==e)&&this._resetSensitive()}disconnectedCallback(){this._resetSensitive(),clearInterval(this._tick),this._tick=void 0,super.disconnectedCallback()}setConfig(t){this.entityId=t.entity||"",this.areaName=t.area_name||""}getCardSize(){return 1}_isToggleable(t){return["light","switch","input_boolean","fan","cover","media_player","button","input_button","scene","script"].includes(t)}_onIconClick(t,e){t.stopPropagation(),this._isToggleable(e)?va(this.hass,this.entityId):ba(this,this.entityId)}_onRowClick(){ba(this,this.entityId)}_onLightBrightnessCommit(t){const e=this.hass;this._dragBrightness=null,e?.callService&&(t<=0?e.callService("light","turn_off",{entity_id:this.entityId}):e.callService("light","turn_on",{entity_id:this.entityId,brightness_pct:t}))}_onCoverPositionCommit(t){const e=this.hass;this._dragPosition=null,e?.callService&&e.callService("cover","set_cover_position",{entity_id:this.entityId,position:t})}_onFanPctCommit(t){const e=this.hass;this._dragFanPct=null,e?.callService&&(t<=0?e.callService("fan","turn_off",{entity_id:this.entityId}):e.callService("fan","set_percentage",{entity_id:this.entityId,percentage:t}))}_onVolumeCommit(t){const e=this.hass;this._dragVolume=null,e?.callService&&e.callService("media_player","volume_set",{entity_id:this.entityId,volume_level:Math.max(0,Math.min(1,t/100))})}_onLightKelvinCommit(t){const e=this.hass;this._dragKelvin=null,e?.callService&&e.callService("light","turn_on",{entity_id:this.entityId,color_temp_kelvin:t})}_onLightColorPreset(t){const e=this.hass;e?.callService&&e.callService("light","turn_on",{entity_id:this.entityId,rgb_color:t})}_setClimateMode(t){const e=this.hass;e?.callService&&e.callService("climate","set_hvac_mode",{entity_id:this.entityId,hvac_mode:t})}_callVacuum(t){const e=this.hass;e?.callService&&e.callService("vacuum",t,{entity_id:this.entityId})}_onLockAction(t){const e=this.hass;if(this.isConnected&&e?.callService&&this.entityId.startsWith("lock.")&&e.states[this.entityId]?.state===(t?"locked":"unlocked")){if(!t)return this._resetSensitive(),void e.callService("lock","lock",{entity_id:this.entityId});if(!this._confirmUnlock||this._sensitiveEntity!==this.entityId||Date.now()>=this._expiresAt)return this._confirmUnlock=!0,void this._expireAfter(1e4);this._resetSensitive(),e.callService("lock","unlock",{entity_id:this.entityId})}else this._resetSensitive()}_callAlarm(t){const e=this.hass,a=e?.states[this.entityId]?.state,i=this._alarmPin.trim(),s=!i||this._sensitiveEntity===this.entityId&&Date.now()<this._expiresAt;this._resetSensitive(),this.isConnected&&s&&e?.callService&&this.entityId.startsWith("alarm_control_panel.")&&a&&"unknown"!==a&&"unavailable"!==a&&e.callService("alarm_control_panel",t,{entity_id:this.entityId,...i?{code:i}:{}})}_selectOption(t,e){const a=this.hass;a?.callService&&a.callService(t,"select_option",{entity_id:this.entityId,option:e})}_setNumberValue(t,e){const a=this.hass;a?.callService&&Number.isFinite(e)&&a.callService(t,"set_value",{entity_id:this.entityId,value:e})}_stepClimateTemp(t){const e=this.hass,a=e?.states[this.entityId];if(!e?.callService||!a)return;const i=Number(a.attributes.temperature??24);if(!Number.isFinite(i))return;const s=Number(a.attributes.min_temp??16),n=Number(a.attributes.max_temp??30),r=Number(a.attributes.target_temp_step??.5)||.5,o=Math.max(s,Math.min(n,Math.round(2*(i+t*r))/2));e.callService("climate","set_temperature",{entity_id:this.entityId,temperature:o})}render(){if(!this.hass||!this.entityId)return null;const t=this.hass.states[this.entityId];if(!t)return null;const e=this.entityId,a=e.split(".")[0],i=t.attributes||{},s=String(i.friendly_name||this.entityId),n=H(t.state),r=!n&&W(t.state,a),o=wa(a),l="string"==typeof i.unit_of_measurement?i.unit_of_measurement:"",d=("text"===a||"input_text"===a)&&"password"===i.mode,c=d?"••••":n?"不可用":l?`${t.state} ${l}`:function(t,e){if(!t)return"未知";if("binary_sensor"===e){if("on"===t)return"触发";if("off"===t)return"正常"}if("person"===e){if("home"===t)return"在家";if("not_home"===t)return"不在家"}return ia[t]||ia[t.toLowerCase()]||t}(t.state,a),p=function(t,e,a){if(!t)return"";const i=t[Li(e,a)]||t[e];return"string"==typeof i?i:""}(this.templates,a,i.device_class),h=p&&!d?Hi(p).content:void 0,u=h?this.hass.areas?.[ut(this.hass,this.entityId)||""]?.name||"未分区":"",m=Array.isArray(i.supported_color_modes)?i.supported_color_modes.map(String):[],f="light"===a&&("number"==typeof i.brightness||m.some(t=>["brightness","color_temp","hs","rgb","rgbw","rgbww","xy"].includes(t))),g="light"===a&&("number"==typeof i.color_temp_kelvin||m.includes("color_temp")),b="light"===a&&(Array.isArray(i.rgb_color)||m.some(t=>["hs","rgb","rgbw","rgbww","xy"].includes(t))),v=Number(i.min_color_temp_kelvin??2700),y=Number(i.max_color_temp_kelvin??6500),_=null!==this._dragKelvin?this._dragKelvin:Math.round(Number(i.color_temp_kelvin)||Math.round((v+y)/2)),x="climate"===a&&Array.isArray(i.hvac_modes)&&i.hvac_modes.length?i.hvac_modes.map(String).filter(t=>t in Xi):"climate"===a?["cool","heat","auto","off"]:[],w=null!==this._dragBrightness?this._dragBrightness:r&&"number"==typeof i.brightness?Math.round(i.brightness/255*100):0,$="cover"===a&&"number"==typeof i.current_position,k=null!==this._dragPosition?this._dragPosition:$?Math.round(Number(i.current_position)):0,A="climate"===a&&"number"==typeof i.temperature,M="fan"===a&&"number"==typeof i.percentage,S=null!==this._dragFanPct?this._dragFanPct:Math.round(Number(i.percentage)||0),C="media_player"===a&&"number"==typeof i.volume_level,F=null!==this._dragVolume?this._dragVolume:Math.round(100*(Number(i.volume_level)||0));return Vt`
      <article
        class="tile"
        style="--tile-accent:${o};"
        data-active="${r?"true":"false"}"
        data-unavailable="${n?"true":"false"}"
      >
        <div class="top" @click=${this._onRowClick}>
          <button
            type="button"
            class="icon-btn"
            aria-label="${this._isToggleable(a)?"切换":"详情"} ${s}"
            @click=${t=>this._onIconClick(t,a)}
          >
            <span class="icon-svg" style="width:19px;height:19px;">${ci(Wi(a,r))}</span>
          </button>
          ${h?Vt`
            <div class="info template-info">
              ${Ci([h,t,u,this.entityId],()=>function(t,e,a){const i=t.cloneNode(!0),s=document.createTreeWalker(i,NodeFilter.SHOW_TEXT);for(let t=s.nextNode();t;t=s.nextNode())t.textContent=(t.textContent||"").replace(Ri,(t,i)=>{const s=i.startsWith("attr.")?e.attributes?.[i.slice(5)]:a[i];return["string","number","boolean"].includes(typeof s)?String(s):"—"});return i}(h,t,{name:s,state:c,raw_state:t.state,unit:l,area:u,entity_id:this.entityId}))}
            </div>
          `:Vt`
            <div class="info">
              <span class="name" title="${s}">${s}</span>
              <span class="meta">${this.areaName||sa(a,a)}</span>
            </div>
            <span class="state-pill tabular">${c}</span>
          `}
        </div>

        ${n?null:function(t,e,a){const{state:i,attributes:s}=e,n=String(s.friendly_name||e.entity_id),r=(t,e,i=!1)=>Vt`
    <button type="button" class="mini-pill" ?disabled=${i}
      @click=${()=>a(e)}>${t}</button>`;switch(t){case"light":return Ai("灯光效果",s.effect_list,s.effect,t=>a("turn_on",{effect:t}));case"fan":return Ai("风扇预设",s.preset_modes,s.preset_mode,t=>a("set_preset_mode",{preset_mode:t}));case"humidifier":return Vt`
        ${Mi("目标湿度",s.humidity,Number(s.min_humidity??0),Number(s.max_humidity??100),t=>a("set_humidity",{humidity:t}))}
        <div class="mini-row">
          ${"off"===i?r("开启加湿","turn_on"):r("关闭加湿","turn_off")}
          ${Ai("加湿模式",s.available_modes,s.mode,t=>a("set_mode",{mode:t}))}
        </div>`;case"valve":{const t=t=>null==s.supported_features||0!==(Number(s.supported_features)&t);return Vt`
        ${t(4)?Mi("阀门开度",s.current_position,0,100,t=>a("set_valve_position",{position:t})):null}
        <div class="mini-row">
          ${t(1)?r("打开","open_valve"):null}
          ${t(8)?r("停止","stop_valve"):null}
          ${t(2)?r("关闭","close_valve"):null}
        </div>`}case"water_heater":{const t=s.temperature,e=Number(s.min_temp??-1/0),n=Number(s.max_temp??1/0),r=Number(s.target_temp_step??s.precision??1),o=i=>{const s=Math.max(e,Math.min(n,Number((Number(t)+r*i).toFixed(2))));return Vt`<button type="button" class="step-btn" aria-label=${i<0?"降低水温":"升高水温"}
          ?disabled=${!(Number.isFinite(s)&&s!==t&&r>0)}
          @click=${()=>a("set_temperature",{temperature:s})}>${i<0?"−":"+"}</button>`};return Vt`
        ${"number"==typeof t?Vt`<div class="climate-ctrl">
          ${o(-1)}<span class="target-temp tabular">目标 ${t}${s.temperature_unit||"°"}</span>${o(1)}
        </div>`:null}
        ${Ai("热水器模式",s.operation_list,s.operation_mode||i,t=>a("set_operation_mode",{operation_mode:t}))}`}case"counter":return Vt`<div class="climate-ctrl">
        ${r("减一","decrement",Number(i)<=Number(s.minimum??s.min??-1/0))}
        <span class="tabular">${i}</span>
        ${r("加一","increment",Number(i)>=Number(s.maximum??s.max??1/0))}
      </div>`;case"timer":{const t=Date.parse(String(s.finishes_at)),e=Math.max(0,Math.ceil((t-Date.now())/1e3)),a="active"===i&&Number.isFinite(t)?[Math.floor(e/3600),Math.floor(e/60)%60,e%60].map(t=>String(t).padStart(2,"0")).join(":"):s.remaining||s.duration;return Vt`<div class="mini-row"><span class="tabular">${a}</span>
        ${r("paused"===i?"继续":"开始","start")}${r("暂停","pause","active"!==i)}
        ${r("取消","cancel","idle"===i)}</div>`}case"input_text":case"text":{if("password"===s.mode)return qt;const t=t=>{const e=t.target;e.value!==i&&e.reportValidity()&&e.value.length>=e.minLength&&a("set_value",{value:e.value})};return Vt`<input type="text" class="select-ctrl" aria-label=${n+" 文本"} .value=${i}
        minlength=${s.min??s.min_length??0} maxlength=${s.max??s.max_length??qt}
        pattern=${s.pattern||qt} @change=${t} />`}case"input_datetime":{const t=s.has_date??i.includes("-"),e=s.has_time??i.includes(":");if(!t&&!e)return qt;const r=t&&e?"datetime":t?"date":"time",o=t=>{const i=t.target;if(!i.value||!i.reportValidity())return;const s=i.value.replace("T"," ");a("set_datetime",{[r]:e&&/(^| )\d\d:\d\d$/.test(s)?s+":00":s})};return Vt`<input class="select-ctrl" type=${"datetime"===r?"datetime-local":r}
        step="1" aria-label=${n+" 日期时间"} .value=${i.replace(" ","T")} @change=${o} />`}default:return qt}}(a,t,async(t,i)=>{const s=this.hass,n=s?.states[e];if(this.entityId===e&&n&&!H(n.state)){try{if(!s.callService)throw new Error;await s.callService(a,t,{...i,entity_id:e}),this.entityId===e&&(this._controlError="")}catch{this.entityId===e&&(this._controlError="操作失败，请检查设备连接或权限")}this.requestUpdate()}})}
        ${this._controlError?Vt`<span role="alert">${this._controlError}</span>`:null}

        ${f&&!n?Vt`
              <div class="slider-wrap">
                <input
                  type="range"
                  class="slider"
                  style="--pct:${w}%;"
                  min="0"
                  max="100"
                  .value=${String(w)}
                  aria-label="${s} 亮度"
                  @input=${t=>{this._dragBrightness=Number(t.target.value)}}
                  @change=${t=>this._onLightBrightnessCommit(Number(t.target.value))}
                />
                <span class="slider-val tabular">${w}%</span>
              </div>
            `:null}

        ${$&&!n?Vt`
              <div class="slider-wrap">
                <input
                  type="range"
                  class="slider"
                  style="--pct:${k}%;"
                  min="0"
                  max="100"
                  .value=${String(k)}
                  aria-label="${s} 开合度"
                  @input=${t=>{this._dragPosition=Number(t.target.value)}}
                  @change=${t=>this._onCoverPositionCommit(Number(t.target.value))}
                />
                <span class="slider-val tabular">${k}%</span>
              </div>
            `:null}

        ${g&&r&&!n?Vt`
              <div class="slider-wrap">
                <input
                  type="range"
                  class="slider"
                  style="background:linear-gradient(90deg,#F59E0B 0%,#FEF3C7 50%,#93C5FD 100%);"
                  min="${v}"
                  max="${y}"
                  step="100"
                  .value=${String(_)}
                  aria-label="${s} 色温"
                  @input=${t=>{this._dragKelvin=Number(t.target.value)}}
                  @change=${t=>this._onLightKelvinCommit(Number(t.target.value))}
                />
                <span class="slider-val tabular" style="min-width:44px;">${_}K</span>
              </div>
            `:null}

        ${b&&r&&!n?Vt`
              <div class="swatch-row" aria-label="${s} 预设色盘">
                ${qi.map(t=>Vt`
                  <button
                    type="button"
                    class="swatch-dot"
                    title="${t.label}"
                    style="background:${t.hex};"
                    @click=${()=>this._onLightColorPreset(t.rgb)}
                  ></button>
                `)}
              </div>
            `:null}

        ${A&&!n?Vt`
              <div class="climate-ctrl">
                <button type="button" class="step-btn" aria-label="降低温度" @click=${()=>this._stepClimateTemp(-1)}>−</button>
                <span class="target-temp tabular">目标 ${Number(i.temperature).toFixed(1)}°C</span>
                <button type="button" class="step-btn" aria-label="升高温度" @click=${()=>this._stepClimateTemp(1)}>+</button>
              </div>
            `:null}

        ${x.length>0&&!n?Vt`
              <div class="mini-row" role="group" aria-label="${s} 模式">
                ${x.slice(0,6).map(e=>Vt`
                  <button
                    type="button"
                    class="mini-pill"
                    data-active="${t.state===e?"true":"false"}"
                    @click=${()=>this._setClimateMode(e)}
                  >${Xi[e]||e}</button>
                `)}
              </div>
            `:null}

        ${"vacuum"!==a||n?null:Vt`
              <div class="mini-row">
                <button type="button" class="mini-pill" data-active="${"cleaning"===t.state?"true":"false"}" @click=${()=>this._callVacuum("start")}>清扫</button>
                <button type="button" class="mini-pill" data-active="${"paused"===t.state?"true":"false"}" @click=${()=>this._callVacuum("pause")}>暂停</button>
                <button type="button" class="mini-pill" data-active="${"returning"===t.state?"true":"false"}" @click=${()=>this._callVacuum("return_to_base")}>回充</button>
              </div>
            `}

        ${"lock"!==a||"locked"!==t.state&&"unlocked"!==t.state?null:Vt`
              <div class="mini-row">
                ${"locked"===t.state?Vt`
                      <button type="button" class="mini-pill ${this._confirmUnlock?"mini-pill--danger":""}" @click=${()=>this._onLockAction(!0)}>
                        ${this._confirmUnlock?"确认解锁":"解锁"}
                      </button>
                      ${this._confirmUnlock?Vt`<button type="button" class="mini-pill" @click=${this._resetSensitive}>取消</button>`:null}
                    `:Vt`<button type="button" class="mini-pill" data-active="true" @click=${()=>this._onLockAction(!1)}>立即上锁</button>`}
              </div>
            `}

        ${"alarm_control_panel"!==a||n?null:Vt`
              <div class="mini-row">
                <input
                  type="password"
                  class="pin-input"
                  inputmode="numeric"
                  placeholder="PIN"
                  .value=${this._alarmPin}
                  @input=${t=>{this._alarmPin=t.target.value,this._expireAfter(6e4)}}
                />
                <button type="button" class="mini-pill" data-active="${"armed_away"===t.state?"true":"false"}" @click=${()=>this._callAlarm("alarm_arm_away")}>离家</button>
                <button type="button" class="mini-pill" data-active="${"armed_home"===t.state?"true":"false"}" @click=${()=>this._callAlarm("alarm_arm_home")}>在家</button>
                <button type="button" class="mini-pill" data-active="${"disarmed"===t.state?"true":"false"}" @click=${()=>this._callAlarm("alarm_disarm")}>撤防</button>
              </div>
            `}

        ${"camera"===a&&!n&&fa(i.entity_picture)?Vt`
              <img
                class="cam-preview"
                src="${fa(i.entity_picture)}"
                alt="${s}"
                loading="lazy"
                @click=${()=>ba(this,this.entityId)}
                @error=${t=>{t.target.style.display="none"}}
              />
            `:null}

        ${("select"===a||"input_select"===a)&&!n&&Array.isArray(i.options)&&i.options.length>0?Vt`
              <select
                class="select-ctrl"
                aria-label="${s}"
                .value=${t.state}
                @change=${t=>this._selectOption(a,t.target.value)}
              >
                ${i.options.map(e=>Vt`<option value="${String(e)}" ?selected=${t.state===String(e)}>${String(e)}</option>`)}
              </select>
            `:null}

        ${"number"!==a&&"input_number"!==a||n?null:Vt`
              <div class="climate-ctrl">
                <button
                  type="button"
                  class="step-btn"
                  aria-label="减小"
                  @click=${()=>{const e=Number(i.step??1)||1,s=Number(i.min??-1/0),n=Math.max(s,Math.round(100*((Number(t.state)||0)-e))/100);this._setNumberValue(a,n)}}
                >−</button>
                <input
                  type="number"
                  class="pin-input tabular"
                  style="text-align:center;"
                  min="${i.min??""}"
                  max="${i.max??""}"
                  step="${i.step??1}"
                  .value=${t.state}
                  @change=${t=>this._setNumberValue(a,Number(t.target.value))}
                />
                <button
                  type="button"
                  class="step-btn"
                  aria-label="增大"
                  @click=${()=>{const e=Number(i.step??1)||1,s=Number(i.max??1/0),n=Math.min(s,Math.round(100*((Number(t.state)||0)+e))/100);this._setNumberValue(a,n)}}
                >+</button>
              </div>
            `}

        ${M&&!n?Vt`
              <div class="slider-wrap">
                <input
                  type="range"
                  class="slider"
                  style="--pct:${S}%;"
                  min="0"
                  max="100"
                  .value=${String(S)}
                  aria-label="${s} 风速"
                  @input=${t=>{this._dragFanPct=Number(t.target.value)}}
                  @change=${t=>this._onFanPctCommit(Number(t.target.value))}
                />
                <span class="slider-val tabular">${S}%</span>
              </div>
            `:null}

        ${C&&!n?Vt`
              <div class="slider-wrap">
                <input
                  type="range"
                  class="slider"
                  style="--pct:${F}%;"
                  min="0"
                  max="100"
                  .value=${String(F)}
                  aria-label="${s} 音量"
                  @input=${t=>{this._dragVolume=Number(t.target.value)}}
                  @change=${t=>this._onVolumeCommit(Number(t.target.value))}
                />
                <span class="slider-val tabular">${F}%</span>
              </div>
            `:null}
      </article>
    `}}function Ki(t,e){const a=function(t){const e=String(t||"").trim();if(!e)return"";const a=e.match(/```(?:json)?\s*([\s\S]*?)```/i);if(a&&a[1])return a[1].trim();const i=e.indexOf("{"),s=e.indexOf("[");if(-1!==i&&(-1===s||i<s)){const t=e.lastIndexOf("}");if(t>i)return e.slice(i,t+1)}if(-1!==s){const t=e.lastIndexOf("]");if(t>s)return e.slice(s,t+1)}return e}(t);if(!a)return{ok:!1,matchedCount:0,totalCount:0,unmatchedIds:[],error:"请先粘贴 AI 生成或导出的户型 JSON。"};let i,s;try{i=JSON.parse(a)}catch(t){return{ok:!1,matchedCount:0,totalCount:0,unmatchedIds:[],error:`JSON 解析失败：${t instanceof Error?t.message:"JSON 格式错误"}`}}if(Array.isArray(i))s={rooms:i};else{if(!i||"object"!=typeof i)return{ok:!1,matchedCount:0,totalCount:0,unmatchedIds:[],error:"JSON 必须是包含 rooms 的对象，或房间数组。"};s=i}if(!Array.isArray(s.rooms)||0===s.rooms.length)return{ok:!1,matchedCount:0,totalCount:0,unmatchedIds:[],error:"未在 JSON 中找到有效的 rooms 房间列表。"};const n=Wa(s),r=n.rooms||[];if(!r.length)return{ok:!1,matchedCount:0,totalCount:0,unmatchedIds:[],error:"rooms 中缺少有效的 area_id 字段。"};const o=e?new Set(e):null,l=[];let d=0;if(o)for(const t of r)o.has(t.area_id)?d++:l.push(t.area_id);else d=r.length;return{ok:!0,config:n,matchedCount:d,totalCount:r.length,unmatchedIds:l}}async function Ji(t){return await new Promise(e=>{const a=new Image;a.crossOrigin="anonymous",a.onload=()=>{try{const t=160,i=Math.min(1,t/Math.max(a.naturalWidth||1,a.naturalHeight||1)),s=Math.max(16,Math.round((a.naturalWidth||t)*i)),n=Math.max(16,Math.round((a.naturalHeight||t)*i)),r=document.createElement("canvas");r.width=s,r.height=n;const o=r.getContext("2d");if(!o)return void e({rooms:[],widthMeters:12,heightMeters:8,error:"当前浏览器无法创建图像处理画布。"});o.fillStyle="#ffffff",o.fillRect(0,0,s,n),o.drawImage(a,0,0,s,n);const l=o.getImageData(0,0,s,n);e(function(t,e,a,i=12){const s=e*a;if(e<12||a<12||t.length<4*s)return{rooms:[],widthMeters:i,heightMeters:8,error:"图片分辨率过低，请使用清晰的户型图。"};const n=new Uint8Array(s);let r=0,o=0;for(let i=0;i<a;i++)for(let s=0;s<e;s++){const l=i*e+s,d=4*l,c=t[d+3]<64?255:Math.round(.299*t[d]+.587*t[d+1]+.114*t[d+2]);n[l]=c,0!==s&&0!==i&&s!==e-1&&i!==a-1||(r+=c,o++)}const l=(o?r/o:245)<110;let d=255,c=0;for(let t=0;t<s;t++)n[t]<d&&(d=n[t]),n[t]>c&&(c=n[t]);const p=c-d;if(p<28)return{rooms:[],widthMeters:i,heightMeters:8,error:"未能识别明显的墙体线条（对比度过低）。"};const h=l?Math.round(d+.45*p):Math.round(d+.52*p),u=new Uint8Array(s);let m=e,f=a,g=0,b=0;for(let t=0;t<a;t++)for(let a=0;a<e;a++){const i=t*e+a;(l?n[i]>=h:n[i]<=h)&&(u[i]=1,a<m&&(m=a),t<f&&(f=t),a>g&&(g=a),t>b&&(b=t))}const v=g-m+1,y=b-f+1;if(v<10||y<10)return{rooms:[],widthMeters:i,heightMeters:8,error:"未检测到有效外墙轮廓。"};const _=new Uint8Array(u);for(let t=f+1;t<b;t++)for(let a=m+1;a<g;a++){const i=t*e+a;u[i]||(u[i-1]&&u[i+1]||u[i-e]&&u[i+e])&&(_[i]=1)}const x=new Uint8Array(s),w=new Int32Array(s);let $=0,k=0;const A=t=>{x[t]||_[t]||(x[t]=1,w[k++]=t)};for(let t=0;t<e;t++)A(t),A((a-1)*e+t);for(let t=1;t<a-1;t++)A(t*e),A(t*e+(e-1));for(;$<k;){const t=w[$++],i=t%e,s=(t-i)/e;i>0&&A(t-1),i+1<e&&A(t+1),s>0&&A(t-e),s+1<a&&A(t+e)}const M=Math.max(24,Math.round(v*y*.018)),S=[];for(let t=f;t<=b;t++)for(let i=m;i<=g;i++){const s=t*e+i;if(x[s]||_[s])continue;$=0,k=0,x[s]=1,w[k++]=s;let n=i,r=i,o=t,l=t;for(;$<k;){const t=w[$++],i=t%e,s=(t-i)/e;i<n&&(n=i),i>r&&(r=i),s<o&&(o=s),s>l&&(l=s),i>0&&!x[t-1]&&!_[t-1]&&(x[t-1]=1,w[k++]=t-1),i+1<e&&!x[t+1]&&!_[t+1]&&(x[t+1]=1,w[k++]=t+1),s>0&&!x[t-e]&&!_[t-e]&&(x[t-e]=1,w[k++]=t-e),s+1<a&&!x[t+e]&&!_[t+e]&&(x[t+e]=1,w[k++]=t+e)}const d=k,c=r-n+1,p=l-o+1;d<M||c<4||p<4||(d/(c*p)<.35||S.push({nx:(n-m)/v,ny:(o-f)/y,nw:c/v,nh:p/y,areaRatio:d/(v*y)}))}S.sort((t,e)=>e.areaRatio-t.areaRatio);const C=S.slice(0,16),F=v/Math.max(1,y),E=F>=1?i:Math.max(4,Math.round(i*F*2)/2),N=F>=1?Math.max(4,Math.round(i/F*2)/2):i;return C.length?{rooms:C,widthMeters:E,heightMeters:N}:{rooms:[],widthMeters:E,heightMeters:N,error:"未找到封闭房间区域。可确认户型图外墙闭合无大缺口，或直接在画布手动调整房间位置。"}}(l.data,s,n))}catch{e({rooms:[],widthMeters:12,heightMeters:8,error:"图片跨域受限，无法读取像素；请先将户型图保存到本地后点击「导入本地户型图」。"})}},a.onerror=()=>{e({rooms:[],widthMeters:12,heightMeters:8,error:"图片加载失败，请检查链接或改用本地文件。"})},a.src=t})}function Gi(t){return Math.round(2*t)/2}Yi.properties={hass:{attribute:!1},entityId:{type:String},areaName:{type:String},templates:{attribute:!1},_dragBrightness:{state:!0},_dragKelvin:{state:!0},_dragPosition:{state:!0},_dragFanPct:{state:!0},_dragVolume:{state:!0},_alarmPin:{state:!0},_confirmUnlock:{state:!0}},Yi.styles=[ma,Ae`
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

      .template-info {
        overflow-wrap: anywhere;
        overflow: hidden;
        font-size: 13px;
        color: var(--hdp-text);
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

      .mini-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
      }

      .mini-pill {
        appearance: none;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-card);
        color: var(--hdp-text-secondary);
        font: inherit;
        font-size: 11px;
        font-weight: 600;
        padding: 4px 9px;
        border-radius: 999px;
        cursor: pointer;
        transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease;
      }

      .mini-pill:hover {
        border-color: var(--hdp-border-strong);
        color: var(--hdp-text);
      }

      .mini-pill[data-active="true"] {
        background: var(--tile-accent, var(--hdp-primary));
        border-color: var(--tile-accent, var(--hdp-primary));
        color: #0B1120;
      }

      .mini-pill--danger {
        color: #FB7185;
        border-color: rgba(251, 113, 133, 0.42);
      }

      .swatch-row {
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .swatch-dot {
        appearance: none;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        border: 1.5px solid rgba(255, 255, 255, 0.45);
        cursor: pointer;
        padding: 0;
        transition: transform 0.15s ease;
      }

      .swatch-dot:hover {
        transform: scale(1.18);
      }

      .pin-input {
        flex: 1 1 68px;
        min-width: 0;
        padding: 4px 8px;
        border-radius: 8px;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-card);
        color: var(--hdp-text);
        font: inherit;
        font-size: 11.5px;
      }

      .cam-preview {
        width: 100%;
        aspect-ratio: 16 / 9;
        object-fit: cover;
        border-radius: 10px;
        border: 1px solid var(--hdp-border);
        cursor: pointer;
        background: rgba(0, 0, 0, 0.2);
      }

      .select-ctrl {
        width: 100%;
        padding: 6px 9px;
        border-radius: 9px;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-card);
        color: var(--hdp-text);
        font: inherit;
        font-size: 12px;
        cursor: pointer;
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
    `],customElements.get("hdp-entity-tile")||customElements.define("hdp-entity-tile",Yi);const Zi={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};function Qi(){const t=new Float32Array(16);return t[0]=t[5]=t[10]=t[15]=1,t}function ts(t,e,a,i){return[t[0]*e+t[4]*a+t[8]*i+t[12],t[1]*e+t[5]*a+t[9]*i+t[13],t[2]*e+t[6]*a+t[10]*i+t[14]]}function es(t,e,a,i){const s=t[0]*e+t[4]*a+t[8]*i,n=t[1]*e+t[5]*a+t[9]*i,r=t[2]*e+t[6]*a+t[10]*i,o=Math.hypot(s,n,r)||1;return[s/o,n/o,r/o]}function as(t,e,a){const i=t.accessors?.[a];if(!i||void 0===i.bufferView)return null;const s=t.bufferViews?.[i.bufferView];if(!s)return null;const n=Zi[i.type]||1,r=(s.byteOffset||0)+(i.byteOffset||0),o=5126===i.componentType||5125===i.componentType?4:5123===i.componentType||5122===i.componentType?2:1,l=s.byteStride||n*o,d=new Array(i.count*n);for(let t=0;t<i.count;t++){const a=r+t*l;for(let s=0;s<n;s++){const r=a+s*o;if(r+o>e.byteLength)return null;let l=0;switch(i.componentType){case 5126:l=e.getFloat32(r,!0);break;case 5125:l=e.getUint32(r,!0);break;case 5123:l=e.getUint16(r,!0);break;case 5122:l=e.getInt16(r,!0);break;case 5121:l=e.getUint8(r);break;case 5120:l=e.getInt8(r);break;default:l=0}d[t*n+s]=l}}return{values:d,numComponents:n,count:i.count}}function is(t,e=8e4){if(t.byteLength<20)throw new Error("GLB 文件过小或已损坏");const a=new DataView(t),i=a.getUint32(0,!0),s=a.getUint32(4,!0);if(1179937895!==i||2!==s)throw new Error("仅支持 glTF 2.0 二进制格式（.glb）");let n=12,r=null,o=null;for(;n+8<=t.byteLength;){const e=a.getUint32(n,!0),i=a.getUint32(n+4,!0);if(n+=8,n+e>t.byteLength)break;if(1313821514===i){const a=new TextDecoder("utf-8").decode(new Uint8Array(t,n,e));r=JSON.parse(a)}else 5130562===i&&(o=t.slice(n,n+e));n+=e}if(!r||!o)throw new Error("GLB 缺少 JSON 或 BIN 数据块");const l=new DataView(o),d=[];let c=0,p=1/0,h=1/0,u=1/0,m=-1/0,f=-1/0,g=-1/0;const b=(t,a)=>{const i=r.nodes?.[t];if(!i)return;const s=function(t,e){const a=new Float32Array(16);for(let i=0;i<4;i++){const s=e[4*i],n=e[4*i+1],r=e[4*i+2],o=e[4*i+3];a[4*i]=t[0]*s+t[4]*n+t[8]*r+t[12]*o,a[4*i+1]=t[1]*s+t[5]*n+t[9]*r+t[13]*o,a[4*i+2]=t[2]*s+t[6]*n+t[10]*r+t[14]*o,a[4*i+3]=t[3]*s+t[7]*n+t[11]*r+t[15]*o}return a}(a,function(t){if(Array.isArray(t.matrix)&&16===t.matrix.length)return new Float32Array(t.matrix);const[e,a,i]=t.translation||[0,0,0],[s,n,r,o]=t.rotation||[0,0,0,1],[l,d,c]=t.scale||[1,1,1],p=s+s,h=n+n,u=r+r,m=s*p,f=s*h,g=s*u,b=n*h,v=n*u,y=r*u,_=o*p,x=o*h,w=o*u,$=Qi();return $[0]=(1-(b+y))*l,$[1]=(f+w)*l,$[2]=(g-x)*l,$[4]=(f-w)*d,$[5]=(1-(m+y))*d,$[6]=(v+_)*d,$[8]=(g+x)*c,$[9]=(v-_)*c,$[10]=(1-(m+b))*c,$[12]=e,$[13]=a,$[14]=i,$}(i));if(void 0!==i.mesh&&c<e){const t=r.meshes?.[i.mesh];for(const a of t?.primitives||[]){if(void 0!==a.mode&&4!==a.mode)continue;const t=a.attributes?.POSITION;if(void 0===t)continue;const i=as(r,l,t);if(!i||i.numComponents<3)continue;const n=void 0!==a.attributes?.NORMAL?as(r,l,a.attributes.NORMAL):null,o=void 0!==a.attributes?.COLOR_0?as(r,l,a.attributes.COLOR_0):null,b=void 0!==a.indices?as(r,l,a.indices):null,v=void 0!==a.material?r.materials?.[a.material]?.pbrMetallicRoughness?.baseColorFactor:void 0,y=v?v[0]:.88,_=v?v[1]:.87,x=v?v[2]:.84,w=b?b.count:i.count;for(let t=0;t+2<w&&c<e;t+=3){const e=b?b.values[t]:t,a=b?b.values[t+1]:t+1,r=b?b.values[t+2]:t+2,l=ts(s,i.values[3*e],i.values[3*e+1],i.values[3*e+2]),v=ts(s,i.values[3*a],i.values[3*a+1],i.values[3*a+2]),w=ts(s,i.values[3*r],i.values[3*r+1],i.values[3*r+2]),$=v[0]-l[0],k=v[1]-l[1],A=v[2]-l[2],M=w[0]-l[0],S=w[1]-l[1],C=w[2]-l[2];let F=k*C-A*S,E=A*M-$*C,N=$*S-k*M;const z=Math.hypot(F,E,N)||1;F/=z,E/=z,N/=z;const I=[l,v,w],T=[e,a,r];for(let t=0;t<3;t++){const e=I[t],a=T[t];e[0]<p&&(p=e[0]),e[0]>m&&(m=e[0]),e[1]<h&&(h=e[1]),e[1]>f&&(f=e[1]),e[2]<u&&(u=e[2]),e[2]>g&&(g=e[2]);let i=[F,E,N];n&&n.numComponents>=3&&a<n.count&&(i=es(s,n.values[3*a],n.values[3*a+1],n.values[3*a+2]));let r=y,l=_,c=x;if(o&&o.numComponents>=3&&a<o.count){const t=o.numComponents,e=o.values[a*t]>1.5||o.values[a*t+1]>1.5?255:1;r=o.values[a*t]/e,l=o.values[a*t+1]/e,c=o.values[a*t+2]/e}d.push(e[0],e[1],e[2],i[0],i[1],i[2],r,l,c,0)}c++}}}for(const t of i.children||[])b(t,s)},v=r.scene??0,y=r.scenes?.[v]?.nodes||r.nodes?.map((t,e)=>e)||[],_=Qi();for(const t of y)b(t,_);if(0===c)throw new Error("GLB 文件中未找到可渲染的三角网格");return{vertices:new Float32Array(d),triangleCount:c,bounds:{minX:p,minY:h,minZ:u,maxX:m,maxY:f,maxZ:g}}}function ss(t,e){const a=t.bounds,i=Math.max(.001,a.maxX-a.minX),s=Math.max(.001,a.maxZ-a.minZ),n=(a.minX+a.maxX)/2,r=(a.minZ+a.maxZ)/2,o=Math.max(3,e.width),l=Math.max(3,e.depth),d=(e.minX+e.maxX)/2,c=(e.minY+e.maxY)/2,p=.96*Math.min(o/i,l/s),h=new Float32Array(t.vertices);for(let t=0;t<h.length;t+=10)h[t]=d+(h[t]-n)*p,h[t+1]=.04+(h[t+1]-a.minY)*p,h[t+2]=c+(h[t+2]-r)*p;return h}const ns=[{key:"lights",field:"light_entities",label:"灯光"},{key:"covers",field:"cover_entities",label:"窗帘"},{key:"climates",field:"climate_entities",label:"空调"},{key:"fans",field:"fan_entities",label:"风扇"}],rs=[-2,-1,0,1,2,3,4],os=[{id:"architectural",name:"极简白模",desc:"苹果建筑沙盘质感",swatch:"linear-gradient(135deg,#F7F6F2 0%,#DEDBD2 55%,#4F6EF7 100%)"},{id:"nordic_warm",name:"原木暖居",desc:"奶油墙面与暖橡木",swatch:"linear-gradient(135deg,#F8F0E5 0%,#C8A47B 55%,#D1783D 100%)"},{id:"midnight_glass",name:"暗夜玻璃",desc:"深邃暗调霓虹灯光",swatch:"linear-gradient(135deg,#0F172A 0%,#28354E 55%,#60A5FA 100%)"},{id:"blueprint_cad",name:"蓝图极客",desc:"建筑工程线框网格",swatch:"linear-gradient(135deg,#091933 0%,#1E497A 55%,#5CD9FF 100%)"}],ls=[{id:"living",label:"客厅"},{id:"bedroom",label:"卧室"},{id:"study",label:"书房"},{id:"kitchen",label:"餐厨"},{id:"bathroom",label:"卫浴"},{id:"balcony",label:"阳台"},{id:"hallway",label:"玄关"}],ds=[{id:"north",label:"北窗"},{id:"south",label:"南窗"},{id:"east",label:"东窗"},{id:"west",label:"西窗"}],cs="hdp-scene3d-customizer-modal",ps="hdp_s3d_underlay";function hs(t){const e=String(t||"").trim();if(!e)return!1;if(e.startsWith("/"))return!e.startsWith("//");if(e.startsWith("data:image/"))return!0;try{const t=new URL(e);return"http:"===t.protocol||"https:"===t.protocol}catch{return!1}}function us(t){try{return t.url||t.community?(localStorage.setItem(ps,JSON.stringify(t)),!0):(localStorage.removeItem(ps),!0)}catch{return!1}}function ms(t){const e=document.getElementById(cs);e&&e.remove();const a=new Set(t.initialConfig.hidden_areas||[]),n=new Map(t.currentRooms.map(t=>[t.area_id,t])),r=t.allAreas&&t.allAreas.length>0?t.allAreas.map(t=>({...t,hidden:a.has(t.area_id)||t.hidden})):t.currentRooms.map(t=>({area_id:t.area_id,name:t.name,floor:t.floor,hidden:a.has(t.area_id),virtual_hint:Pa(t.name,t.area_id)})),o=new Map((t.initialConfig.rooms||[]).map(t=>[t.area_id,t])),l={style:t.initialConfig.style||"architectural",north_angle:Number(t.initialConfig.north_angle||0),camera_preset:t.initialConfig.camera_preset||"iso",show_labels:!1!==t.initialConfig.show_labels,show_time_scrubber:!1!==t.initialConfig.show_time_scrubber,floor_spacing:t.initialConfig.floor_spacing??2.9,hidden_areas:Array.from(a),custom_model_url:t.initialConfig.custom_model_url||"",rooms:r.map(t=>{const e=n.get(t.area_id),a=o.get(t.area_id);return e?{area_id:e.area_id,label:e.name,room_type:e.room_type,floor:e.floor,x:e.x,y:e.y,w:e.w,h:e.h,windows:[...e.windows],light_entities:a?.light_entities?[...a.light_entities]:void 0,cover_entities:a?.cover_entities?[...a.cover_entities]:void 0,climate_entities:a?.climate_entities?[...a.climate_entities]:void 0,fan_entities:a?.fan_entities?[...a.fan_entities]:void 0}:{area_id:t.area_id,label:t.name,room_type:"living",floor:t.floor,x:0,y:0,w:2.5,h:2,windows:["south"]}})},d=(()=>{const e=t.currentRooms,a=Array.from(new Set(e.map(t=>t.floor))).sort((t,e)=>t-e);if(a.includes(1))return 1;const i=new Map;for(const t of e)i.set(t.floor,(i.get(t.floor)||0)+1);let s=a[0]??1,n=-1;for(const t of a){const e=i.get(t)||0;e>n&&(n=e,s=t)}return s})();let c=d,p=t.currentRooms.find(t=>t.floor===d)?.area_id||t.currentRooms[0]?.area_id||l.rooms?.[0]?.area_id||"";const h=function(){try{const t=localStorage.getItem(ps);if(!t)return{url:"",opacity:45,community:""};const e=JSON.parse(t),a="string"==typeof e.url&&hs(e.url)?e.url:"";return{url:a,opacity:Math.max(0,Math.min(90,Number.isFinite(Number(e.opacity))?Number(e.opacity):45)),community:"string"==typeof e.community?e.community:""}}catch{return{url:"",opacity:45,community:""}}}();let u="",m="",f="",g="",b=!1,v=!1,y="lights",_="",x={padPct:6,scaleX:1,scaleY:1,spanX:4,spanY:3},w=!1;const $=document.createElement("div");$.id=cs,$.setAttribute("role","dialog"),$.setAttribute("aria-modal","true"),$.setAttribute("aria-label","定制 3D 光影户型");const k=function(){const t="function"==typeof window.hdpGetRoot?window.hdpGetRoot():null;if(t)return t;const e=document.querySelector("hdp-v6-app");return e?.shadowRoot?e.shadowRoot.querySelector(".app")||e:document.documentElement}();if(k&&"function"==typeof getComputedStyle){const t=getComputedStyle(k);for(const e of["--hdp-modal-bg","--hdp-card-bg","--hdp-surface-card","--hdp-surface-muted","--hdp-control-bg","--hdp-text","--hdp-text-secondary","--hdp-text-muted","--hdp-border","--hdp-primary","--hdp-primary-light","--hdp-font"]){const a=t.getPropertyValue(e).trim();a&&$.style.setProperty(e,a)}}const A=e=>{document.removeEventListener("keydown",M,!0),$.remove(),e&&t.onCancel()},M=t=>{"Escape"===t.key&&(t.preventDefault(),A(!0))},S=()=>{t.onPreview({...l,rooms:l.rooms?.map(t=>({...t,windows:t.windows?[...t.windows]:[]}))})},C=()=>{const e=new Set(l.hidden_areas||[]),a=(l.rooms||[]).filter(t=>!e.has(t.area_id)),n=Array.from(new Set(a.map(t=>t.floor??1))).sort((t,e)=>t-e);n.includes(c)||(c=n[0]??1);const o=a.filter(t=>(t.floor??1)===c),d=o.find(t=>t.area_id===p)||o[0]||a[0];d&&(p=d.area_id);let w=4,k=3;for(const t of o)w=Math.max(w,t.x+t.w),k=Math.max(k,t.y+t.h);const A=Math.max(4,w),M=Math.max(3,k),S=88/A,C=88/M;x={padPct:6,scaleX:S,scaleY:C,spanX:A,spanY:M};const F=o.map(t=>{const e=6+t.x*S,a=6+t.y*C,n=Math.max(10,t.w*S),r=Math.max(12,t.h*C),o=(t.windows||[]).length,l=t.area_id===p,d=l?`<span class="s3c-room-resize" data-s3c-resize="${s(t.area_id)}" title="拖动调整房间尺寸"></span>`:"";return`<button type="button" class="s3c-room-block" data-s3c-room="${s(t.area_id)}" data-selected="${l?"true":"false"}" style="left:${e.toFixed(1)}%;top:${a.toFixed(1)}%;width:${n.toFixed(1)}%;height:${r.toFixed(1)}%;">\n        <span>${i(t.label||t.area_id)}</span>\n        <small>${t.w}×${t.h}m · ${o}窗</small>\n        ${d}\n      </button>`}).join(""),E=os.map(t=>`\n      <button type="button" class="s3c-style-btn" data-s3c-style="${t.id}" data-active="${l.style===t.id?"true":"false"}">\n        <div class="s3c-swatch" style="background:${t.swatch}"></div>\n        <span class="s3c-style-name">${t.name}</span>\n        <span class="s3c-style-desc">${t.desc}</span>\n      </button>\n    `).join(""),N=n.length>0?`<div class="s3c-row" style="margin-bottom:8px;">\n          <span style="font-size:11px;font-weight:700;color:var(--hdp-text-secondary,#4B5563);">当前编辑楼层：</span>\n          ${n.map(t=>`<button type="button" class="s3c-pill" data-s3c-edit-floor="${t}" data-active="${c===t?"true":"false"}">${i(Ra(t))}</button>`).join("")}\n        </div>`:"",z=r.map(t=>{const a=e.has(t.area_id),n=t.virtual_hint?"<small>· 虚拟</small>":"";return`<button type="button" class="s3c-area-chip" data-s3c-toggle-area="${s(t.area_id)}" data-hidden="${a?"true":"false"}" title="点击切换该空间是否在 3D 户型中显示">\n        <span>${a?"✕":"✓"} ${i(t.name)}</span>${n}\n      </button>`}).join(""),I=Number(l.north_angle||0),T=Array.from(new Set([...rs,...n||[]])).sort((t,e)=>t-e),B=d?`\n        <div style="font-size:13px;font-weight:800;">选中房间：${i(d.label||d.area_id)}</div>\n        <div class="s3c-num-grid">\n          <div class="s3c-field">\n            <span>房间类型（家具）</span>\n            <select data-s3c-room-type>\n              ${ls.map(t=>`<option value="${t.id}"${d.room_type===t.id?" selected":""}>${t.label}</option>`).join("")}\n            </select>\n          </div>\n          <div class="s3c-field">\n            <span>所属楼层</span>\n            <select data-s3c-room-floor>\n              ${T.map(t=>`<option value="${t}"${(d.floor??1)===t?" selected":""}>${i(Ra(t))}</option>`).join("")}\n            </select>\n          </div>\n        </div>\n        <div class="s3c-num-grid">\n          <label class="s3c-field"><span>位置 X (m)</span><input type="number" step="0.1" min="0" max="24" value="${d.x}" data-s3c-dim="x"></label>\n          <label class="s3c-field"><span>位置 Y (m)</span><input type="number" step="0.1" min="0" max="24" value="${d.y}" data-s3c-dim="y"></label>\n          <label class="s3c-field"><span>宽度 W (m)</span><input type="number" step="0.1" min="1.5" max="10" value="${d.w}" data-s3c-dim="w"></label>\n          <label class="s3c-field"><span>进深 H (m)</span><input type="number" step="0.1" min="1.5" max="10" value="${d.h}" data-s3c-dim="h"></label>\n        </div>\n        <div>\n          <div style="font-size:11px;font-weight:600;color:var(--hdp-text-secondary,#4B5563);margin-bottom:6px;">开窗墙面（影响阳光射入与窗帘）</div>\n          <div class="s3c-row">\n            ${ds.map(t=>{const e=(d.windows||[]).includes(t.id);return`<button type="button" class="s3c-pill" data-s3c-wall="${t.id}" data-active="${e?"true":"false"}">${t.label}</button>`}).join("")}\n          </div>\n        </div>\n        ${t.availableEntities?(()=>{const e=ns.find(t=>t.key===y)||ns[0],a=t.availableEntities[e.key]||[],n=_.trim().toLowerCase(),r=a.filter(t=>!n||t.name.toLowerCase().includes(n)||t.entity_id.toLowerCase().includes(n)).sort((t,e)=>Number(e.area_id===d.area_id)-Number(t.area_id===d.area_id)||t.name.localeCompare(e.name)),o=d[e.field]||[],l=ns.reduce((t,e)=>t+(d[e.field]||[]).length,0),c=r.slice(0,60).map(t=>{const a=o.includes(t.entity_id),n=t.area_id===d.area_id;return`<label class="s3c-bind-item">\n              <input type="checkbox" data-s3c-bind-entity="${s(t.entity_id)}" data-field="${e.field}"${a?" checked":""}>\n              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${i(t.name)}</span>\n              ${n?'<span class="s3c-bind-badge">本区</span>':""}\n            </label>`}).join("");return`\n            <details class="s3c-bind-box" data-s3c-bind-details${v?" open":""}>\n              <summary>绑定实体（可选${l?` · 已自定义 ${l} 项`:" · 自动匹配"}）</summary>\n              <div style="display:grid;gap:6px;margin-top:8px;">\n                <div class="s3c-row" style="gap:4px;">\n                  ${ns.map(t=>{const e=(d[t.field]||[]).length;return`<button type="button" class="s3c-pill" style="padding:3px 9px;font-size:11px;" data-s3c-picker-domain="${t.key}" data-active="${y===t.key?"true":"false"}">${t.label}${e?` (${e})`:""}</button>`}).join("")}\n                  ${l?'<button type="button" class="s3c-pill" style="padding:3px 9px;font-size:11px;margin-left:auto;" data-s3c-picker-reset>恢复自动</button>':""}\n                </div>\n                <input type="search" class="s3c-input" style="padding:5px 8px;font-size:11px;" data-s3c-picker-search placeholder="筛选${e.label}名称或 ID…" value="${s(_)}">\n                <div class="s3c-bind-list">${c||'<div style="font-size:11px;color:var(--hdp-text-muted);padding:4px 0;">无匹配实体</div>'}</div>\n              </div>\n            </details>\n          `})():""}\n      `:'<div style="font-size:12px;color:var(--hdp-text-muted)">暂无可编辑房间</div>';$.innerHTML=`\n      <style>\n    #${cs} {\n      position: fixed;\n      inset: 0;\n      z-index: 10002;\n      background: rgba(10, 15, 28, 0.56);\n      backdrop-filter: blur(10px);\n      -webkit-backdrop-filter: blur(10px);\n      display: flex;\n      align-items: center;\n      justify-content: center;\n      padding: 16px;\n      font-family: var(--hdp-font, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);\n    }\n    #${cs} * { box-sizing: border-box; }\n    #${cs} .s3c-dialog {\n      width: min(860px, 96vw);\n      max-height: min(86dvh, 760px);\n      display: flex;\n      flex-direction: column;\n      border-radius: 18px;\n      background: var(--hdp-modal-bg, var(--hdp-card-bg, #ffffff));\n      color: var(--hdp-text, #1A1D26);\n      border: 1px solid var(--hdp-border, rgba(0, 0, 0, 0.1));\n      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.34);\n      overflow: hidden;\n    }\n    #${cs} .s3c-head {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 12px;\n      padding: 16px 20px;\n      border-bottom: 1px solid var(--hdp-border, rgba(0, 0, 0, 0.08));\n    }\n    #${cs} .s3c-title {\n      font-size: 16px;\n      font-weight: 800;\n      letter-spacing: -0.02em;\n    }\n    #${cs} .s3c-sub {\n      font-size: 12px;\n      color: var(--hdp-text-muted, #6B7280);\n      margin-top: 2px;\n    }\n    #${cs} .s3c-close {\n      appearance: none;\n      width: 34px;\n      height: 34px;\n      border-radius: 50%;\n      border: 1px solid var(--hdp-border, rgba(0,0,0,0.1));\n      background: var(--hdp-control-bg, rgba(127,127,127,0.08));\n      color: inherit;\n      font-size: 18px;\n      cursor: pointer;\n    }\n    #${cs} .s3c-body {\n      padding: 18px 20px;\n      overflow: auto;\n      display: grid;\n      gap: 18px;\n    }\n    #${cs} .s3c-section-title {\n      font-size: 12px;\n      font-weight: 800;\n      text-transform: uppercase;\n      letter-spacing: 0.04em;\n      color: var(--hdp-text-secondary, #4B5563);\n      margin-bottom: 8px;\n    }\n    #${cs} .s3c-styles {\n      display: grid;\n      grid-template-columns: repeat(4, minmax(0, 1fr));\n      gap: 10px;\n    }\n    @media (max-width: 640px) {\n      #${cs} .s3c-styles { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n    }\n    #${cs} .s3c-style-btn {\n      appearance: none;\n      text-align: left;\n      padding: 10px;\n      border-radius: 12px;\n      border: 1.5px solid var(--hdp-border, rgba(0,0,0,0.1));\n      background: var(--hdp-surface-card, var(--hdp-card-bg, #fff));\n      color: inherit;\n      cursor: pointer;\n      transition: all 0.16s ease;\n    }\n    #${cs} .s3c-style-btn[data-active="true"] {\n      border-color: var(--hdp-primary, #4F6EF7);\n      box-shadow: 0 0 0 3px var(--hdp-primary-light, rgba(79,110,247,0.16));\n    }\n    #${cs} .s3c-swatch {\n      height: 28px;\n      border-radius: 8px;\n      margin-bottom: 8px;\n      border: 1px solid rgba(127,127,127,0.18);\n    }\n    #${cs} .s3c-style-name { font-size: 13px; font-weight: 700; display: block; }\n    #${cs} .s3c-style-desc { font-size: 11px; color: var(--hdp-text-muted, #6B7280); display: block; margin-top: 2px; }\n    #${cs} .s3c-row {\n      display: flex;\n      flex-wrap: wrap;\n      align-items: center;\n      gap: 10px;\n    }\n    #${cs} .s3c-compass-box {\n      display: flex;\n      flex-wrap: wrap;\n      align-items: center;\n      gap: 12px;\n      padding: 12px 14px;\n      border-radius: 12px;\n      border: 1px solid var(--hdp-border, rgba(0,0,0,0.1));\n      background: var(--hdp-surface-muted, rgba(127,127,127,0.06));\n    }\n    #${cs} .s3c-compass-dial {\n      width: 44px;\n      height: 44px;\n      border-radius: 50%;\n      border: 1.5px solid var(--hdp-primary, #4F6EF7);\n      position: relative;\n      display: flex;\n      align-items: center;\n      justify-content: center;\n      font-size: 10px;\n      font-weight: 800;\n      color: var(--hdp-primary, #4F6EF7);\n      flex-shrink: 0;\n    }\n    #${cs} .s3c-compass-needle {\n      position: absolute;\n      inset: 4px;\n      display: flex;\n      justify-content: center;\n      pointer-events: none;\n    }\n    #${cs} .s3c-compass-needle::before {\n      content: 'N';\n      font-size: 9px;\n      line-height: 1;\n      color: #EF4444;\n      font-weight: 900;\n    }\n    #${cs} .s3c-pill {\n      appearance: none;\n      padding: 6px 11px;\n      border-radius: 999px;\n      border: 1px solid var(--hdp-border, rgba(0,0,0,0.12));\n      background: var(--hdp-surface-card, var(--hdp-card-bg, #fff));\n      color: inherit;\n      font: inherit;\n      font-size: 12px;\n      font-weight: 600;\n      cursor: pointer;\n    }\n    #${cs} .s3c-pill[data-active="true"] {\n      background: var(--hdp-primary, #4F6EF7);\n      border-color: var(--hdp-primary, #4F6EF7);\n      color: #fff;\n    }\n    #${cs} .s3c-editor-grid {\n      display: grid;\n      grid-template-columns: minmax(0, 1.25fr) minmax(240px, 1fr);\n      gap: 14px;\n    }\n    @media (max-width: 720px) {\n      #${cs} .s3c-editor-grid { grid-template-columns: 1fr; }\n    }\n    #${cs} .s3c-underlay-panel {\n      display: grid;\n      gap: 8px;\n      padding: 10px 12px;\n      margin-bottom: 10px;\n      border-radius: 12px;\n      border: 1px solid var(--hdp-border, rgba(0,0,0,0.1));\n      background: var(--hdp-surface-muted, rgba(127,127,127,0.05));\n    }\n    #${cs} .s3c-underlay-row {\n      display: flex;\n      flex-wrap: wrap;\n      align-items: center;\n      gap: 8px;\n    }\n    #${cs} .s3c-input {\n      flex: 1 1 200px;\n      min-width: 0;\n      padding: 7px 10px;\n      border-radius: 9px;\n      border: 1px solid var(--hdp-border, rgba(0,0,0,0.15));\n      background: var(--hdp-surface-card, var(--hdp-card-bg, #fff));\n      color: inherit;\n      font: inherit;\n      font-size: 12px;\n    }\n    #${cs} .s3c-file-label {\n      display: inline-flex;\n      align-items: center;\n      justify-content: center;\n      gap: 4px;\n      padding: 6px 11px;\n      border-radius: 999px;\n      border: 1px solid var(--hdp-border, rgba(0,0,0,0.14));\n      background: var(--hdp-surface-card, var(--hdp-card-bg, #fff));\n      color: inherit;\n      font-size: 12px;\n      font-weight: 600;\n      cursor: pointer;\n      white-space: nowrap;\n    }\n    #${cs} .s3c-file-label input[type="file"] {\n      display: none;\n    }\n    #${cs} .s3c-underlay-note {\n      font-size: 11px;\n      line-height: 1.45;\n      color: var(--hdp-text-muted, #6B7280);\n    }\n    #${cs} .s3c-pill--accent {\n      background: color-mix(in srgb, var(--hdp-primary, #4F6EF7) 14%, transparent);\n      border-color: color-mix(in srgb, var(--hdp-primary, #4F6EF7) 42%, transparent);\n      color: var(--hdp-primary, #4F6EF7);\n    }\n    #${cs} .s3c-json-area {\n      width: 100%;\n      min-height: 92px;\n      padding: 8px 10px;\n      border-radius: 9px;\n      border: 1px solid var(--hdp-border, rgba(0,0,0,0.15));\n      background: var(--hdp-surface-card, var(--hdp-card-bg, #fff));\n      color: inherit;\n      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;\n      font-size: 11px;\n      line-height: 1.45;\n      resize: vertical;\n    }\n    #${cs} .s3c-area-grid {\n      display: flex;\n      flex-wrap: wrap;\n      gap: 6px;\n    }\n    #${cs} .s3c-area-chip {\n      appearance: none;\n      display: inline-flex;\n      align-items: center;\n      gap: 5px;\n      padding: 5px 10px;\n      border-radius: 999px;\n      border: 1px solid var(--hdp-border, rgba(0,0,0,0.14));\n      background: var(--hdp-surface-card, var(--hdp-card-bg, #fff));\n      color: inherit;\n      font: inherit;\n      font-size: 11.5px;\n      font-weight: 600;\n      cursor: pointer;\n    }\n    #${cs} .s3c-area-chip[data-hidden="true"] {\n      opacity: 0.48;\n      text-decoration: line-through;\n      border-style: dashed;\n    }\n    #${cs} .s3c-area-chip small {\n      font-size: 10px;\n      color: var(--hdp-text-muted, #6B7280);\n    }\n    #${cs} .s3c-underlay-img {\n      position: absolute;\n      inset: 0;\n      width: 100%;\n      height: 100%;\n      object-fit: contain;\n      pointer-events: none;\n      z-index: 0;\n    }\n    #${cs} .s3c-plan-canvas {\n      position: relative;\n      min-height: 260px;\n      border-radius: 12px;\n      border: 1px solid var(--hdp-border, rgba(0,0,0,0.1));\n      background:\n        linear-gradient(to right, rgba(127,127,127,0.08) 1px, transparent 1px),\n        linear-gradient(to bottom, rgba(127,127,127,0.08) 1px, transparent 1px),\n        var(--hdp-surface-muted, rgba(127,127,127,0.05));\n      background-size: 24px 24px;\n      overflow: hidden;\n      padding: 12px;\n    }\n    #${cs} .s3c-room-block {\n      position: absolute;\n      z-index: 1;\n      border-radius: 8px;\n      border: 1.5px solid var(--hdp-border, rgba(79,110,247,0.28));\n      background: var(--hdp-surface-card, rgba(255,255,255,0.9));\n      color: inherit;\n      font: inherit;\n      font-size: 11px;\n      font-weight: 700;\n      display: flex;\n      flex-direction: column;\n      align-items: center;\n      justify-content: center;\n      cursor: pointer;\n      padding: 4px;\n      text-align: center;\n      transition: border-color 0.14s ease, box-shadow 0.14s ease, background 0.14s ease;\n    }\n    #${cs} .s3c-plan-canvas[data-has-underlay="true"] .s3c-room-block {\n      background: color-mix(in srgb, var(--hdp-surface-card, #ffffff) 62%, transparent);\n      border-color: color-mix(in srgb, var(--hdp-primary, #4F6EF7) 68%, transparent);\n      backdrop-filter: blur(2px);\n    }\n    #${cs} .s3c-room-block[data-selected="true"] {\n      border-color: var(--hdp-primary, #4F6EF7);\n      box-shadow: 0 0 0 3px var(--hdp-primary-light, rgba(79,110,247,0.2));\n      z-index: 2;\n    }\n    #${cs} .s3c-room-block small {\n      font-size: 10px;\n      font-weight: 500;\n      color: var(--hdp-text-muted, #6B7280);\n    }\n    #${cs} .s3c-room-block {\n      touch-action: none;\n      cursor: grab;\n      user-select: none;\n    }\n    #${cs} .s3c-room-block:active { cursor: grabbing; }\n    #${cs} .s3c-room-resize {\n      position: absolute;\n      right: 1px;\n      bottom: 1px;\n      width: 12px;\n      height: 12px;\n      border-radius: 3px 0 6px 0;\n      background: var(--hdp-primary, #4F6EF7);\n      opacity: 0.78;\n      cursor: nwse-resize;\n      border: 1px solid #fff;\n    }\n    #${cs} .s3c-room-resize:hover { opacity: 1; }\n    #${cs} .s3c-bind-box {\n      border-top: 1px dashed var(--hdp-border, rgba(0,0,0,0.12));\n      padding-top: 8px;\n    }\n    #${cs} .s3c-bind-box summary {\n      font-size: 11px;\n      font-weight: 700;\n      color: var(--hdp-text-secondary, #4B5563);\n      cursor: pointer;\n      user-select: none;\n    }\n    #${cs} .s3c-bind-list {\n      max-height: 132px;\n      overflow-y: auto;\n      display: grid;\n      gap: 4px;\n      margin-top: 6px;\n    }\n    #${cs} .s3c-bind-item {\n      display: flex;\n      align-items: center;\n      gap: 6px;\n      padding: 4px 6px;\n      border-radius: 7px;\n      border: 1px solid var(--hdp-border, rgba(0,0,0,0.1));\n      background: var(--hdp-surface-card, var(--hdp-card-bg, #fff));\n      font-size: 11px;\n      cursor: pointer;\n    }\n    #${cs} .s3c-bind-item input { margin: 0; accent-color: var(--hdp-primary, #4F6EF7); }\n    #${cs} .s3c-bind-badge {\n      margin-left: auto;\n      padding: 1px 5px;\n      border-radius: 999px;\n      font-size: 9.5px;\n      font-weight: 700;\n      color: var(--hdp-primary, #4F6EF7);\n      background: color-mix(in srgb, var(--hdp-primary, #4F6EF7) 14%, transparent);\n    }\n    #${cs} .s3c-inspector {\n      padding: 12px;\n      border-radius: 12px;\n      border: 1px solid var(--hdp-border, rgba(0,0,0,0.1));\n      background: var(--hdp-surface-muted, rgba(127,127,127,0.05));\n      display: grid;\n      gap: 10px;\n      align-content: start;\n    }\n    #${cs} .s3c-num-grid {\n      display: grid;\n      grid-template-columns: repeat(2, minmax(0, 1fr));\n      gap: 8px;\n    }\n    #${cs} .s3c-field {\n      display: flex;\n      flex-direction: column;\n      gap: 4px;\n      font-size: 11px;\n      font-weight: 600;\n      color: var(--hdp-text-secondary, #4B5563);\n    }\n    #${cs} .s3c-field input,\n    #${cs} .s3c-field select {\n      width: 100%;\n      padding: 6px 8px;\n      border-radius: 8px;\n      border: 1px solid var(--hdp-border, rgba(0,0,0,0.15));\n      background: var(--hdp-surface-card, var(--hdp-card-bg, #fff));\n      color: inherit;\n      font: inherit;\n      font-size: 12px;\n    }\n    #${cs} .s3c-foot {\n      display: flex;\n      flex-wrap: wrap;\n      align-items: center;\n      justify-content: space-between;\n      gap: 10px;\n      padding: 14px 20px;\n      border-top: 1px solid var(--hdp-border, rgba(0,0,0,0.08));\n    }\n    #${cs} .s3c-btn {\n      appearance: none;\n      padding: 9px 16px;\n      border-radius: 10px;\n      border: 1px solid var(--hdp-border, rgba(0,0,0,0.14));\n      background: var(--hdp-control-bg, transparent);\n      color: inherit;\n      font: inherit;\n      font-size: 13px;\n      font-weight: 700;\n      cursor: pointer;\n    }\n    #${cs} .s3c-btn--primary {\n      background: var(--hdp-primary, #4F6EF7);\n      border-color: var(--hdp-primary, #4F6EF7);\n      color: #fff;\n    }\n  </style>\n      <div class="s3c-dialog">\n        <div class="s3c-head">\n          <div>\n            <div class="s3c-title">千人千面 · 定制 3D 光影户型</div>\n            <div class="s3c-sub">实时预览风格、罗盘朝向与房间开窗，保存后同步至 Lovelace 与分享码</div>\n          </div>\n          <button type="button" class="s3c-close" data-s3c-action="cancel" aria-label="关闭定制窗口">×</button>\n        </div>\n        <div class="s3c-body">\n          <div>\n            <div class="s3c-section-title">1. 美术风格</div>\n            <div class="s3c-styles">${E}</div>\n          </div>\n          <div>\n            <div class="s3c-section-title">2. 房屋朝向罗盘（校准真实太阳入射角）</div>\n            <div class="s3c-compass-box">\n              <div class="s3c-compass-dial">\n                <span class="s3c-compass-needle" style="transform:rotate(${I}deg)"></span>\n                <span>${I}°</span>\n              </div>\n              <input type="range" min="0" max="355" step="5" value="${I}" data-s3c-north style="flex:1;min-width:140px;accent-color:var(--hdp-primary,#4F6EF7);">\n              <div class="s3c-row">\n                ${[{deg:0,label:"坐北朝南"},{deg:90,label:"坐西朝东"},{deg:180,label:"坐南朝北"},{deg:270,label:"坐东朝西"}].map(t=>`<button type="button" class="s3c-pill" data-s3c-north-preset="${t.deg}" data-active="${I===t.deg?"true":"false"}">${t.label}</button>`).join("")}\n              </div>\n            </div>\n          </div>\n          <div>\n            <div class="s3c-section-title">3. 可视化户型编排（支持小区搜索、底图描图、自动识别生成布局与多楼层）</div>\n            <div class="s3c-underlay-panel">\n              <div class="s3c-underlay-row">\n                <input\n                  type="search"\n                  class="s3c-input"\n                  data-s3c-community\n                  placeholder="输入小区名/户型，如：万科翡翠公园 3室2厅"\n                  value="${s(h.community)}"\n                >\n                <button type="button" class="s3c-pill" data-s3c-search="baidu">百度图片</button>\n                <button type="button" class="s3c-pill" data-s3c-search="bing">必应图片</button>\n                <button type="button" class="s3c-pill" data-s3c-search="ke">贝壳找房</button>\n              </div>\n              <div class="s3c-underlay-row">\n                <label class="s3c-file-label">\n                  导入本地户型图\n                  <input type="file" accept="image/*" data-s3c-underlay-file>\n                </label>\n                <input\n                  type="url"\n                  class="s3c-input"\n                  data-s3c-underlay-url\n                  placeholder="或粘贴图片链接（https:// 或 /local/...）"\n                  value="${s(h.url.startsWith("data:")?"":h.url)}"\n                >\n                <label class="s3c-underlay-row" style="gap:6px;font-size:11px;font-weight:600;color:var(--hdp-text-secondary,#4B5563);">\n                  <span>透明度</span>\n                  <input type="range" min="0" max="90" step="5" value="${h.opacity}" data-s3c-underlay-opacity style="width:76px;accent-color:var(--hdp-primary,#4F6EF7);">\n                  <span data-s3c-underlay-opacity-val style="min-width:28px;font-variant-numeric:tabular-nums;">${h.opacity}%</span>\n                </label>\n                ${h.url?`<button type="button" class="s3c-pill s3c-pill--accent" data-s3c-detect-rooms${b?" disabled":""}>${b?"识别中…":"✦ 从底图生成布局"}</button>`:""}\n                ${h.url?'<button type="button" class="s3c-pill" data-s3c-underlay-clear>清除底图</button>':""}\n              </div>\n              ${u?`<div class="s3c-underlay-note">${i(u)}</div>`:""}\n            </div>\n            ${N}\n            <div class="s3c-editor-grid">\n              <div class="s3c-plan-canvas" data-has-underlay="${h.url?"true":"false"}">\n                ${h.url?`<img class="s3c-underlay-img" src="${s(h.url)}" alt="户型底图" style="opacity:${(h.opacity/100).toFixed(2)};">`:""}\n                ${F}\n              </div>\n              <div class="s3c-inspector">${B}</div>\n            </div>\n            <div class="s3c-underlay-panel" style="margin-top:10px;margin-bottom:0;">\n              <div class="s3c-underlay-row" style="justify-content:space-between;">\n                <span style="font-size:12px;font-weight:700;">AI 读图生成精确户型 / JSON 导入导出</span>\n                <div class="s3c-underlay-row" style="gap:6px;">\n                  <button type="button" class="s3c-pill s3c-pill--accent" data-s3c-copy-ai-prompt>✦ 复制 AI 读图提示词</button>\n                  <button type="button" class="s3c-pill" data-s3c-export-json>导出当前 JSON</button>\n                  <button type="button" class="s3c-pill" data-s3c-import-json>导入并预览</button>\n                </div>\n              </div>\n              <textarea\n                class="s3c-json-area"\n                data-s3c-json-input\n                placeholder="将 AI 识别户型图返回的 JSON（支持直接粘贴 json 代码块）粘贴到此，点击「导入并预览」即可 1:1 还原比例与朝向…"\n              >${i(g)}</textarea>\n              <div class="s3c-underlay-note">${i(f||"推荐：复制提示词后与 CAD / 贝壳户型图一并发给 Gemini、ChatGPT 或豆包，无需裁剪修图即可生成精确房间比例。")}</div>\n            </div>\n          </div>\n          <div>\n            <div class="s3c-row" style="justify-content:space-between;margin-bottom:8px;">\n              <div class="s3c-section-title" style="margin-bottom:0;">4. 空间显示（可隐藏机柜/弱电等虚拟空间）</div>\n              <button type="button" class="s3c-pill" data-s3c-auto-hide-virtual>一键隐藏虚拟空间</button>\n            </div>\n            <div class="s3c-area-grid">${z}</div>\n          </div>\n          <div>\n            <div class="s3c-section-title">5. 第三方 3D 户型模型（可选，支持 .glb 二进制格式）</div>\n            <div class="s3c-underlay-panel" style="margin-bottom:0;">\n              <div class="s3c-underlay-row">\n                <label class="s3c-file-label">\n                  本地预览 .glb\n                  <input type="file" accept=".glb,model/gltf-binary" data-s3c-glb-file>\n                </label>\n                <input\n                  type="url"\n                  class="s3c-input"\n                  data-s3c-glb-url\n                  placeholder="填写持久化模型路径（如 /local/home.glb 或 https://...）"\n                  value="${s(l.custom_model_url||"")}"\n                >\n                ${l.custom_model_url?'<button type="button" class="s3c-pill" data-s3c-glb-clear>恢复程序户型</button>':""}\n              </div>\n              <div class="s3c-underlay-note">${i(m||"支持 Sweet Home 3D / Blender / 酷家乐导出的 glTF 2.0 (.glb) 文件；加载后自动接收实时太阳光影与房间灯光。")}</div>\n            </div>\n          </div>\n          <div>\n            <div class="s3c-section-title">6. 默认视角、层间距与显示项</div>\n            <div class="s3c-row">\n              ${[{id:"iso",label:"斜45° 沙盘"},{id:"top",label:"俯视平面"},{id:"low",label:"低角沉浸"}].map(t=>`<button type="button" class="s3c-pill" data-s3c-cam="${t.id}" data-active="${l.camera_preset===t.id?"true":"false"}">${t.label}</button>`).join("")}\n              <button type="button" class="s3c-pill" data-s3c-toggle="show_labels" data-active="${!1!==l.show_labels?"true":"false"}">房间浮动标签</button>\n              <button type="button" class="s3c-pill" data-s3c-toggle="show_time_scrubber" data-active="${!1!==l.show_time_scrubber?"true":"false"}">24h 光影时间轴</button>\n              <label class="s3c-underlay-row" style="gap:6px;font-size:11px;font-weight:600;color:var(--hdp-text-secondary,#4B5563);">\n                <span>叠放层间距</span>\n                <input type="range" min="2.0" max="5.0" step="0.1" value="${l.floor_spacing??2.9}" data-s3c-floor-spacing style="width:92px;accent-color:var(--hdp-primary,#4F6EF7);">\n                <span data-s3c-floor-spacing-val style="min-width:34px;font-variant-numeric:tabular-nums;">${(l.floor_spacing??2.9).toFixed(1)}m</span>\n              </label>\n            </div>\n          </div>\n        </div>\n        <div class="s3c-foot">\n          <button type="button" class="s3c-btn" data-s3c-action="reset">恢复自动户型</button>\n          <div class="s3c-row">\n            <button type="button" class="s3c-btn" data-s3c-action="cancel">取消</button>\n            <button type="button" class="s3c-btn s3c-btn--primary" data-s3c-action="save">保存并应用</button>\n          </div>\n        </div>\n      </div>\n    `};$.addEventListener("click",e=>{const a=e.target;if(!a)return;if(a===$)return void A(!0);const i=a.closest("[data-s3c-action]");if(i){const e=i.getAttribute("data-s3c-action");if("cancel"===e)A(!0);else if("save"===e)t.onSave({...l,rooms:l.rooms?.map(t=>({...t,windows:t.windows?[...t.windows]:[]}))}),A(!1);else if("reset"===e){const e=t.onResetAuto();l.style=e.style||"architectural",l.north_angle=e.north_angle||0,l.camera_preset=e.camera_preset||"iso",l.show_labels=!1!==e.show_labels,l.show_time_scrubber=!1!==e.show_time_scrubber,l.floor_spacing=e.floor_spacing??2.9,l.hidden_areas=[],l.custom_model_url="",l.rooms=e.rooms?e.rooms.map(t=>({...t,windows:t.windows?[...t.windows]:[]})):void 0,m="",C(),S()}return}const s=a.closest("[data-s3c-picker-domain]");if(s)return v=!0,y=s.getAttribute("data-s3c-picker-domain")||"lights",void C();if(a.closest("[data-s3c-picker-reset]")){const t=(l.rooms||[]).find(t=>t.area_id===p);return void(t&&(delete t.light_entities,delete t.cover_entities,delete t.climate_entities,delete t.fan_entities,v=!0,C(),S()))}const n=a.closest("[data-s3c-edit-floor]");if(n){c=Number(n.getAttribute("data-s3c-edit-floor")||1);const t=(l.rooms||[]).find(t=>!(l.hidden_areas||[]).includes(t.area_id)&&(t.floor??1)===c);return t&&(p=t.area_id),void C()}const o=a.closest("[data-s3c-toggle-area]");if(o){const t=o.getAttribute("data-s3c-toggle-area")||"",e=new Set(l.hidden_areas||[]);return e.has(t)?e.delete(t):e.size<r.length-1&&e.add(t),l.hidden_areas=Array.from(e),C(),void S()}if(a.closest("[data-s3c-auto-hide-virtual]")){const t=new Set(l.hidden_areas||[]);for(const e of r)(e.virtual_hint||Pa(e.name,e.area_id))&&t.size<r.length-1&&t.add(e.area_id);return l.hidden_areas=Array.from(t),C(),void S()}if(a.closest("[data-s3c-detect-rooms]")&&h.url&&!b)return b=!0,u="正在分析户型图墙体与封闭空间…",C(),void Ji(h.url).then(t=>{if(b=!1,t.error||!t.rooms.length)return u=t.error||"未能从该图片识别出封闭房间。",void C();const e=function(t,e,a){if(!e.rooms.length)return{nextRooms:t,matchedCount:0,detectedCount:0};const i=t=>"living"===t?6:"bedroom"===t?5:"kitchen"===t?4:"study"===t?3:"balcony"===t?2:"hallway"===t?1:0,s=t.map((t,e)=>({r:t,idx:e})).filter(({r:t})=>void 0===a||(t.floor??1)===a).sort((t,e)=>i(e.r.room_type)-i(t.r.room_type)),n=t.map(t=>({...t,windows:t.windows?[...t.windows]:[]})),r=Math.min(s.length,e.rooms.length);for(let t=0;t<r;t++){const a=e.rooms[t],i=s[t].idx,r=Math.max(0,Math.min(20,Gi(a.nx*e.widthMeters))),o=Math.max(0,Math.min(20,Gi(a.ny*e.heightMeters))),l=Math.max(1.5,Math.min(10,Gi(a.nw*e.widthMeters))),d=Math.max(1.5,Math.min(10,Gi(a.nh*e.heightMeters))),c=[];a.ny+a.nh>.86&&c.push("south"),a.ny<.14&&c.push("north"),a.nx+a.nw>.86&&c.push("east"),a.nx<.14&&c.push("west"),n[i]={...n[i],x:r,y:o,w:l,h:d,windows:c.length?c:n[i].windows}}return{nextRooms:n,matchedCount:r,detectedCount:e.rooms.length}}(l.rooms||[],t,c);l.rooms=e.nextRooms,u=`已识别 ${e.detectedCount} 个空间，并自动对齐当前楼层 ${e.matchedCount} 个房间（可继续手动微调位置与窗户）。`,C(),S()});if(a.closest("[data-s3c-glb-clear]"))return l.custom_model_url="",m="已恢复为程序化 3D 光影户型。",t.onCustomModelParsed?.(null,""),C(),void S();if(a.closest("[data-s3c-copy-ai-prompt]")){const t=function(t,e){const a=t.map(t=>{const e=Ra(t.floor),a=t.virtual_hint?"（疑似虚拟空间，如不在户型图内可放入 hidden_areas）":"";return`- \`${t.area_id}\` — ${t.name}（默认楼层: ${t.floor} / ${e}）${a}`});return["请根据我上传的户型图，为 Home Assistant 的 **Hass Dashboard Pro 3D 光影户型** 生成精确比例的 JSON 布局配置。","","## 我家 HA 里的真实区域清单（请只使用下列 `area_id`）",...a,"","## 坐标与输出规则","1. **直接读取图中的真实毫米/米尺寸**（如 `13440 × 11520 mm` 即 `13.4 × 11.5 m`），单位统一换算为 **米（保留 1 位小数）**。","2. **坐标系**：左上角为原点 `(x=0, y=0)`，`x` 向右递增，`y` 向下递增；相邻房间边界尽量首尾相接、不要重叠。","3. **只输出一段合法的纯 JSON**（不要写解释文字，也不要加注释）。格式如下：","```json","{",'  "north_angle": 0,','  "hidden_areas": ["可选：不在户型图中的虚拟区域 area_id，例如机柜"],','  "rooms": [',"    {",'      "area_id": "真实 area_id",','      "label": "房间中文名",','      "room_type": "living | bedroom | study | kitchen | bathroom | balcony | hallway",','      "floor": 1,','      "x": 0,','      "y": 0,','      "w": 3.4,','      "h": 2.6,','      "windows": ["north", "south", "east", "west"]',"    }","  ]","}","```","4. "+(void 0!==e?`当前优先还原楼层 \`${e}\`（${Ra(e)}）；如图片包含其他楼层，请同时标注对应 \`floor\` 数值（地下室填 \`-1\`/\`-2\`，二楼填 \`2\`）。`:"单层户型 `floor` 填 `1`；地下室/地库填 `-1`/`-2`，复式二楼填 `2`，三楼/阁楼填 `3`。"),"5. `windows` 只填真正面向室外/采光面的墙（`north` 上、`south` 下、`west` 左、`east` 右），内部共用墙不要加窗。","6. `north_angle`：`0` 表示图上方为北（坐北朝南），`180` 表示图上方为南，可根据图中指北针填写（默认 `0`）。","7. 若某个 HA 区域在图片中是合并大空间（例如客餐厅一体），请合理按比例拆分为相邻的两个矩形。"].join("\n")}(r,c);return f="提示词已生成：请连同户型图发给多模态 AI（Gemini / ChatGPT / 豆包等），再把返回的 JSON 粘贴到上方并点击「导入并预览」。",navigator.clipboard&&"function"==typeof navigator.clipboard.writeText?navigator.clipboard.writeText(t).then(()=>{f="已复制 AI 读图提示词！请连同户型图发给多模态 AI，再把返回的 JSON 粘贴到上方点击「导入并预览」。";const t=$.querySelector("[data-s3c-json-input]")?.nextElementSibling;t&&(t.textContent=f)}).catch(()=>{g=t,f="当前环境无法自动写入剪贴板，已填入文本框，请全选复制（Ctrl+C）。",C()}):(g=t,f="已将提示词填入文本框，请全选复制（Ctrl+C）。"),void C()}if(a.closest("[data-s3c-export-json]"))return g=function(t){const e={style:t.style||"architectural",north_angle:Number(t.north_angle||0),floor_spacing:t.floor_spacing??2.9,hidden_areas:t.hidden_areas||[],rooms:(t.rooms||[]).map(t=>{const e={area_id:t.area_id,label:t.label,room_type:t.room_type,floor:t.floor??1,x:t.x,y:t.y,w:t.w,h:t.h,windows:t.windows||[]};return t.light_entities?.length&&(e.light_entities=t.light_entities),t.cover_entities?.length&&(e.cover_entities=t.cover_entities),t.climate_entities?.length&&(e.climate_entities=t.climate_entities),t.fan_entities?.length&&(e.fan_entities=t.fan_entities),e})};return JSON.stringify(e,null,2)}(l),f="已导出当前户型配置 JSON（含朝向、隐藏空间与全部房间坐标）。",navigator.clipboard&&"function"==typeof navigator.clipboard.writeText&&navigator.clipboard.writeText(g).then(()=>{f="已导出并复制当前户型 JSON 到剪贴板，可用于备份或分享。";const t=$.querySelector("[data-s3c-json-input]")?.nextElementSibling;t&&(t.textContent=f)}).catch(()=>{}),void C();if(a.closest("[data-s3c-import-json]")){const t=$.querySelector("[data-s3c-json-input]");g=t?.value??g;const e=Ki(g,r.map(t=>t.area_id));if(!e.ok||!e.config)return f=e.error||"导入失败，请检查 JSON 格式。",void C();const a=e.config;if(a.style&&(l.style=a.style),void 0!==a.north_angle&&(l.north_angle=a.north_angle),void 0!==a.hidden_areas){const t=new Set(r.map(t=>t.area_id));l.hidden_areas=a.hidden_areas.filter(e=>t.has(e))}if(a.rooms&&a.rooms.length){const t=new Map(a.rooms.map(t=>[t.area_id,t]));l.rooms=(l.rooms||[]).map(e=>{const a=t.get(e.area_id);return a?{...e,label:a.label||e.label,room_type:a.room_type||e.room_type,floor:void 0!==a.floor?a.floor:e.floor,x:a.x,y:a.y,w:a.w,h:a.h,windows:void 0!==a.windows?[...a.windows]:e.windows}:e})}const i=e.unmatchedIds.length?`（已忽略 ${e.unmatchedIds.length} 个未匹配区域：${e.unmatchedIds.slice(0,3).join(", ")}）`:"";return f=`已导入并实时预览 ${e.matchedCount} 个房间${i}。确认无误后点击右下角「保存并应用」。`,C(),void S()}const d=a.closest("[data-s3c-style]");if(d)return l.style=d.getAttribute("data-s3c-style"),C(),void S();const _=a.closest("[data-s3c-north-preset]");if(_)return l.north_angle=Number(_.getAttribute("data-s3c-north-preset")||0),C(),void S();const x=a.closest("[data-s3c-cam]");if(x)return l.camera_preset=x.getAttribute("data-s3c-cam"),C(),void S();const k=a.closest("[data-s3c-toggle]");if(k){const t=k.getAttribute("data-s3c-toggle");return l[t]=!1===l[t],C(),void S()}const M=a.closest("[data-s3c-room]");if(M)return w?void(w=!1):(p=M.getAttribute("data-s3c-room")||"",void C());const F=a.closest("[data-s3c-search]");if(F){const t=F.getAttribute("data-s3c-search"),e=$.querySelector("[data-s3c-community]");h.community=(e?.value||h.community).trim(),us(h);const a=function(t,e){const a=String(e||"").trim(),i=a?`${a} 户型图`:"小区 户型图";return"baidu"===t?`https://image.baidu.com/search/index?tn=baiduimage&word=${encodeURIComponent(i)}`:"bing"===t?`https://www.bing.com/images/search?q=${encodeURIComponent(i)}`:`https://www.ke.com/xiaoqu/rs${encodeURIComponent(a||"户型")}/`}(t,h.community);return void window.open(a,"_blank","noopener,noreferrer")}if(a.closest("[data-s3c-underlay-clear]"))return h.url="",u="",us(h),void C();const E=a.closest("[data-s3c-wall]");if(E){const t=E.getAttribute("data-s3c-wall"),e=(l.rooms||[]).find(t=>t.area_id===p);if(e){const a=new Set(e.windows||[]);a.has(t)?a.delete(t):a.add(t),e.windows=Array.from(a),C(),S()}}}),$.addEventListener("input",e=>{const a=e.target;if(a){if(a.hasAttribute("data-s3c-north")){l.north_angle=Number(a.value||0);const t=$.querySelector(".s3c-compass-dial span:last-child"),e=$.querySelector(".s3c-compass-needle");return t&&(t.textContent=`${l.north_angle}°`),e&&(e.style.transform=`rotate(${l.north_angle}deg)`),void S()}if(a.hasAttribute("data-s3c-underlay-opacity")){h.opacity=Math.max(0,Math.min(90,Number(a.value||45)));const t=$.querySelector("[data-s3c-underlay-opacity-val]");t&&(t.textContent=`${h.opacity}%`);const e=$.querySelector(".s3c-underlay-img");return e&&(e.style.opacity=(h.opacity/100).toFixed(2)),void us(h)}if(a.hasAttribute("data-s3c-community"))h.community=a.value;else if(a.hasAttribute("data-s3c-json-input"))g=a.value;else{if(a.hasAttribute("data-s3c-floor-spacing")){const t=Math.max(2,Math.min(5,Math.round(10*Number(a.value||2.9))/10));l.floor_spacing=t;const e=$.querySelector("[data-s3c-floor-spacing-val]");return e&&(e.textContent=`${t.toFixed(1)}m`),void S()}if(a.hasAttribute("data-s3c-picker-search")){v=!0,_=a.value;const e=$.querySelector(".s3c-bind-list"),n=(l.rooms||[]).find(t=>t.area_id===p);if(e&&n&&t.availableEntities){const a=ns.find(t=>t.key===y)||ns[0],r=_.trim().toLowerCase(),o=n[a.field]||[],l=(t.availableEntities[a.key]||[]).filter(t=>!r||t.name.toLowerCase().includes(r)||t.entity_id.toLowerCase().includes(r)).sort((t,e)=>Number(e.area_id===n.area_id)-Number(t.area_id===n.area_id)||t.name.localeCompare(e.name));e.innerHTML=l.slice(0,60).map(t=>{const e=o.includes(t.entity_id),r=t.area_id===n.area_id;return`<label class="s3c-bind-item">\n            <input type="checkbox" data-s3c-bind-entity="${s(t.entity_id)}" data-field="${a.field}"${e?" checked":""}>\n            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${i(t.name)}</span>\n            ${r?'<span class="s3c-bind-badge">本区</span>':""}\n          </label>`}).join("")||'<div style="font-size:11px;color:var(--hdp-text-muted);padding:4px 0;">无匹配实体</div>'}return}}}}),$.addEventListener("change",e=>{const a=e.target;if(!a)return;if(a.hasAttribute("data-s3c-community"))return h.community=a.value.trim(),void us(h);if(a.hasAttribute("data-s3c-underlay-file")){const t=a.files?.[0];if(!t)return;if(!t.type.startsWith("image/"))return u="请选择图片格式的户型图（PNG / JPG / WebP 等）。",void C();const e=new FileReader;return e.onload=()=>{const a="string"==typeof e.result?e.result:"";if(!hs(a))return;h.url=a;const i=us(h);u=i?`已加载本地底图：${t.name}（仅保存在当前浏览器 localStorage，不会增加 HA 存储负担）`:`已加载本地底图：${t.name}（图片较大，仅本次编辑有效；建议压缩或使用 /local/ 链接持久化）`,C()},void e.readAsDataURL(t)}if(a.hasAttribute("data-s3c-underlay-url")){const t=a.value.trim();return t?hs(t)?(h.url=t,u="已应用底图链接，调节透明度即可在上方对照调整房间位置与尺寸。",us(h),void C()):(u="无效的图片链接：仅支持 https://、http:// 或 /local/... 路径。",void C()):(h.url="",u="",us(h),void C())}if(a.hasAttribute("data-s3c-glb-file")){const e=a.files?.[0];if(!e)return;return void e.arrayBuffer().then(a=>{const i=is(a);t.onCustomModelParsed?.(i,e.name),m=`已预览本地模型：${e.name}（${i.triangleCount} 三角面）。如需持久保存，请上传到 HA /config/www/ 后在右侧填入 /local/... 链接。`,C()}).catch(t=>{m=`模型解析失败：${t.message}`,C()})}if(a.hasAttribute("data-s3c-glb-url")){const e=a.value.trim();return e?ja(e)?(l.custom_model_url=e,m=`已关联 3D 模型：${e}（保存后将在主卡片实时加载）。`,C(),void S()):(m="无效的模型路径：仅支持 /local/... 或 https://... / http://...",void C()):(l.custom_model_url="",m="",t.onCustomModelParsed?.(null,""),C(),void S())}const i=(l.rooms||[]).find(t=>t.area_id===p);if(!i)return;if(a.hasAttribute("data-s3c-bind-entity")){const t=a.getAttribute("data-s3c-bind-entity")||"",e=a.getAttribute("data-field");if(t&&e){const s=new Set(i[e]||[]);a.checked?s.add(t):s.delete(t),i[e]=s.size?Array.from(s):void 0,v=!0,C(),S()}return}if(a.hasAttribute("data-s3c-room-type"))return i.room_type=a.value,C(),void S();if(a.hasAttribute("data-s3c-room-floor")){const t=Math.max(-5,Math.min(20,Math.round(Number(a.value))));return void(Number.isFinite(t)&&(i.floor=t,c=t,C(),S()))}const s=a.getAttribute("data-s3c-dim");if(s){const t=Number(a.value);Number.isFinite(t)&&(i[s]="w"===s||"h"===s?Math.max(1.5,Math.min(10,Math.round(10*t)/10)):Math.max(0,Math.min(24,Math.round(10*t)/10)),C(),S())}});let F=null;const E=t=>Math.round(10*t)/10;$.addEventListener("pointerdown",t=>{if(0!==t.button&&"mouse"===t.pointerType)return;const e=t.target;if(!e)return;const a=e.closest("[data-s3c-resize]"),i=e.closest("[data-s3c-room]");if(!i&&!a)return;const s=a?.getAttribute("data-s3c-resize")||i?.getAttribute("data-s3c-room")||"",n=(l.rooms||[]).find(t=>t.area_id===s),r=$.querySelector(".s3c-plan-canvas");n&&r&&i&&(t.preventDefault(),F={mode:a?"resize":"move",areaId:s,startX:t.clientX,startY:t.clientY,origX:n.x,origY:n.y,origW:n.w,origH:n.h,moved:!1,canvasRect:r.getBoundingClientRect(),blockEl:i},i.setPointerCapture?.(t.pointerId))}),$.addEventListener("pointermove",t=>{if(!F)return;const e=t.clientX-F.startX,a=t.clientY-F.startY;if(!F.moved&&Math.hypot(e,a)<4)return;F.moved=!0;const i=(l.rooms||[]).find(t=>t.area_id===F.areaId);if(!i)return;const{padPct:s,scaleX:n,scaleY:r,spanX:o,spanY:d}=x,c=e/Math.max(1,F.canvasRect.width)*(100-2*s)/Math.max(.01,n),h=a/Math.max(1,F.canvasRect.height)*(100-2*s)/Math.max(.01,r);"move"===F.mode?(i.x=Math.max(0,Math.min(24,E(F.origX+c))),i.y=Math.max(0,Math.min(24,E(F.origY+h)))):(i.w=Math.max(1.5,Math.min(10,E(F.origW+c))),i.h=Math.max(1.5,Math.min(10,E(F.origH+h)))),F.blockEl.style.left=`${(s+i.x*((100-2*s)/o)).toFixed(1)}%`,F.blockEl.style.top=`${(s+i.y*((100-2*s)/d)).toFixed(1)}%`,F.blockEl.style.width=`${Math.max(10,i.w*((100-2*s)/o)).toFixed(1)}%`,F.blockEl.style.height=`${Math.max(12,i.h*((100-2*s)/d)).toFixed(1)}%`;const u=F.blockEl.querySelector("small");if(u&&(u.textContent=`${i.w}×${i.h}m · ${(i.windows||[]).length}窗`),p===i.area_id)for(const t of["x","y","w","h"]){const e=$.querySelector(`[data-s3c-dim="${t}"]`);e&&(e.value=String(i[t]))}});const N=()=>{if(!F)return;const t=F;F=null,t.moved&&(w=!0,p=t.areaId,C(),S())};$.addEventListener("pointerup",N),$.addEventListener("pointercancel",N),$.addEventListener("toggle",t=>{const e=t.target;e?.hasAttribute?.("data-s3c-bind-details")&&(v=e.open)},!0),C(),document.body.appendChild($),document.addEventListener("keydown",M,!0)}function fs(){const t=new Float32Array(16);return t[0]=t[5]=t[10]=t[15]=1,t}function gs(t,e){const a=new Float32Array(16);for(let i=0;i<4;i++){const s=e[4*i],n=e[4*i+1],r=e[4*i+2],o=e[4*i+3];a[4*i]=t[0]*s+t[4]*n+t[8]*r+t[12]*o,a[4*i+1]=t[1]*s+t[5]*n+t[9]*r+t[13]*o,a[4*i+2]=t[2]*s+t[6]*n+t[10]*r+t[14]*o,a[4*i+3]=t[3]*s+t[7]*n+t[11]*r+t[15]*o}return a}function bs(t,e,a){let i=t[0]-e[0],s=t[1]-e[1],n=t[2]-e[2],r=Math.hypot(i,s,n)||1;i/=r,s/=r,n/=r;let o=a[1]*n-a[2]*s,l=a[2]*i-a[0]*n,d=a[0]*s-a[1]*i;r=Math.hypot(o,l,d),r<1e-5?(o=1,l=0,d=0):(o/=r,l/=r,d/=r);const c=s*d-n*l,p=n*o-i*d,h=i*l-s*o,u=fs();return u[0]=o,u[1]=c,u[2]=i,u[3]=0,u[4]=l,u[5]=p,u[6]=s,u[7]=0,u[8]=d,u[9]=h,u[10]=n,u[11]=0,u[12]=-(o*t[0]+l*t[1]+d*t[2]),u[13]=-(c*t[0]+p*t[1]+h*t[2]),u[14]=-(i*t[0]+s*t[1]+n*t[2]),u[15]=1,u}function vs(t,e,a,i,s,n){const r=i[0]*t+i[4]*e+i[8]*a+i[12],o=i[1]*t+i[5]*e+i[9]*a+i[13],l=i[2]*t+i[6]*e+i[10]*a+i[14],d=i[3]*t+i[7]*e+i[11]*a+i[15];if(d<=.001)return{x:-9999,y:-9999,visible:!1,ndcZ:2};const c=l/d;return{x:(.5*(r/d)+.5)*s,y:(.5-.5*(o/d))*n,visible:c>=-1&&c<=1,ndcZ:c}}const ys={architectural:{plinth:[.8,.82,.86],floor:[.87,.84,.79],floorAlt:[.83,.85,.87],wall:[.95,.94,.92],wallCap:[.99,.99,.98],frame:[.32,.36,.42],curtain:[.92,.9,.86],sofa:[.4,.45,.54],wood:[.68,.55,.41],bedding:[.93,.94,.97],rug:[.78,.76,.73],accent:[.31,.43,.97],glass:[.62,.82,.98,.3]},nordic_warm:{plinth:[.78,.73,.66],floor:[.78,.65,.49],floorAlt:[.84,.8,.74],wall:[.96,.93,.88],wallCap:[.99,.97,.93],frame:[.46,.35,.26],curtain:[.95,.91,.84],sofa:[.74,.58,.48],wood:[.58,.42,.28],bedding:[.96,.92,.87],rug:[.86,.79,.7],accent:[.82,.47,.24],glass:[.72,.85,.94,.28]},midnight_glass:{plinth:[.11,.14,.2],floor:[.19,.22,.29],floorAlt:[.16,.2,.26],wall:[.27,.31,.4],wallCap:[.46,.55,.72],frame:[.14,.17,.24],curtain:[.38,.42,.52],sofa:[.32,.38,.5],wood:[.44,.34,.26],bedding:[.42,.47,.58],rug:[.24,.28,.37],accent:[.38,.65,.98],glass:[.35,.68,.98,.4],skyTint:["#090E1A","#172033"]},blueprint_cad:{plinth:[.06,.13,.27],floor:[.09,.2,.38],floorAlt:[.08,.17,.33],wall:[.15,.33,.58],wallCap:[.46,.86,1],frame:[.35,.78,.98],curtain:[.24,.54,.82],sofa:[.19,.42,.68],wood:[.22,.48,.76],bedding:[.28,.58,.86],rug:[.12,.27,.48],accent:[.36,.9,1],glass:[.4,.88,1,.38],skyTint:["#071326","#102A4C"]}};class _s{constructor(){this.data=[]}pushQuad(t,e,a,i,s,n,r=0){this.pushVert(t,s,n,r),this.pushVert(e,s,n,r),this.pushVert(a,s,n,r),this.pushVert(t,s,n,r),this.pushVert(a,s,n,r),this.pushVert(i,s,n,r)}pushVert(t,e,a,i){this.data.push(t[0],t[1],t[2],e[0],e[1],e[2],a[0],a[1],a[2],i)}pushBox(t,e,a,i,s,n,r,o=0,l){if(i<=t||s<=e||n<=a)return;const d=l||r;this.pushQuad([t,s,n],[i,s,n],[i,s,a],[t,s,a],[0,1,0],d,o),this.pushQuad([t,e,a],[i,e,a],[i,e,n],[t,e,n],[0,-1,0],r,o),this.pushQuad([t,e,n],[i,e,n],[i,s,n],[t,s,n],[0,0,1],r,o),this.pushQuad([i,e,a],[t,e,a],[t,s,a],[i,s,a],[0,0,-1],r,o),this.pushQuad([i,e,n],[i,e,a],[i,s,a],[i,s,n],[1,0,0],r,o),this.pushQuad([t,e,a],[t,e,n],[t,s,n],[t,s,a],[-1,0,0],r,o)}pushRotatedFlatBox(t,e,a,i,s,n,r,o,l=0){const d=Math.cos(r),c=Math.sin(r),p=i/2,h=s/2,u=n/2,m=(i,s,n)=>[t+i*d-s*c,e+n,a+i*c+s*d],f=m(-p,-h,u),g=m(p,-h,u),b=m(p,h,u),v=m(-p,h,u),y=m(-p,-h,-u),_=m(p,-h,-u),x=m(p,h,-u),w=m(-p,h,-u);this.pushQuad(v,b,g,f,[0,1,0],o,l),this.pushQuad(y,_,x,w,[0,-1,0],o,l),this.pushQuad(w,x,b,v,[-c,0,d],o,l),this.pushQuad(_,y,f,g,[c,0,-d],o,l),this.pushQuad(x,_,g,b,[d,0,c],o,l),this.pushQuad(y,w,v,f,[-d,0,-c],o,l)}get vertexCount(){return this.data.length/10}}const xs=12,ws=2.9;function $s(t,e){const a=Math.max(e.width,e.depth,3.6),i=(e.minX+e.maxX)/2,s=(e.minY+e.maxY)/2;return"top"===t?{yaw:.001,pitch:1.42,distance:1.5*a,targetX:i,targetZ:s}:"low"===t?{yaw:.56,pitch:.48,distance:1.38*a,targetX:i,targetZ:s-.1}:{yaw:.64,pitch:.78,distance:1.44*a,targetX:i,targetZ:s-.06}}class ks{constructor(t){this.gl=null,this.ctx2d=null,this.width=640,this.height=380,this.dpr=1,this.mainProg=null,this.shadowProg=null,this.shadowFbo=null,this.shadowTex=null,this.opaqueVao=null,this.opaqueVbo=null,this.transVao=null,this.transVbo=null,this.lastViewProj=fs(),this.lastInvViewProj=null,this.canvas=t;const e=this.tryInitWebGL2(t);e?(this.gl=e,this.backend="webgl2"):(this.ctx2d=t.getContext("2d"),this.backend="canvas2d")}tryInitWebGL2(t){try{const e=t.getContext("webgl2",{antialias:!0,alpha:!0,powerPreference:"low-power",preserveDrawingBuffer:!1});if(!e)return null;const a=this.createProgram(e,"#version 300 es\nprecision highp float;\nlayout(location = 0) in vec3 aPos;\nlayout(location = 1) in vec3 aNormal;\nlayout(location = 2) in vec3 aColor;\nlayout(location = 3) in float aMeta;\n\nuniform mat4 uViewProj;\nuniform mat4 uLightVP;\n\nout vec3 vWorldPos;\nout vec3 vNormal;\nout vec3 vColor;\nout float vMeta;\nout vec4 vShadowCoord;\n\nvoid main() {\n  vWorldPos = aPos;\n  vNormal = aNormal;\n  vColor = aColor;\n  vMeta = aMeta;\n  vShadowCoord = uLightVP * vec4(aPos, 1.0);\n  gl_Position = uViewProj * vec4(aPos, 1.0);\n}","#version 300 es\nprecision highp float;\n\nin vec3 vWorldPos;\nin vec3 vNormal;\nin vec3 vColor;\nin float vMeta;\nin vec4 vShadowCoord;\n\nuniform vec3 uCameraPos;\nuniform vec3 uSunDir;\nuniform vec3 uSunColor;\nuniform float uSunIntensity;\nuniform vec3 uAmbientTop;\nuniform vec3 uAmbientBottom;\nuniform sampler2D uShadowMap;\nuniform float uShadowEnabled;\nuniform float uTransparentPass;\nuniform float uIsBlueprint;\nuniform int uLightCount;\nuniform vec4 uLightPosInt[12];\nuniform vec4 uLightColor[12];\nuniform vec4 uLightBounds[12];\n\nout vec4 fragColor;\n\nfloat computeShadow(vec4 sc, vec3 N, vec3 L) {\n  if (uShadowEnabled < 0.5) return 1.0;\n  vec3 proj = sc.xyz / max(sc.w, 0.0001);\n  proj = proj * 0.5 + 0.5;\n  if (proj.x < 0.01 || proj.x > 0.99 || proj.y < 0.01 || proj.y > 0.99 || proj.z > 0.995) {\n    return 1.0;\n  }\n  float ndotl = max(dot(N, L), 0.0);\n  float bias = max(0.0026 * (1.0 - ndotl), 0.0009);\n  vec2 texel = vec2(1.0 / 1024.0);\n  float lit = 0.0;\n  for (int x = -1; x <= 1; x++) {\n    for (int y = -1; y <= 1; y++) {\n      float depth = texture(uShadowMap, proj.xy + vec2(float(x), float(y)) * texel).r;\n      lit += (proj.z - bias <= depth) ? 1.0 : 0.0;\n    }\n  }\n  return lit / 9.0;\n}\n\nvoid main() {\n  if (uTransparentPass > 0.5) {\n    fragColor = vec4(vColor, clamp(vMeta, 0.0, 1.0));\n    return;\n  }\n\n  // Emissive lamps / glows bypass directional shading\n  if (vMeta > 0.5) {\n    fragColor = vec4(vColor * 1.15, 1.0);\n    return;\n  }\n\n  vec3 N = normalize(vNormal);\n  vec3 L = normalize(uSunDir);\n  vec3 V = normalize(uCameraPos - vWorldPos);\n  vec3 H = normalize(L + V);\n\n  // Sky-ground hemisphere ambient + gentle architectural crevice AO near floor\n  float hemi = N.y * 0.5 + 0.5;\n  vec3 ambient = mix(uAmbientBottom, uAmbientTop, hemi);\n  float floorAO = mix(0.84, 1.0, smoothstep(0.0, 0.28, vWorldPos.y));\n  ambient *= floorAO;\n\n  // Directional sun/moon light with 3x3 PCF soft shadows\n  float ndotl = max(dot(N, L), 0.0);\n  float shadow = ndotl > 0.001 ? computeShadow(vShadowCoord, N, L) : 0.0;\n  float spec = pow(max(dot(N, H), 0.0), 32.0) * 0.14 * shadow * ndotl;\n  vec3 direct = (uSunColor * (ndotl * uSunIntensity * shadow)) + (uSunColor * spec * uSunIntensity);\n\n  // Per-room colored point lights bounded cleanly to each room footprint\n  vec3 roomLights = vec3(0.0);\n  for (int i = 0; i < 12; i++) {\n    if (i >= uLightCount) break;\n    vec3 lp = uLightPosInt[i].xyz;\n    float intensity = uLightPosInt[i].w;\n    if (intensity <= 0.005) continue;\n    vec4 b = uLightBounds[i];\n    float mx = smoothstep(b.x - 0.18, b.x + 0.12, vWorldPos.x) * (1.0 - smoothstep(b.z - 0.12, b.z + 0.18, vWorldPos.x));\n    float mz = smoothstep(b.y - 0.18, b.y + 0.12, vWorldPos.z) * (1.0 - smoothstep(b.w - 0.12, b.w + 0.18, vWorldPos.z));\n    float mask = mx * mz;\n    if (mask <= 0.002) continue;\n\n    vec3 toL = lp - vWorldPos;\n    float distSq = dot(toL, toL) + 0.35;\n    vec3 lDir = normalize(toL);\n    // Soft wrap diffuse so ceiling lights softly bounce off inner walls and furniture\n    float wrapNdotL = clamp((dot(N, lDir) + 0.35) / 1.35, 0.0, 1.0);\n    float atten = intensity * 2.15 / distSq;\n    roomLights += uLightColor[i].rgb * (wrapNdotL * atten * mask);\n  }\n\n  vec3 color = vColor * (ambient * 0.85 + direct + roomLights);\n\n  // Subtle blueprint CAD grid lines on floors\n  if (uIsBlueprint > 0.5 && N.y > 0.85) {\n    vec2 g = abs(fract(vWorldPos.xz * 2.0 - 0.5) - 0.5) / max(fwidth(vWorldPos.xz * 2.0), vec2(0.01));\n    float line = 1.0 - min(min(g.x, g.y), 1.0);\n    color += vec3(0.22, 0.68, 0.96) * line * 0.22;\n  }\n\n  // Soft architectural tone mapping\n  color = color / (color + vec3(0.82)) * 1.38;\n  color = pow(clamp(color, 0.0, 1.0), vec3(1.0 / 1.08));\n  fragColor = vec4(color, 1.0);\n}"),i=this.createProgram(e,"#version 300 es\nprecision highp float;\nlayout(location = 0) in vec3 aPos;\nuniform mat4 uLightVP;\nvoid main() {\n  gl_Position = uLightVP * vec4(aPos, 1.0);\n}","#version 300 es\nprecision mediump float;\nvoid main() {}");if(!a||!i)return null;this.mainProg=a,this.shadowProg=i;const s=e.createTexture();e.bindTexture(e.TEXTURE_2D,s),e.texImage2D(e.TEXTURE_2D,0,e.DEPTH_COMPONENT24,1024,1024,0,e.DEPTH_COMPONENT,e.UNSIGNED_INT,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);const n=e.createFramebuffer();e.bindFramebuffer(e.FRAMEBUFFER,n),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,s,0),e.drawBuffers([e.NONE]),e.readBuffer(e.NONE);const r=e.checkFramebufferStatus(e.FRAMEBUFFER);e.bindFramebuffer(e.FRAMEBUFFER,null),r===e.FRAMEBUFFER_COMPLETE&&(this.shadowFbo=n,this.shadowTex=s);const o=()=>{const t=e.createVertexArray(),a=e.createBuffer();e.bindVertexArray(t),e.bindBuffer(e.ARRAY_BUFFER,a);return e.enableVertexAttribArray(0),e.vertexAttribPointer(0,3,e.FLOAT,!1,40,0),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,3,e.FLOAT,!1,40,12),e.enableVertexAttribArray(2),e.vertexAttribPointer(2,3,e.FLOAT,!1,40,24),e.enableVertexAttribArray(3),e.vertexAttribPointer(3,1,e.FLOAT,!1,40,36),e.bindVertexArray(null),{vao:t,vbo:a}},l=o();this.opaqueVao=l.vao,this.opaqueVbo=l.vbo;const d=o();return this.transVao=d.vao,this.transVbo=d.vbo,e}catch{return null}}createProgram(t,e,a){const i=(e,a)=>{const i=t.createShader(e);return i?(t.shaderSource(i,a),t.compileShader(i),t.getShaderParameter(i,t.COMPILE_STATUS)?i:(t.deleteShader(i),null)):null},s=i(t.VERTEX_SHADER,e),n=i(t.FRAGMENT_SHADER,a);if(!s||!n)return null;const r=t.createProgram();return r?(t.attachShader(r,s),t.attachShader(r,n),t.linkProgram(r),t.deleteShader(s),t.deleteShader(n),t.getProgramParameter(r,t.LINK_STATUS)?r:(t.deleteProgram(r),null)):null}resize(t,e){const a=Math.max(200,Math.round(t)),i=Math.max(180,Math.round(e)),s=Math.min(window.devicePixelRatio||1,2);a===this.width&&i===this.height&&s===this.dpr||(this.width=a,this.height=i,this.dpr=s,this.canvas.width=Math.round(a*s),this.canvas.height=Math.round(i*s))}getRoomFloorCenterWorld(t){return[t.x+t.w/2,.35,t.y+t.h/2]}pickRoomAt(t,e,a,i){const s=this.canvas.getBoundingClientRect();if(!s.width||!s.height)return null;const n=(t-s.left)/s.width*2-1,r=1-(e-s.top)/s.height*2,o=this.lastInvViewProj;if(!o)return null;const l=t=>{const e=o[0]*n+o[4]*r+o[8]*t+o[12],a=o[1]*n+o[5]*r+o[9]*t+o[13],i=o[2]*n+o[6]*r+o[10]*t+o[14],s=o[3]*n+o[7]*r+o[11]*t+o[15],l=Math.abs(s)>1e-6?1/s:1;return[e*l,a*l,i*l]},d=l(-1),c=l(1),p=c[1]-d[1];if(Math.abs(p)<1e-5)return null;const h=[...a].sort((t,e)=>(i?.get(e.floor)??0)-(i?.get(t.floor)??0));for(const t of h){const e=(.25+(i?.get(t.floor)??0)-d[1])/p;if(e<0)continue;const a=d[0]+(c[0]-d[0])*e,s=d[2]+(c[2]-d[2])*e;if(a>=t.x&&a<=t.x+t.w&&s>=t.y&&s<=t.y+t.h)return t.area_id}return null}render(t){const e=function(t,e){if(e===Da)return t.rooms;const a=t.rooms.filter(t=>t.floor===e);return a.length?a:t.rooms}(t.snapshot,t.activeFloor),a=function(t,e,a=2.9){const i=new Map;if(e!==Da)return i.set(e,0),i;const s=Array.from(new Set(t.rooms.map(t=>t.floor))).sort((t,e)=>t-e);return s.forEach((t,e)=>i.set(t,e*a)),i}(t.snapshot,t.activeFloor,t.floorSpacing??ws),i=Math.max(0,...Array.from(a.values())),{camera:s}=t,n=this.width/Math.max(1,this.height),r=t.activeFloor===Da?.48*i:0,o=t.activeFloor===Da?1+Math.min(.85,.14*i):1,l=s.distance*o,d=[s.targetX+Math.sin(s.yaw)*Math.cos(s.pitch)*l,Math.sin(s.pitch)*l+.4+r,s.targetZ+Math.cos(s.yaw)*Math.cos(s.pitch)*l],c=function(t,e,a,i){const s=1/Math.tan(t/2),n=1/(a-i),r=new Float32Array(16);return r[0]=s/Math.max(.1,e),r[5]=s,r[10]=(i+a)*n,r[11]=-1,r[14]=2*i*a*n,r}(36*Math.PI/180,n,.2,120),p=gs(c,bs(d,[s.targetX,.32+r,s.targetZ],[0,1,0]));return this.lastViewProj=p,this.lastInvViewProj=function(t){const e=new Float32Array(16);e[0]=t[5]*t[10]*t[15]-t[5]*t[11]*t[14]-t[9]*t[6]*t[15]+t[9]*t[7]*t[14]+t[13]*t[6]*t[11]-t[13]*t[7]*t[10],e[4]=-t[4]*t[10]*t[15]+t[4]*t[11]*t[14]+t[8]*t[6]*t[15]-t[8]*t[7]*t[14]-t[12]*t[6]*t[11]+t[12]*t[7]*t[10],e[8]=t[4]*t[9]*t[15]-t[4]*t[11]*t[13]-t[8]*t[5]*t[15]+t[8]*t[7]*t[13]+t[12]*t[5]*t[11]-t[12]*t[7]*t[9],e[12]=-t[4]*t[9]*t[14]+t[4]*t[10]*t[13]+t[8]*t[5]*t[14]-t[8]*t[6]*t[13]-t[12]*t[5]*t[10]+t[12]*t[6]*t[9],e[1]=-t[1]*t[10]*t[15]+t[1]*t[11]*t[14]+t[9]*t[2]*t[15]-t[9]*t[3]*t[14]-t[13]*t[2]*t[11]+t[13]*t[3]*t[10],e[5]=t[0]*t[10]*t[15]-t[0]*t[11]*t[14]-t[8]*t[2]*t[15]+t[8]*t[3]*t[14]+t[12]*t[2]*t[11]-t[12]*t[3]*t[10],e[9]=-t[0]*t[9]*t[15]+t[0]*t[11]*t[13]+t[8]*t[1]*t[15]-t[8]*t[3]*t[13]-t[12]*t[1]*t[11]+t[12]*t[3]*t[9],e[13]=t[0]*t[9]*t[14]-t[0]*t[10]*t[13]-t[8]*t[1]*t[14]+t[8]*t[2]*t[13]+t[12]*t[1]*t[10]-t[12]*t[2]*t[9],e[2]=t[1]*t[6]*t[15]-t[1]*t[7]*t[14]-t[5]*t[2]*t[15]+t[5]*t[3]*t[14]+t[13]*t[2]*t[7]-t[13]*t[3]*t[6],e[6]=-t[0]*t[6]*t[15]+t[0]*t[7]*t[14]+t[4]*t[2]*t[15]-t[4]*t[3]*t[14]-t[12]*t[2]*t[7]+t[12]*t[3]*t[6],e[10]=t[0]*t[5]*t[15]-t[0]*t[7]*t[13]-t[4]*t[1]*t[15]+t[4]*t[3]*t[13]+t[12]*t[1]*t[7]-t[12]*t[3]*t[5],e[14]=-t[0]*t[5]*t[14]+t[0]*t[6]*t[13]+t[4]*t[1]*t[14]-t[4]*t[2]*t[13]-t[12]*t[1]*t[6]+t[12]*t[2]*t[5],e[3]=-t[1]*t[6]*t[11]+t[1]*t[7]*t[10]+t[5]*t[2]*t[11]-t[5]*t[3]*t[10]-t[9]*t[2]*t[7]+t[9]*t[3]*t[6],e[7]=t[0]*t[6]*t[11]-t[0]*t[7]*t[10]-t[4]*t[2]*t[11]+t[4]*t[3]*t[10]+t[8]*t[2]*t[7]-t[8]*t[3]*t[6],e[11]=-t[0]*t[5]*t[11]+t[0]*t[7]*t[9]+t[4]*t[1]*t[11]-t[4]*t[3]*t[9]-t[8]*t[1]*t[7]+t[8]*t[3]*t[5],e[15]=t[0]*t[5]*t[10]-t[0]*t[6]*t[9]-t[4]*t[1]*t[10]+t[4]*t[2]*t[9]+t[8]*t[1]*t[6]-t[8]*t[2]*t[5];const a=t[0]*e[0]+t[1]*e[4]+t[2]*e[8]+t[3]*e[12];if(Math.abs(a)<1e-8)return null;const i=1/a;for(let t=0;t<16;t++)e[t]*=i;return e}(p),this.gl?this.renderWebGL2(t,e,a,d,p):this.ctx2d&&this.renderCanvas2D(t,e,a,p),e.map(t=>{const e=a.get(t.floor)??0,i=vs(t.x+t.w/2,1.56+e,t.y+t.h/2,p,this.width,this.height);return{area_id:t.area_id,x:i.x,y:i.y,visible:i.visible}})}buildSceneGeometry(t,e,a){const i=ys[t.style]||ys.architectural,s=new _s,n=new _s,r=[];let o=1/0,l=1/0,d=-1/0,c=-1/0;for(const t of e)o=Math.min(o,t.x),l=Math.min(l,t.y),d=Math.max(d,t.x+t.w),c=Math.max(c,t.y+t.h);Number.isFinite(o)||(o=0,l=0,d=4,c=3);const p=.55;if(t.customModelVertices&&t.customModelVertices.length>=30){s.pushBox(o-p,-.22,l-p,d+p,0,c+p,i.plinth);for(let e=0;e<t.customModelVertices.length;e++)s.data.push(t.customModelVertices[e]);for(const i of e){const e=i.lights.filter(t=>t.on);let s=0,n=0,o=0,l=0;for(const t of e){const e=Math.max(.15,t.brightness);s+=t.rgb[0]*e,n+=t.rgb[1]*e,o+=t.rgb[2]*e,l+=e}const d=t.animatedLights[i.area_id]??(l>0?Math.min(1.2,.45+.45*l):0);d>.01&&r.length<xs&&r.push({pos:[i.x+i.w/2,1.35+(a.get(i.floor)??0),i.y+i.h/2],intensity:d*(1.28-.35*t.solar.dayFactor),color:l>0?[s/l,n/l,o/l]:[1,.88,.68],bounds:[i.x,i.y,i.x+i.w,i.y+i.h]})}return{opaque:s,trans:n,pointLights:r,bounds:{minX:o,minZ:l,maxX:d,maxZ:c}}}const h=Array.from(new Set(e.map(t=>t.floor))).sort((t,e)=>t-e);for(const t of h){const n=a.get(t)??0,r=e.filter(e=>e.floor===t);let o=1/0,l=1/0,d=-1/0,c=-1/0;for(const t of r)o=Math.min(o,t.x),l=Math.min(l,t.y),d=Math.max(d,t.x+t.w),c=Math.max(c,t.y+t.h);if(Number.isFinite(o)){const e=t<0?[.8*i.plinth[0],.82*i.plinth[1],.88*i.plinth[2]]:i.plinth;s.pushBox(o-p,n-.16,l-p,d+p,n,c+p,e)}}const u=1.48;for(const o of e){const e=a.get(o.floor)??0,l=s.data.length,d=n.data.length,c=o.area_id===t.selectedAreaId,p=o.area_id===t.hoveredAreaId,h=o.lights.filter(t=>t.on);let m=0,f=0,g=0,b=0;for(const t of h){const e=Math.max(.15,t.brightness);m+=t.rgb[0]*e,f+=t.rgb[1]*e,g+=t.rgb[2]*e,b+=e}const v=b>0?[m/b,f/b,g/b]:[1,.88,.68],y=t.animatedLights[o.area_id]??(b>0?Math.min(1.2,.45+.45*b):0);y>.01&&r.length<xs&&r.push({pos:[o.x+o.w/2,1.24+e,o.y+o.h/2],intensity:y*(1.28-.35*t.solar.dayFactor),color:v,bounds:[o.x,o.y,o.x+o.w,o.y+o.h]});const _=o.covers.length>0?t.animatedCovers[o.area_id]??o.covers.reduce((t,e)=>t+e.position,0)/o.covers.length/100:1,x="bathroom"===o.room_type||"kitchen"===o.room_type?i.floorAlt:"balcony"===o.room_type?i.wood:i.floor;if(s.pushBox(o.x+.03,0,o.y+.03,o.x+o.w-.03,.06,o.y+o.h-.03,x),c||p){const t=c?.55:.28,e=.068,a=.055;n.pushQuad([o.x+.04,e,o.y+.04],[o.x+o.w-.04,e,o.y+.04],[o.x+o.w-.04,e,o.y+.04+a],[o.x+.04,e,o.y+.04+a],[0,1,0],i.accent,t),n.pushQuad([o.x+.04,e,o.y+o.h-.04-a],[o.x+o.w-.04,e,o.y+o.h-.04-a],[o.x+o.w-.04,e,o.y+o.h-.04],[o.x+.04,e,o.y+o.h-.04],[0,1,0],i.accent,t),n.pushQuad([o.x+.04,e,o.y+.04],[o.x+.04+a,e,o.y+.04],[o.x+.04+a,e,o.y+o.h-.04],[o.x+.04,e,o.y+o.h-.04],[0,1,0],i.accent,t),n.pushQuad([o.x+o.w-.04-a,e,o.y+.04],[o.x+o.w-.04,e,o.y+.04],[o.x+o.w-.04,e,o.y+o.h-.04],[o.x+o.w-.04-a,e,o.y+o.h-.04],[0,1,0],i.accent,t)}const w=["north","south","east","west"];for(const e of w){const a=o.windows.includes(e);this.appendWallAndWindow(s,n,o,e,a,_,y,v,i,t.solar,u,.1,.28,1.32)}this.appendRoomFurniture(s,n,o,i,y,v);const $=o.x+o.w/2,k=o.y+o.h/2,A=y>.05?[Math.min(1,v[0]*(.92+.35*y)),Math.min(1,v[1]*(.92+.35*y)),Math.min(1,v[2]*(.92+.35*y))]:[.68,.7,.74];if(s.pushBox($-.11,1.4,k-.11,$+.11,1.455,k+.11,A,y>.05?1:0),o.fans.length>0){const e=o.fans.find(t=>t.on),a=e?Math.max(.35,e.percentage/100):0,n=e?t.elapsedSec*(4.2+7.5*a):.4,r=o.x+.72*o.w,l=o.y+.34*o.h,d=1.28,c=e?i.accent:i.frame;s.pushBox(r-.06,d-.03,l-.06,r+.06,d+.04,l+.06,c,e?1:0);const p=e?[.88,.94,.99]:[.72,.75,.8];for(let t=0;t<3;t++){const e=n+t*Math.PI*2/3;s.pushRotatedFlatBox(r+.17*Math.cos(e),d,l+.17*Math.sin(e),.3,.075,.018,e,p,0)}}if(o.climates.length>0){const e=o.climates.find(t=>t.active),a=o.x+.5*o.w,i=o.y+.1+.07,r=1.18;s.pushBox(a-.34,r-.08,i-.06,a+.34,r+.09,i+.07,[.95,.96,.98]);const l=e?"heat"===e.mode?[.98,.52,.24]:"auto"===e.mode?[.22,.84,.58]:[.22,.76,.98]:[.55,.58,.64];if(s.pushBox(a-.26,r-.065,i+.068,a+.26,r-.045,i+.078,l,e?1:0),e)for(let e=0;e<3;e++){const s=(.65*t.elapsedSec+.33*e)%1,o=i+.1+.72*s,d=o+.24,c=r-.08-.42*s,p=c-.09,h=.46*Math.sin(s*Math.PI),u=.24+.14*s;n.pushQuad([a-u,c,o],[a+u,c,o],[a+u,p,d],[a-u,p,d],[0,1,0],l,h)}}if(0!==e){for(let t=l;t<s.data.length;t+=10)s.data[t+1]+=e;for(let t=d;t<n.data.length;t+=10)n.data[t+1]+=e}}return{opaque:s,trans:n,pointLights:r,bounds:{minX:o,minZ:l,maxX:d,maxZ:c}}}appendWallAndWindow(t,e,a,i,s,n,r,o,l,d,c,p,h,u){const m="north"===i||"south"===i,f=a.x,g=a.x+a.w,b=a.y,v=a.y+a.h,y=.5*p,_=(e,a,s,n,r,o)=>{if(m){const l="north"===i?b:v;t.pushBox(e,s,l-y,a,n,l+y,r,0,o)}else{const l="west"===i?f:g;t.pushBox(l-y,s,e,l+y,n,a,r,0,o)}},x=m?f:b,w=m?g:v,$=w-x;if(!s||$<.8)return void _(x,w,0,c,l.wall,l.wallCap);const k=.16*$,A=x+k,M=w-k,S=M-A;_(x,A,0,c,l.wall,l.wallCap),_(M,w,0,c,l.wall,l.wallCap),_(A,M,0,h,l.wall,l.frame),_(A,M,u,c,l.wall,l.wallCap);const C=.5*(A+M);if(m){const e="north"===i?b:v;t.pushBox(C-.02,h,e-.025,C+.02,u,e+.025,l.frame)}else{const e="west"===i?f:g;t.pushBox(e-.025,h,C-.02,e+.025,u,C+.02,l.frame)}const F=(1-d.dayFactor)*Math.min(1,r)*.72,E=[l.glass[0]*(1-F)+o[0]*F,l.glass[1]*(1-F)+o[1]*F,l.glass[2]*(1-F)+o[2]*F],N=Math.min(.68,l.glass[3]+.25*F);if(m){const t="north"===i?b:v;e.pushQuad([A,h,t],[M,h,t],[M,u,t],[A,u,t],[0,0,"south"===i?1:-1],E,N)}else{const t="west"===i?f:g;e.pushQuad([t,h,A],[t,h,M],[t,u,M],[t,u,A],["east"===i?1:-1,0,0],E,N)}if(a.covers.length>0||"living"===a.room_type||"bedroom"===a.room_type){const e=S*Math.max(.08,Math.min(.5,.5*(1-n))),a=.07;if(m){const s="north"===i?b+a:v-a;t.pushBox(A-.06,u+.02,s-.015,M+.06,u+.045,s+.015,l.frame),t.pushBox(A,h+.02,s-.028,A+e,u+.01,s+.028,l.curtain),t.pushBox(M-e,h+.02,s-.028,M,u+.01,s+.028,l.curtain)}else{const s="west"===i?f+a:g-a;t.pushBox(s-.015,u+.02,A-.06,s+.015,u+.045,M+.06,l.frame),t.pushBox(s-.028,h+.02,A,s+.028,u+.01,A+e,l.curtain),t.pushBox(s-.028,h+.02,M-e,s+.028,u+.01,M,l.curtain)}}if(d.beamStrength>.03){const t=Na(a,i,d.lightDir,n,c,h,u);if(t){const a=.072,i=Math.min(.54,t.intensity*d.beamStrength*.48),s=[Math.min(1,1.08*d.sunColor[0]),Math.min(1,1.04*d.sunColor[1]),Math.min(1,.92*d.sunColor[2])];e.pushQuad([t.points[0][0],a,t.points[0][1]],[t.points[1][0],a,t.points[1][1]],[t.points[2][0],a,t.points[2][1]],[t.points[3][0],a,t.points[3][1]],[0,1,0],s,i)}}}appendRoomFurniture(t,e,a,i,s,n){const r=a.x+a.w/2,o=a.y+a.h/2,l=Math.min(1,a.w/2.6),d=Math.min(1,a.h/2.2),c=.06;if("living"===a.room_type){t.pushBox(r-.78*l,c,o-.56*d,r+.78*l,.078,o+.56*d,i.rug),t.pushBox(r-.72*l,.08,o-.55*d,r+.56*l,.34,o-.12*d,i.sofa),t.pushBox(r-.72*l,.34,o-.55*d,r+.56*l,c+.52,o-.42*d,i.sofa),t.pushBox(r-.72*l,.08,o-.12*d,r-.28*l,.34,o+.36*d,i.sofa),t.pushBox(r-.1*l,.08,o+.04*d,r+.48*l,.28,o+.38*d,i.wood);const e=a.y+a.h-.28;t.pushBox(r-.58*l,c,e-.12,r+.58*l,.32,e+.08,i.wood);const p=s>.15?[.18,.26,.38]:[.1,.12,.16];t.pushBox(r-.42*l,.38,e-.03,r+.42*l,c+.78,e+.01,p,s>.15?1:0);const h=a.x+a.w-.32,u=a.y+.32;t.pushBox(h-.02,c,u-.02,h+.02,.94,u+.02,i.frame),t.pushBox(h-.09,c+.84,u-.09,h+.09,1.1,u+.09,s>.05?n:i.curtain,s>.05?1:0)}else if("bedroom"===a.room_type){t.pushBox(r-.74*l,c,o-.46*d,r+.74*l,.076,o+.62*d,i.rug),t.pushBox(r-.56*l,.08,o-.56*d,r+.56*l,.3,o+.48*d,i.wood),t.pushBox(r-.58*l,.26,o-.6*d,r+.58*l,.7,o-.5*d,i.sofa),t.pushBox(r-.52*l,.3,o-.42*d,r+.52*l,.42,o+.44*d,i.bedding),t.pushBox(r-.44*l,.42,o-.48*d,r-.06*l,.51,o-.26*d,[.98,.98,.99]),t.pushBox(r+.06*l,.42,o-.48*d,r+.44*l,.51,o-.26*d,[.98,.98,.99]);const e=r+.72*l,a=o-.42*d;t.pushBox(e-.14,c,a-.14,e+.14,.34,a+.14,i.wood),t.pushBox(e-.06,.34,a-.06,e+.06,.5,a+.06,s>.05?n:i.curtain,s>.05?1:0)}else if("study"===a.room_type)t.pushBox(r-.68*l,.46,o-.48*d,r+.68*l,.52,o-.06*d,i.wood),t.pushBox(r-.64*l,c,o-.44*d,r-.58*l,.46,o-.1*d,i.frame),t.pushBox(r+.58*l,c,o-.44*d,r+.64*l,.46,o-.1*d,i.frame),t.pushBox(r-.26*l,.56,o-.34*d,r+.26*l,c+.8,o-.3*d,[.16,.22,.32],s>.05?1:0),t.pushBox(r-.18*l,.08,o+.1*d,r+.18*l,.34,o+.42*d,i.sofa);else if("kitchen"===a.room_type)t.pushBox(a.x+.16,c,a.y+.16,a.x+a.w-.16,c+.52,a.y+.52,i.wall,0,i.frame),t.pushBox(r-.52*l,c,o+.02*d,r+.52*l,.54,o+.46*d,i.wood,0,i.bedding);else if("bathroom"===a.room_type)t.pushBox(a.x+.2,c,a.y+.2,a.x+.96,.42,a.y+a.h-.24,[.96,.97,.99]),t.pushBox(a.x+a.w-.62,.24,a.y+.22,a.x+a.w-.18,.54,a.y+.92,i.wood);else if("balcony"===a.room_type){const e=a.x+.38,s=o;t.pushBox(e-.18,c,s-.18,e+.18,.34,s+.18,[.68,.44,.32]),t.pushBox(e-.22,.34,s-.22,e+.22,c+.62,s+.22,[.24,.58,.36]),t.pushBox(r+.12,.1,o-.26,r+.68,.32,o+.26,i.sofa)}else t.pushBox(r-.42*l,c,o-.28*d,r+.42*l,.075,o+.28*d,i.rug),t.pushBox(r-.44*l,c,a.y+.16,r+.44*l,.48,a.y+.42,i.wood)}renderWebGL2(t,e,a,i,s){const n=this.gl,r=this.mainProg,o=this.shadowProg,{opaque:l,trans:d,pointLights:c,bounds:p}=this.buildSceneGeometry(t,e,a),h=(p.minX+p.maxX)/2,u=(p.minZ+p.maxZ)/2,m=.68*Math.hypot(p.maxX-p.minX,p.maxZ-p.minZ)+1.8,f=t.solar.lightDir,g=bs([h+f[0]*m*2.2,Math.max(1.2,f[1]*m*2.2),u+f[2]*m*2.2],[h,.35,u],[0,1,0]),b=gs(function(t,e,a,i,s,n){const r=new Float32Array(16),o=1/(t-e),l=1/(a-i),d=1/(s-n);return r[0]=-2*o,r[5]=-2*l,r[10]=2*d,r[12]=(t+e)*o,r[13]=(i+a)*l,r[14]=(n+s)*d,r[15]=1,r}(-m,m,-m,m,.5,5.2*m),g);n.bindBuffer(n.ARRAY_BUFFER,this.opaqueVbo),n.bufferData(n.ARRAY_BUFFER,new Float32Array(l.data),n.DYNAMIC_DRAW),this.shadowFbo&&this.shadowTex&&(n.bindFramebuffer(n.FRAMEBUFFER,this.shadowFbo),n.viewport(0,0,1024,1024),n.enable(n.DEPTH_TEST),n.depthMask(!0),n.clear(n.DEPTH_BUFFER_BIT),n.useProgram(o),n.uniformMatrix4fv(n.getUniformLocation(o,"uLightVP"),!1,b),n.bindVertexArray(this.opaqueVao),n.drawArrays(n.TRIANGLES,0,l.vertexCount),n.bindFramebuffer(n.FRAMEBUFFER,null)),n.viewport(0,0,this.canvas.width,this.canvas.height),n.clearColor(0,0,0,0),n.clear(n.COLOR_BUFFER_BIT|n.DEPTH_BUFFER_BIT),n.enable(n.DEPTH_TEST),n.depthMask(!0),n.disable(n.BLEND),n.useProgram(r),n.uniformMatrix4fv(n.getUniformLocation(r,"uViewProj"),!1,s),n.uniformMatrix4fv(n.getUniformLocation(r,"uLightVP"),!1,b),n.uniform3fv(n.getUniformLocation(r,"uCameraPos"),i),n.uniform3fv(n.getUniformLocation(r,"uSunDir"),f),n.uniform3fv(n.getUniformLocation(r,"uSunColor"),t.solar.sunColor),n.uniform1f(n.getUniformLocation(r,"uSunIntensity"),t.solar.sunIntensity),n.uniform3fv(n.getUniformLocation(r,"uAmbientTop"),t.solar.ambientTop),n.uniform3fv(n.getUniformLocation(r,"uAmbientBottom"),t.solar.ambientBottom),n.uniform1f(n.getUniformLocation(r,"uShadowEnabled"),this.shadowTex?1:0),n.uniform1f(n.getUniformLocation(r,"uIsBlueprint"),"blueprint_cad"===t.style?1:0),n.uniform1f(n.getUniformLocation(r,"uTransparentPass"),0),this.shadowTex&&(n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,this.shadowTex),n.uniform1i(n.getUniformLocation(r,"uShadowMap"),0));const v=Math.min(xs,c.length);if(n.uniform1i(n.getUniformLocation(r,"uLightCount"),v),v>0){const t=new Float32Array(48),e=new Float32Array(48),a=new Float32Array(48);for(let i=0;i<v;i++){const s=c[i];t[4*i]=s.pos[0],t[4*i+1]=s.pos[1],t[4*i+2]=s.pos[2],t[4*i+3]=s.intensity,e[4*i]=s.color[0],e[4*i+1]=s.color[1],e[4*i+2]=s.color[2],e[4*i+3]=1,a[4*i]=s.bounds[0],a[4*i+1]=s.bounds[1],a[4*i+2]=s.bounds[2],a[4*i+3]=s.bounds[3]}n.uniform4fv(n.getUniformLocation(r,"uLightPosInt"),t),n.uniform4fv(n.getUniformLocation(r,"uLightColor"),e),n.uniform4fv(n.getUniformLocation(r,"uLightBounds"),a)}n.bindVertexArray(this.opaqueVao),n.drawArrays(n.TRIANGLES,0,l.vertexCount),d.vertexCount>0&&(n.bindBuffer(n.ARRAY_BUFFER,this.transVbo),n.bufferData(n.ARRAY_BUFFER,new Float32Array(d.data),n.DYNAMIC_DRAW),n.enable(n.BLEND),n.blendFunc(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA),n.depthMask(!1),n.uniform1f(n.getUniformLocation(r,"uTransparentPass"),1),n.bindVertexArray(this.transVao),n.drawArrays(n.TRIANGLES,0,d.vertexCount),n.depthMask(!0),n.disable(n.BLEND)),n.bindVertexArray(null)}renderCanvas2D(t,e,a,i){const s=this.ctx2d,n=this.width,r=this.height;s.save(),s.scale(this.dpr,this.dpr),s.clearRect(0,0,n,r);const o=ys[t.style]||ys.architectural,l=(t,e=1,a=1)=>{const i=Math.max(0,Math.min(255,Math.round(255*t[0]*e))),s=Math.max(0,Math.min(255,Math.round(255*t[1]*e))),n=Math.max(0,Math.min(255,Math.round(255*t[2]*e)));return a<1?`rgba(${i},${s},${n},${a.toFixed(3)})`:`rgb(${i},${s},${n})`},d=(t,e,a)=>vs(t,e,a,i,n,r),c=[...e].sort((t,e)=>{const i=a.get(t.floor)??0,s=a.get(e.floor)??0;if(i!==s)return i-s;const n=d(t.x+t.w/2,.3+i,t.y+t.h/2);return d(e.x+e.w/2,.3+s,e.y+e.h/2).ndcZ-n.ndcZ}),p=.42+.65*t.solar.dayFactor;for(const e of c){const i=a.get(e.floor)??0,n=d(e.x,.06+i,e.y),r=d(e.x+e.w,.06+i,e.y),c=d(e.x+e.w,.06+i,e.y+e.h),h=d(e.x,.06+i,e.y+e.h);s.beginPath(),s.moveTo(n.x,n.y),s.lineTo(r.x,r.y),s.lineTo(c.x,c.y),s.lineTo(h.x,h.y),s.closePath(),s.fillStyle=l(o.floor,p),s.fill(),s.strokeStyle=e.area_id===t.selectedAreaId?l(o.accent,1,.9):l(o.wallCap,.85,.65),s.lineWidth=e.area_id===t.selectedAreaId?2.4:1.2,s.stroke();const u=e.covers.length>0?t.animatedCovers[e.area_id]??e.covers.reduce((t,e)=>t+e.position,0)/e.covers.length/100:1;if(t.solar.beamStrength>.04)for(const a of e.windows){const n=Na(e,a,t.solar.lightDir,u);if(!n)continue;const r=n.points.map(([t,e])=>d(t,.08+i,e));s.beginPath(),s.moveTo(r[0].x,r[0].y);for(let t=1;t<r.length;t++)s.lineTo(r[t].x,r[t].y);s.closePath(),s.fillStyle=l(t.solar.sunColor,1.05,Math.min(.48,n.intensity*t.solar.beamStrength*.45)),s.fill()}const m=e.lights.filter(t=>t.on);if(m.length>0){const t=d(e.x+e.w/2,.2+i,e.y+e.h/2),a=Math.max(24,.42*Math.hypot(c.x-n.x,c.y-n.y)),r=s.createRadialGradient(t.x,t.y,4,t.x,t.y,a);r.addColorStop(0,l(m[0].rgb,1.1,.55)),r.addColorStop(1,l(m[0].rgb,1,0)),s.fillStyle=r,s.beginPath(),s.arc(t.x,t.y,a,0,2*Math.PI),s.fill()}const f=d(e.x,1.35+i,e.y),g=d(e.x+e.w,1.35+i,e.y),b=d(e.x,1.35+i,e.y+e.h);s.beginPath(),s.moveTo(n.x,n.y),s.lineTo(r.x,r.y),s.lineTo(g.x,g.y),s.lineTo(f.x,f.y),s.closePath(),s.fillStyle=l(o.wall,.96*p,.88),s.fill(),s.beginPath(),s.moveTo(n.x,n.y),s.lineTo(h.x,h.y),s.lineTo(b.x,b.y),s.lineTo(f.x,f.y),s.closePath(),s.fillStyle=l(o.wall,.84*p,.88),s.fill()}s.restore()}dispose(){const t=this.gl;t&&(this.opaqueVbo&&t.deleteBuffer(this.opaqueVbo),this.transVbo&&t.deleteBuffer(this.transVbo),this.opaqueVao&&t.deleteVertexArray(this.opaqueVao),this.transVao&&t.deleteVertexArray(this.transVao),this.shadowTex&&t.deleteTexture(this.shadowTex),this.shadowFbo&&t.deleteFramebuffer(this.shadowFbo),this.mainProg&&t.deleteProgram(this.mainProg),this.shadowProg&&t.deleteProgram(this.shadowProg),this.gl=null)}}const As=["architectural","nordic_warm","midnight_glass","blueprint_cad"],Ms={architectural:"白模",nordic_warm:"暖居",midnight_glass:"暗夜",blueprint_cad:"蓝图"},Ss=new Set;function Cs(t,e,a){const i=function(){try{const t=document.querySelector("home-assistant");if(t?.hass)return t.hass;const e=t?.shadowRoot?.querySelector("home-assistant-main");if(e?.hass)return e.hass}catch{}return null}();if(i&&"function"==typeof i.callService)try{i.callService(t,e,a)}catch(t){console.warn("[HDP Scene3D] service call failed:",t)}}function Fs(t,e,a){return Math.max(e,Math.min(a,t))}function Es(t){const e=t.closest?t.closest("#hdp-root, .hdp-root"):null;return Boolean(e&&e.classList&&e.classList.contains("hdp-root--card-edit"))}function Ns(t,e){const a=window;e&&e.dispatchEvent(new CustomEvent("hdp-scene3d-save",{detail:JSON.parse(JSON.stringify(t)),bubbles:!0,composed:!0}));try{if("function"==typeof a.hdpGetSettingsDraft){const e=a.hdpGetSettingsDraft();e.home&&"object"==typeof e.home||(e.home={}),e.home.scene_3d=JSON.parse(JSON.stringify(t))}if(function(){try{if("undefined"==typeof localStorage)return!1;const t="__hdp_probe__";return localStorage.setItem(t,"1"),localStorage.removeItem(t),!0}catch{return!1}}())if("function"==typeof a.hdpSaveConfig&&"function"==typeof a.hdpLoadConfig){const e=a.hdpLoadConfig();e.home&&"object"==typeof e.home||(e.home={}),e.home.scene_3d=JSON.parse(JSON.stringify(t)),a.hdpSaveConfig(e),localStorage.setItem("hdp_config_local_override_at",String(Date.now())),"function"==typeof a.hdpSaveToLovelace&&a.hdpSaveToLovelace(e).catch(()=>{})}else{const e=localStorage.getItem("hdp_config"),a=e?JSON.parse(e):{};a.home&&"object"==typeof a.home||(a.home={}),a.home.scene_3d=t,localStorage.setItem("hdp_config",JSON.stringify(a)),localStorage.setItem("hdp_config_local_override_at",String(Date.now()))}"function"==typeof a.hdpShowToast&&a.hdpShowToast("3D 户型与风格已保存","success")}catch(t){console.warn("[HDP Scene3D] failed to save config:",t)}}function zs(t){let e=1/0,a=1/0,i=-1/0,s=-1/0;for(const n of t)e=Math.min(e,n.x),a=Math.min(a,n.y),i=Math.max(i,n.x+n.w),s=Math.max(s,n.y+n.h);return Number.isFinite(e)?{minX:e,minY:a,maxX:i,maxY:s,width:Math.max(2,i-e),depth:Math.max(2,s-a)}:{minX:0,minY:0,maxX:4,maxY:3,width:4,depth:3}}function Is(t){return t.map(t=>({...t,windows:[...t.windows],lights:t.lights.map(t=>({...t,rgb:[...t.rgb]})),covers:t.covers.map(t=>({...t})),climates:t.climates.map(t=>({...t})),fans:t.fans.map(t=>({...t}))}))}function Ts(t,e=!1){if(!t||t.__hdpScene3DMounted)return null;const a=t.querySelector("[data-scene3d-payload]"),n=a?.getAttribute("data-scene3d-payload")||a?.textContent||"";if(!n)return null;let r;try{r=JSON.parse(n)}catch{return null}const o=t.querySelector("canvas.s3d-canvas"),l=t.querySelector(".s3d-stage"),d=t.querySelector(".s3d-labels"),c=t.querySelector(".s3d-popover"),p=t.querySelector("[data-s3d-solar-phase]"),h=t.querySelector("[data-s3d-solar-meta]"),u=t.querySelector("[data-s3d-summary]"),m=t.querySelector(".s3d-scrubber"),f=t.querySelector("[data-s3d-time-slider]"),g=t.querySelector("[data-s3d-time-label]"),b=t.querySelector('[data-s3d-action="live-sun"]'),v=t.querySelector('[data-s3d-action="toggle-play"]'),y=t.querySelector('[data-s3d-action="cycle-style"]');if(!o||!l)return null;const _=new ks(o);let x=1;t.setAttribute("data-s3d-backend",_.backend);const w=r.config.camera_preset||"iso",$=$s(w,r.bounds),k={},A={};for(const t of r.rooms){k[t.area_id]=t.covers.length?t.covers.reduce((t,e)=>t+e.position,0)/t.covers.length/100:1;const e=t.lights.filter(t=>t.on).reduce((t,e)=>t+Math.max(.15,e.brightness),0);A[t.area_id]=e>0?Math.min(1.2,.45+.45*e):0}const M=(()=>{const t=r.floors.map(t=>t.level);if(t.includes(1))return 1;const e=new Map;for(const t of r.rooms)e.set(t.floor,(e.get(t.floor)||0)+1);let a=t[0]??1,i=-1;for(const s of t){const t=e.get(s)||0;t>i&&(i=t,a=s)}return a})(),S={container:t,renderer:_,snapshot:r,baseRooms:Is(r.rooms),activeFloor:M,style:r.config.style||"architectural",northAngle:r.config.north_angle||0,showLabels:!1!==r.config.show_labels,showScrubber:!1!==r.config.show_time_scrubber,floorSpacing:r.config.floor_spacing??ws,cameraPreset:w,camera:{...$},targetCamera:{...$},selectedAreaId:null,hoveredAreaId:null,simulatedHour:null,playingTimelapse:!1,animatedCovers:k,animatedLights:A,rafId:null,lastFrameMs:0,elapsedSec:0,visible:!0,customModelVertices:null,loadedModelUrl:"",resizeObserver:null,intersectionObserver:null,requestRender:()=>{},applyLiveState:()=>{},dispose:()=>{}},C=t.querySelector("[data-s3d-floor-tabs]"),F=()=>{if(S.activeFloor===Da)return S.snapshot.rooms;const t=S.snapshot.rooms.filter(t=>t.floor===S.activeFloor);return t.length?t:S.snapshot.rooms},E=(t,e)=>{const a=(t||"").trim();return e?(S.customModelVertices=ss(e,S.snapshot.bounds),S.loadedModelUrl=a||"__local_glb__",void S.requestRender()):a?void(a!==S.loadedModelUrl&&(S.loadedModelUrl=a,async function(t){const e=await fetch(t);if(!e.ok)throw new Error(`HTTP ${e.status} 无法加载 3D 模型`);return is(await e.arrayBuffer())}(a).then(t=>{S.loadedModelUrl===a&&(S.customModelVertices=ss(t,S.snapshot.bounds),S.requestRender())}).catch(t=>{console.warn("[HDP Scene3D] failed to load GLB model:",t),S.loadedModelUrl===a&&(S.customModelVertices=null,S.requestRender())}))):(S.customModelVertices=null,S.loadedModelUrl="",void S.requestRender())},N=()=>Ea({sun:S.snapshot.sun,northAngle:S.northAngle,weatherCondition:S.snapshot.weather_condition,simulatedHour:S.simulatedHour,darkMode:S.snapshot.dark_mode||"midnight_glass"===S.style||"blueprint_cad"===S.style}),z=()=>{const e=N();if(l){const t=!S.snapshot.dark_mode&&"midnight_glass"!==S.style&&"blueprint_cad"!==S.style,a="midnight_glass"===S.style?"#090E1A":"blueprint_cad"===S.style?"#071326":t&&e.elevation<0?"#E8EFF8":e.skyTop,i="midnight_glass"===S.style?"#172033":"blueprint_cad"===S.style?"#102A4C":t&&e.elevation<0?"#D4DFEE":e.skyBottom;l.style.background=`linear-gradient(180deg, ${a} 0%, ${i} 100%)`}if(p&&(p.textContent=e.phaseLabel),h){const t=`${e.elevation>=0?"+":""}${Math.round(e.elevation)}°`,a=`${Math.round(e.azimuth)}°`;h.textContent=e.simulated?`模拟 ${za(e.hour)} · 仰角 ${t}`:`实时太阳 · 方位 ${a} · 仰角 ${t}`}if(u){const t=F(),e=t.reduce((t,e)=>t+e.lights.filter(t=>t.on).length,0),a=t.reduce((t,e)=>t+e.lights.length,0),i=t.reduce((t,e)=>t+e.covers.length,0),s=t.reduce((t,e)=>t+e.climates.filter(t=>t.active).length,0),n=t.reduce((t,e)=>t+e.fans.filter(t=>t.on).length,0),r=[];a>0&&r.push(`灯光 ${e}/${a}`),i>0&&r.push(`窗帘 ${i}`),s>0&&r.push(`空调 ${s} 开`),n>0&&r.push(`风扇 ${n} 开`),u.textContent=r.length?r.join(" · "):`${t.length} 个空间`}if(y&&(y.textContent=`风格：${Ms[S.style]}`),m&&(m.style.display=S.showScrubber?"":"none"),f&&!f.matches(":active")&&(f.value=e.hour.toFixed(1)),g&&(g.textContent=za(e.hour)),b){const t=null===S.simulatedHour;b.setAttribute("data-active",t?"true":"false"),b.textContent=t?"实时太阳":"恢复实时"}v&&(v.setAttribute("aria-pressed",S.playingTimelapse?"true":"false"),v.textContent=S.playingTimelapse?"⏸":"▶"),t.querySelectorAll("[data-s3d-cam]").forEach(t=>{t.setAttribute("data-active",t.getAttribute("data-s3d-cam")===S.cameraPreset?"true":"false")}),(()=>{if(!C)return;const t=new Map;for(const e of S.snapshot.rooms)t.has(e.floor)||t.set(e.floor,Ra(e.floor,e.floor_name));const e=Array.from(t.keys()).sort((t,e)=>t-e);if(S.snapshot.floors=e.map(e=>({level:e,name:t.get(e)||Ra(e)})),e.length<=1)return C.style.display="none",C.innerHTML="",void(1===e.length&&S.activeFloor!==e[0]&&(S.activeFloor=e[0]));C.style.display="";const a=[`<button type="button" class="s3d-hud-btn" data-s3d-floor="999" data-active="${S.activeFloor===Da?"true":"false"}">全部</button>`,...e.map(e=>{const a=Ra(e,t.get(e)),n=a.replace(/\s.*$/,"");return`<button type="button" class="s3d-hud-btn" data-s3d-floor="${e}" data-active="${S.activeFloor===e?"true":"false"}" title="${s(a)}">${i(n)}</button>`})].join("");C.innerHTML!==a&&(C.innerHTML=a)})(),t.querySelectorAll("[data-s3d-floor]").forEach(t=>{t.setAttribute("data-active",Number(t.getAttribute("data-s3d-floor"))===S.activeFloor?"true":"false")})},I=()=>{if(!c)return;if(!S.selectedAreaId)return c.style.display="none",void(c.innerHTML="");const t=S.snapshot.rooms.find(t=>t.area_id===S.selectedAreaId);if(!t)return void(c.style.display="none");const e=t.lights.some(t=>t.on),a=t.lights.find(t=>t.on)||t.lights[0],n=t.lights.length>0?`<div class="s3d-pop-group">\n          <div class="s3d-pop-row">\n            <span class="s3d-pop-label">灯光 (${t.lights.filter(t=>t.on).length}/${t.lights.length})</span>\n            <button type="button" class="s3d-chip-btn" data-s3d-room-all-lights="${s(t.area_id)}" data-target-state="${e?"off":"on"}">${e?"全部关闭":"全部打开"}</button>\n          </div>\n          <div class="s3d-chip-wrap">\n            ${t.lights.map(t=>`\n              <button type="button" class="s3d-chip-btn" data-s3d-toggle-light="${s(t.entity_id)}" data-active="${t.on?"true":"false"}">\n                <span class="s3d-chip-dot"></span>${i(t.name)}\n              </button>\n            `).join("")}\n          </div>\n          ${a&&a.supports_brightness?`\n            <label class="s3d-slider-row">\n              <span>亮度</span>\n              <input type="range" min="1" max="100" value="${Math.max(1,Math.round(100*(a.on?a.brightness:.7)))}" data-s3d-light-bri="${s(a.entity_id)}">\n              <span data-s3d-bri-val>${Math.round(100*(a.on?a.brightness:0))}%</span>\n            </label>\n          `:""}\n          ${a&&a.supports_color_temp?`\n            <label class="s3d-slider-row">\n              <span>色温</span>\n              <input type="range" min="${a.min_kelvin||2700}" max="${a.max_kelvin||6500}" step="100" value="${a.kelvin||3500}" data-s3d-light-ct="${s(a.entity_id)}">\n              <span data-s3d-ct-val>${a.kelvin||3500}K</span>\n            </label>\n          `:""}\n        </div>`:"",r=t.covers.length>0?`<div class="s3d-pop-group">\n          <div class="s3d-pop-label">窗帘与采光</div>\n          ${t.covers.map(e=>`\n            <div class="s3d-cover-row">\n              <div class="s3d-pop-row">\n                <span class="s3d-sub-name">${i(e.name)}</span>\n                <span class="s3d-val-pill" data-s3d-cover-val="${s(e.entity_id)}">${e.position}%</span>\n              </div>\n              <div class="s3d-slider-row">\n                <button type="button" class="s3d-mini-btn" data-s3d-cover-preset="${s(e.entity_id)}" data-pos="0">关</button>\n                <input type="range" min="0" max="100" value="${e.position}" data-s3d-cover-slider="${s(e.entity_id)}" data-area-id="${s(t.area_id)}">\n                <button type="button" class="s3d-mini-btn" data-s3d-cover-preset="${s(e.entity_id)}" data-pos="100">开</button>\n              </div>\n            </div>\n          `).join("")}\n        </div>`:"",o=t.climates.length>0?`<div class="s3d-pop-group">\n          <div class="s3d-pop-label">空调气流</div>\n          ${t.climates.map(t=>`\n            <div class="s3d-pop-row">\n              <span class="s3d-sub-name">${i(t.name)}${null!=t.target_temp?` · ${t.target_temp}°C`:""}</span>\n              <div class="s3d-chip-wrap">\n                <button type="button" class="s3d-mini-btn" data-s3d-climate-mode="${s(t.entity_id)}" data-mode="cool" data-active="${"cool"===t.mode?"true":"false"}">制冷</button>\n                <button type="button" class="s3d-mini-btn" data-s3d-climate-mode="${s(t.entity_id)}" data-mode="heat" data-active="${"heat"===t.mode?"true":"false"}">制热</button>\n                <button type="button" class="s3d-mini-btn" data-s3d-climate-mode="${s(t.entity_id)}" data-mode="off" data-active="${t.active?"false":"true"}">关</button>\n              </div>\n            </div>\n          `).join("")}\n        </div>`:"",l=t.fans.length>0?`<div class="s3d-pop-group">\n          <div class="s3d-pop-label">风扇</div>\n          <div class="s3d-chip-wrap">\n            ${t.fans.map(t=>`\n              <button type="button" class="s3d-chip-btn" data-s3d-toggle-fan="${s(t.entity_id)}" data-active="${t.on?"true":"false"}">\n                <span class="s3d-chip-dot"></span>${i(t.name)}${t.on&&t.percentage?` (${t.percentage}%)`:""}\n              </button>\n            `).join("")}\n          </div>\n        </div>`:"",d=n||r||o||l?"":'<div class="s3d-pop-empty">该空间暂未绑定灯光、窗帘、空调或风扇实体</div>',p="_default"!==t.area_id?`<button type="button" class="s3d-mini-btn" data-s3d-open-area="${s(t.area_id)}">进入房间 →</button>`:"";c.innerHTML=`\n      <div class="s3d-pop-head">\n        <div>\n          <strong>${i(t.name)}</strong>\n          ${t.temp?`<span class="s3d-pop-temp">${i(t.temp)}</span>`:""}\n        </div>\n        <div class="s3d-pop-head-actions">\n          ${p}\n          <button type="button" class="s3d-pop-close" data-s3d-action="close-popover" aria-label="关闭房间控制">×</button>\n        </div>\n      </div>\n      ${n}\n      ${r}\n      ${o}\n      ${l}\n      ${d}\n    `,c.style.display=""},T=t=>{if(S.rafId=null,!S.visible||"undefined"!=typeof document&&document.hidden)return;const e=S.lastFrameMs?Math.min(.05,(t-S.lastFrameMs)/1e3):.016;S.lastFrameMs=t,S.elapsedSec+=e;let a=!1;if(S.playingTimelapse){const t=S.simulatedHour??N().hour;S.simulatedHour=(t+2.2*e)%24,a=!0}const s=1-Math.exp(-10*e);Math.abs(S.targetCamera.yaw-S.camera.yaw)+Math.abs(S.targetCamera.pitch-S.camera.pitch)+Math.abs(S.targetCamera.distance-S.camera.distance)+Math.abs(S.targetCamera.targetX-S.camera.targetX)+Math.abs(S.targetCamera.targetZ-S.camera.targetZ)>.0015?(S.camera.yaw+=(S.targetCamera.yaw-S.camera.yaw)*s,S.camera.pitch+=(S.targetCamera.pitch-S.camera.pitch)*s,S.camera.distance+=(S.targetCamera.distance-S.camera.distance)*s,S.camera.targetX+=(S.targetCamera.targetX-S.camera.targetX)*s,S.camera.targetZ+=(S.targetCamera.targetZ-S.camera.targetZ)*s,a=!0):S.camera={...S.targetCamera};const n=1-Math.exp(-8*e);for(const t of S.snapshot.rooms){const e=t.covers.length?t.covers.reduce((t,e)=>t+e.position,0)/t.covers.length/100:1,i=S.animatedCovers[t.area_id]??e;Math.abs(e-i)>.003?(S.animatedCovers[t.area_id]=i+(e-i)*n,a=!0):S.animatedCovers[t.area_id]=e;const s=t.lights.filter(t=>t.on).reduce((t,e)=>t+Math.max(.15,e.brightness),0),r=s>0?Math.min(1.25,.45+.48*s):0,o=S.animatedLights[t.area_id]??r;Math.abs(r-o)>.004?(S.animatedLights[t.area_id]=o+(r-o)*n,a=!0):S.animatedLights[t.area_id]=r}const r=N();z();(t=>{if(!d)return;if(!S.showLabels)return void(d.innerHTML="");const e=F(),a=new Map(e.map(t=>[t.area_id,t])),s=new Map;d.querySelectorAll("[data-s3d-label]").forEach(t=>{const e=t.getAttribute("data-s3d-label");e&&s.set(e,t)});const n=new Set;for(const e of t){const t=a.get(e.area_id);if(!t)continue;n.add(e.area_id);let r=s.get(e.area_id);if(!r){const t=document.createElement("button");t.type="button",t.className="s3d-room-pill",t.setAttribute("data-s3d-label",e.area_id),d.appendChild(t),r=t}const o=t.lights.filter(t=>t.on).length,l=t.climates.some(t=>t.active),c=t.fans.some(t=>t.on);r.setAttribute("data-selected",S.selectedAreaId===t.area_id?"true":"false"),r.setAttribute("data-lit",o>0?"true":"false"),r.style.display=e.visible?"":"none",r.style.transform=`translate(-50%, -50%) translate(${Math.round(e.x)}px, ${Math.round(e.y)}px)`;const p=[];if(o>0&&p.push('<span class="s3d-dot s3d-dot--light" title="灯光开启"></span>'),t.covers.length>0){const e=Math.round(t.covers.reduce((t,e)=>t+e.position,0)/t.covers.length);p.push(`<span class="s3d-pill-meta">${e}%</span>`)}l&&p.push('<span class="s3d-dot s3d-dot--ac" title="空调运行中"></span>'),c&&p.push('<span class="s3d-dot s3d-dot--fan" title="风扇运行中"></span>'),t.temp&&p.push(`<span class="s3d-pill-meta">${i(t.temp)}</span>`);const h=`${S.activeFloor===Da&&S.snapshot.floors.length>1?`<span class="s3d-pill-meta" style="opacity:0.78;font-weight:700;">${i(Ra(t.floor,t.floor_name).replace(/\s.*$/,""))} ·</span>`:""}<span class="s3d-pill-name">${i(t.name)}</span>${p.join("")}`;r.innerHTML!==h&&(r.innerHTML=h)}s.forEach((t,e)=>{n.has(e)||t.remove()})})(S.renderer.render({snapshot:S.snapshot,activeFloor:S.activeFloor,style:S.style,solar:r,camera:"iso"===S.cameraPreset&&1!==x?{...S.camera,distance:S.camera.distance*x}:S.camera,selectedAreaId:S.selectedAreaId,hoveredAreaId:S.hoveredAreaId,animatedCovers:S.animatedCovers,animatedLights:S.animatedLights,elapsedSec:S.elapsedSec,floorSpacing:S.floorSpacing,customModelVertices:S.customModelVertices})),a||(()=>{if(S.playingTimelapse)return!0;const t=F();for(const e of t){if(e.fans.some(t=>t.on))return!0;if(e.climates.some(t=>t.active))return!0}return!1})()?S.rafId=requestAnimationFrame(T):S.lastFrameMs=0};S.requestRender=()=>{null==S.rafId&&(S.rafId=requestAnimationFrame(T))};let B=!1,L=0,D=0,O=0;const P=e=>{if(!Es(t)&&(0===e.button||"mouse"!==e.pointerType)&&(B=!0,L=0,D=e.clientX,O=e.clientY,o.setPointerCapture))try{o.setPointerCapture(e.pointerId)}catch{}},j=()=>{const t=new Map;if(S.activeFloor!==Da)return t.set(S.activeFloor,0),t;const e=Array.from(new Set(S.snapshot.rooms.map(t=>t.floor))).sort((t,e)=>t-e);return e.forEach((e,a)=>t.set(e,a*S.floorSpacing)),t},R=e=>{if(Es(t))return;if(B){const t=e.clientX-D,a=e.clientY-O;return D=e.clientX,O=e.clientY,L+=Math.hypot(t,a),S.targetCamera.yaw-=.0085*t,S.targetCamera.pitch=Fs(S.targetCamera.pitch+.0065*a,.28,1.48),void S.requestRender()}const a=S.renderer.pickRoomAt(e.clientX,e.clientY,F(),j());a!==S.hoveredAreaId&&(S.hoveredAreaId=a,o.style.cursor=a?"pointer":"grab",S.requestRender())},U=t=>{if(B){if(B=!1,o.releasePointerCapture)try{o.releasePointerCapture(t.pointerId)}catch{}if(L<6){const e=S.renderer.pickRoomAt(t.clientX,t.clientY,F(),j());S.selectedAreaId=e===S.selectedAreaId?null:e,I(),S.requestRender()}}},H=e=>{if(Es(t))return;e.preventDefault();const a=Math.max(S.snapshot.bounds.width,S.snapshot.bounds.depth,3.6);S.targetCamera.distance=Fs(S.targetCamera.distance*(1+.001*e.deltaY),.72*a,2.4*a),S.requestRender()};o.addEventListener("pointerdown",P),o.addEventListener("pointermove",R),o.addEventListener("pointerup",U),o.addEventListener("pointercancel",U),o.addEventListener("wheel",H,{passive:!1});const V=t=>{t.style&&(S.style=t.style),null!=t.north_angle&&(S.northAngle=t.north_angle),t.camera_preset&&(S.cameraPreset=t.camera_preset,S.targetCamera=$s(t.camera_preset,S.snapshot.bounds)),null!=t.show_labels&&(S.showLabels=t.show_labels),null!=t.show_time_scrubber&&(S.showScrubber=t.show_time_scrubber),null!=t.floor_spacing&&Number.isFinite(Number(t.floor_spacing))&&(S.floorSpacing=Fs(Number(t.floor_spacing),2,5)),void 0!==t.custom_model_url&&(S.snapshot.config.custom_model_url=t.custom_model_url||void 0,E(t.custom_model_url));const e=new Set(t.hidden_areas||[]);if(S.snapshot.config.hidden_areas=e.size?Array.from(e):void 0,Array.isArray(t.rooms)&&t.rooms.length){const a=new Map(t.rooms.map(t=>[t.area_id,t])),i=S.baseRooms.filter(t=>!e.has(t.area_id)),s=i.length?i:S.baseRooms,n=new Map(S.baseRooms.flatMap(t=>t.lights.map(t=>[t.entity_id,t]))),r=new Map(S.baseRooms.flatMap(t=>t.covers.map(t=>[t.entity_id,t]))),o=new Map(S.baseRooms.flatMap(t=>t.climates.map(t=>[t.entity_id,t]))),l=new Map(S.baseRooms.flatMap(t=>t.fans.map(t=>[t.entity_id,t]))),d=(t,e,a)=>{if(!Array.isArray(t)||!t.length)return a;const i=[];for(const a of t){const t=e.get(a);t&&i.push(t)}return i};S.snapshot.rooms=s.map(t=>{const e=a.get(t.area_id);if(!e)return t;const i=void 0!==e.floor?e.floor:t.floor;return{...t,room_type:e.room_type||t.room_type,floor:i,floor_name:Ra(i,i===t.floor?t.floor_name:void 0),x:e.x,y:e.y,w:e.w,h:e.h,windows:e.windows?[...e.windows]:t.windows,lights:d(e.light_entities,n,t.lights),covers:d(e.cover_entities,r,t.covers),climates:d(e.climate_entities,o,t.climates),fans:d(e.fan_entities,l,t.fans)}}),S.snapshot.bounds=zs(S.snapshot.rooms);const c=$s(S.cameraPreset,S.snapshot.bounds);S.targetCamera.targetX=c.targetX,S.targetCamera.targetZ=c.targetZ}z(),S.requestRender()},W=e=>{if(Es(t))return;const a=e.target;if(!a)return;const i=a.closest("[data-s3d-label]");if(i){const t=i.getAttribute("data-s3d-label");return S.selectedAreaId=t===S.selectedAreaId?null:t,I(),void S.requestRender()}const s=a.closest("[data-s3d-cam]");if(s){const t=s.getAttribute("data-s3d-cam")||"iso";return S.cameraPreset=t,S.targetCamera=$s(t,S.snapshot.bounds),z(),void S.requestRender()}const n=a.closest("[data-s3d-floor]");if(n)return S.activeFloor=Number(n.getAttribute("data-s3d-floor")||1),S.selectedAreaId=null,I(),z(),void S.requestRender();const r=a.closest("[data-s3d-action]");if(r){const e=r.getAttribute("data-s3d-action");if("close-popover"===e)S.selectedAreaId=null,I(),S.requestRender();else if("live-sun"===e)S.simulatedHour=null,S.playingTimelapse=!1,z(),S.requestRender();else if("toggle-play"===e)S.playingTimelapse=!S.playingTimelapse,S.playingTimelapse&&null===S.simulatedHour&&(S.simulatedHour=N().hour),z(),S.requestRender();else if("cycle-style"===e){const t=As.indexOf(S.style);S.style=As[(t+1)%As.length],z(),S.requestRender()}else if("open-customizer"===e){const e=new Map((S.snapshot.config.rooms||[]).map(t=>[t.area_id,t])),a={style:S.style,north_angle:S.northAngle,camera_preset:S.cameraPreset,show_labels:S.showLabels,show_time_scrubber:S.showScrubber,floor_spacing:S.floorSpacing,hidden_areas:S.snapshot.config.hidden_areas?[...S.snapshot.config.hidden_areas]:void 0,custom_model_url:S.snapshot.config.custom_model_url,rooms:S.snapshot.rooms.map(t=>{const a=e.get(t.area_id);return{area_id:t.area_id,label:t.name,room_type:t.room_type,floor:t.floor,x:t.x,y:t.y,w:t.w,h:t.h,windows:[...t.windows],light_entities:a?.light_entities?[...a.light_entities]:void 0,cover_entities:a?.cover_entities?[...a.cover_entities]:void 0,climate_entities:a?.climate_entities?[...a.climate_entities]:void 0,fan_entities:a?.fan_entities?[...a.fan_entities]:void 0}})};ms({initialConfig:a,currentRooms:S.snapshot.rooms,allAreas:S.snapshot.all_areas,availableEntities:S.snapshot.available_entities,onCustomModelParsed:(t,e)=>E(e,t),onPreview:t=>V(t),onSave:e=>{V(e),S.snapshot.config.rooms=e.rooms,Ns(e,t)},onResetAuto:()=>(S.snapshot.rooms=Is(S.baseRooms),S.snapshot.bounds=zs(S.snapshot.rooms),S.snapshot.config.rooms=void 0,S.floorSpacing=ws,E(""),{style:"architectural",north_angle:0,camera_preset:"iso",show_labels:!0,show_time_scrubber:!0,floor_spacing:ws,hidden_areas:[],custom_model_url:"",rooms:S.baseRooms.map(t=>({area_id:t.area_id,label:t.name,room_type:t.room_type,floor:t.floor,x:t.x,y:t.y,w:t.w,h:t.h,windows:[...t.windows]}))}),onCancel:()=>V(a)})}return}const o=a.closest("[data-s3d-open-area]");if(o){const t=o.getAttribute("data-s3d-open-area");if(t){const e=window;o.dispatchEvent(new CustomEvent("hdp-open-area",{detail:{areaId:t},bubbles:!0,composed:!0})),"function"==typeof e.hdpShowView?e.hdpShowView(t,!1):(S.selectedAreaId=null,I(),S.requestRender())}return}const l=a.closest("[data-s3d-room-all-lights]");if(l){const t=l.getAttribute("data-s3d-room-all-lights"),e="on"===l.getAttribute("data-target-state"),a=S.snapshot.rooms.find(e=>e.area_id===t);if(a&&a.lights.length){const t=a.lights.map(t=>t.entity_id);for(const t of a.lights)t.on=e,e&&t.brightness<=.05&&(t.brightness=.85);Cs("light",e?"turn_on":"turn_off",{entity_id:t}),I(),z(),S.requestRender()}return}const d=a.closest("[data-s3d-toggle-light]");if(d){const t=d.getAttribute("data-s3d-toggle-light")||"";for(const e of S.snapshot.rooms){const a=e.lights.find(e=>e.entity_id===t);if(a){a.on=!a.on,a.on&&a.brightness<=.05&&(a.brightness=.85),Cs("light","toggle",{entity_id:t}),I(),z(),S.requestRender();break}}return}const c=a.closest("[data-s3d-cover-preset]");if(c){const t=c.getAttribute("data-s3d-cover-preset")||"",e=Fs(Number(c.getAttribute("data-pos")||0),0,100);for(const a of S.snapshot.rooms){const i=a.covers.find(e=>e.entity_id===t);if(i){i.position=e,i.state=0===e?"closed":"open",Cs("cover","set_cover_position",{entity_id:t,position:e}),I(),z(),S.requestRender();break}}return}const p=a.closest("[data-s3d-climate-mode]");if(p){const t=p.getAttribute("data-s3d-climate-mode")||"",e=p.getAttribute("data-mode")||"off";for(const a of S.snapshot.rooms){const i=a.climates.find(e=>e.entity_id===t);if(i){i.mode=e,i.active="off"!==e,Cs("climate","set_hvac_mode",{entity_id:t,hvac_mode:e}),I(),z(),S.requestRender();break}}return}const h=a.closest("[data-s3d-toggle-fan]");if(h){const t=h.getAttribute("data-s3d-toggle-fan")||"";for(const e of S.snapshot.rooms){const a=e.fans.find(e=>e.entity_id===t);if(a){a.on=!a.on,a.on&&a.percentage<=0&&(a.percentage=60),Cs("fan","toggle",{entity_id:t}),I(),z(),S.requestRender();break}}}},q=t=>{const e=t.target;if(!e)return;if(e.hasAttribute("data-s3d-time-slider"))return S.playingTimelapse=!1,S.simulatedHour=Fs(Number(e.value||12),0,24),z(),void S.requestRender();const a=e.getAttribute("data-s3d-cover-slider");if(a){const t=Fs(Math.round(Number(e.value||0)),0,100);for(const e of S.snapshot.rooms){const i=e.covers.find(t=>t.entity_id===a);if(i){i.position=t,i.state=0===t?"closed":"open";const e=c?.querySelector(`[data-s3d-cover-val="${a}"]`);e&&(e.textContent=`${t}%`),S.requestRender();break}}return}const i=e.getAttribute("data-s3d-light-bri");if(i){const t=Fs(Math.round(Number(e.value||0)),1,100);for(const e of S.snapshot.rooms){const a=e.lights.find(t=>t.entity_id===i);if(a){a.on=!0,a.brightness=t/100;const e=c?.querySelector("[data-s3d-bri-val]");e&&(e.textContent=`${t}%`),S.requestRender();break}}return}const s=e.getAttribute("data-s3d-light-ct");if(s){const t=Fs(Math.round(Number(e.value||3500)),1800,6500);for(const e of S.snapshot.rooms){const a=e.lights.find(t=>t.entity_id===s);if(a){a.on=!0,a.kelvin=t,a.rgb=Ca({color_temp_kelvin:t});const e=c?.querySelector("[data-s3d-ct-val]");e&&(e.textContent=`${t}K`),S.requestRender();break}}}},X=t=>{const e=t.target;if(!e)return;const a=e.getAttribute("data-s3d-cover-slider");if(a){return void Cs("cover","set_cover_position",{entity_id:a,position:Fs(Math.round(Number(e.value||0)),0,100)})}const i=e.getAttribute("data-s3d-light-bri");if(i){return void Cs("light","turn_on",{entity_id:i,brightness_pct:Fs(Math.round(Number(e.value||0)),1,100)})}const s=e.getAttribute("data-s3d-light-ct");if(s){Cs("light","turn_on",{entity_id:s,color_temp_kelvin:Fs(Math.round(Number(e.value||3500)),1800,6500)})}};t.addEventListener("click",W),t.addEventListener("input",q),t.addEventListener("change",X),S.applyLiveState=(t,e)=>{if(!t||!e)return;const a=e.attributes||{};let i=!1;if("sun.sun"===t){const t=Number(a.azimuth),e=Number(a.elevation);Number.isFinite(t)&&Number.isFinite(e)&&(S.snapshot.sun={source:"sun.sun",azimuth:(t%360+360)%360,elevation:Fs(e,-90,90),state:e>=0?"above_horizon":"below_horizon"},i=!0)}else if(t===S.snapshot.weather_entity){const t=String(e.state||"");S.snapshot.weather_condition=["unknown","unavailable"].includes(t)?"":t,i=!0}else if(t.startsWith("light."))for(const s of S.snapshot.rooms){const n=s.lights.find(e=>e.entity_id===t);if(!n)continue;n.on="on"===e.state;const r=Number(a.brightness);n.brightness=n.on?Number.isFinite(r)?Fs(r/255,.05,1):.85:0,n.rgb=Ca(a);const o=Number(a.color_temp_kelvin)||(Number(a.color_temp)?Math.round(1e6/Number(a.color_temp)):void 0);o&&(n.kelvin=o),i=!0}else if(t.startsWith("cover."))for(const s of S.snapshot.rooms){const n=s.covers.find(e=>e.entity_id===t);if(!n)continue;const r=Number(a.current_position);n.position=Number.isFinite(r)?Fs(Math.round(r),0,100):"closed"===e.state?0:100,n.state=String(e.state||"open"),i=!0}else if(t.startsWith("climate."))for(const s of S.snapshot.rooms){const n=s.climates.find(e=>e.entity_id===t);n&&(n.mode=String(e.state||"off").toLowerCase(),n.active=!["off","unavailable","unknown","idle"].includes(n.mode),Number.isFinite(Number(a.temperature))&&(n.target_temp=Number(a.temperature)),i=!0)}else if(t.startsWith("fan."))for(const s of S.snapshot.rooms){const n=s.fans.find(e=>e.entity_id===t);if(!n)continue;n.on="on"===e.state;const r=Number(a.percentage);n.percentage=Number.isFinite(r)?Fs(Math.round(r),0,100):n.on?60:0,i=!0}i&&(S.selectedAreaId&&I(),z(),S.requestRender())};const Y=()=>{const t=l.getBoundingClientRect(),a=t.width||l.clientWidth||640,i=t.height||l.clientHeight||360;e&&(x=Fs(1.6*i/a,1.14,1.9)),S.renderer.resize(a,i),S.requestRender()};"undefined"!=typeof ResizeObserver&&(S.resizeObserver=new ResizeObserver(Y),S.resizeObserver.observe(l)),"undefined"!=typeof IntersectionObserver&&(S.intersectionObserver=new IntersectionObserver(t=>{const e=t[0];e&&(S.visible=e.isIntersecting,S.visible&&S.requestRender())},{threshold:.05}),S.intersectionObserver.observe(t));const K=()=>{!document.hidden&&S.visible&&S.requestRender()};return document.addEventListener("visibilitychange",K),S.dispose=()=>{null!=S.rafId&&cancelAnimationFrame(S.rafId),S.resizeObserver&&S.resizeObserver.disconnect(),S.intersectionObserver&&S.intersectionObserver.disconnect(),document.removeEventListener("visibilitychange",K),o.removeEventListener("pointerdown",P),o.removeEventListener("pointermove",R),o.removeEventListener("pointerup",U),o.removeEventListener("pointercancel",U),o.removeEventListener("wheel",H),t.removeEventListener("click",W),t.removeEventListener("input",q),t.removeEventListener("change",X),S.renderer.dispose(),Ss.delete(S),delete t.__hdpScene3DMounted},t.__hdpScene3DMounted=S,Ss.add(S),Y(),z(),r.config.custom_model_url&&E(r.config.custom_model_url),S.requestRender(),S.dispose}function Bs(t,e){for(const a of Array.from(Ss))a.container.isConnected?a.applyLiveState(t,e):a.dispose()}const Ls={architectural:"白模",nordic_warm:"暖居",midnight_glass:"暗夜",blueprint_cad:"蓝图"};class Ds extends Ve{constructor(){super(...arguments),this.themeMode="dark",this._disposeScene=null,this._lastStatesRef=null,this._lastThemeMode=null,this._lastSceneCfgKey="",this._mountedOnce=!1}setConfig(t){this.config=t}getCardSize(){return 6}disconnectedCallback(){super.disconnectedCallback(),this._disposeScene&&(this._disposeScene(),this._disposeScene=null),this._mountedOnce=!1}firstUpdated(){this._mountIfNeeded()}_sceneConfigKey(){const t=this.config;return JSON.stringify([t?.hdp_config?.home?.scene_3d||null,this.hass&&!1!==t?.hdp_config?.header?.weather_scene?Ze(this.hass,t?.hdp_config?.header?.weather_entity??t?.weather_entity):"",!1!==t?.hdp_config?.devices?.hide_indicator_lights,this.hass&&e(this.hass,t||{})])}updated(){const t=this._sceneConfigKey(),e=null!==this._lastThemeMode&&this._lastThemeMode!==this.themeMode,a=""!==this._lastSceneCfgKey&&this._lastSceneCfgKey!==t;if(this._mountedOnce&&(e||a)&&(this._disposeScene&&(this._disposeScene(),this._disposeScene=null),this._mountedOnce=!1),!this._mountedOnce)return void this._mountIfNeeded();if(!this.hass?.states||this.hass.states===this._lastStatesRef)return;const i=this._lastStatesRef||{},s=this.hass.states;this._lastStatesRef=s;for(const t of Object.keys(s))i[t]!==s[t]&&Bs(t,s[t])}_mountIfNeeded(){if(!this.hass||this._mountedOnce)return;const t=this.renderRoot.querySelector('[data-hdp-scene3d="true"]');if(!t)return;const a=this.config||{},i="dark"===this.themeMode;this._lastThemeMode=this.themeMode;const s=ai(this.hass,a,{canCustomize:e(this.hass,a),darkMode:i}),n=t.querySelector("[data-scene3d-payload]");if(!n)return;n.setAttribute("data-scene3d-payload",JSON.stringify(s));const r=Ea({sun:s.sun,northAngle:s.config.north_angle,weatherCondition:s.weather_condition,darkMode:i||"midnight_glass"===s.config.style||"blueprint_cad"===s.config.style}),o=t.querySelector("[data-s3d-solar-phase]");o&&(o.textContent=r.phaseLabel);const l=t.querySelector("[data-s3d-solar-meta]");l&&(l.textContent=`实时太阳 · 方位 ${Math.round(r.azimuth)}° · 仰角 ${r.elevation>=0?"+":""}${Math.round(r.elevation)}°`);const d=t.querySelector("[data-s3d-time-label]");d&&(d.textContent=za(r.hour));const c=t.querySelector('[data-s3d-action="cycle-style"]');c&&(c.textContent=`风格：${Ls[s.config.style]||"白模"}`);const p=t.querySelector(".s3d-stage");if(p){const t=!i&&"midnight_glass"!==s.config.style&&"blueprint_cad"!==s.config.style,e="midnight_glass"===s.config.style?"#090E1A":"blueprint_cad"===s.config.style?"#071326":t&&r.elevation<0?"#E8EFF8":r.skyTop,a="midnight_glass"===s.config.style?"#172033":"blueprint_cad"===s.config.style?"#102A4C":t&&r.elevation<0?"#D4DFEE":r.skyBottom;p.style.background=`linear-gradient(180deg, ${e} 0%, ${a} 100%)`}this._disposeScene=Ts(t,!0),this._mountedOnce=Boolean(this._disposeScene),this._lastStatesRef=this.hass.states,this._lastSceneCfgKey=this._sceneConfigKey()}render(){return Vt`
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
    `}}Ds.properties={hass:{attribute:!1},config:{attribute:!1},themeMode:{type:String}},Ds.styles=[ma,Ae`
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
    `],customElements.get("hdp-scene3d-card")||customElements.define("hdp-scene3d-card",Ds);class Os extends Ve{constructor(){super(...arguments),this.yaml="",this.htmlContent="",this.cardTitle="",this._lastRenderedHtml="",this._boundClick=t=>this._handleClick(t)}connectedCallback(){super.connectedCallback(),this.addEventListener("click",this._boundClick)}disconnectedCallback(){super.disconnectedCallback(),this.removeEventListener("click",this._boundClick)}setConfig(t){this.htmlContent=t.content||"",this.yaml=t.yaml||"",this.cardTitle=t.title||""}getCardSize(){return 4}_resolveHtml(){if(this.htmlContent)return _a(this.htmlContent);if(this.yaml){return _a(ya(this.yaml).html)}return""}updated(){const t=this.renderRoot.querySelector(".ai-canvas");if(!t)return;const e=this._resolveHtml();e!==this._lastRenderedHtml&&(t.innerHTML=e,this._lastRenderedHtml=e),this._syncLiveEntities(t)}_syncLiveEntities(t){if(!this.hass)return;const e=this.hass.states;t.querySelectorAll("[data-state-text]").forEach(t=>{const a=t.getAttribute("data-entity")||t.closest("[data-entity]")?.getAttribute("data-entity");if(!a)return;const i=e[a];if(!i)return void(t.textContent="--");const s=i.state,n=t.getAttribute("data-decimals"),r=t.getAttribute("data-unit");let o=s;null!==n&&""!==s.trim()&&Number.isFinite(Number(s))&&(o=Number(s).toFixed(Math.max(0,Math.min(4,Number(n))))),r&&(o=`${o} ${r}`),t.textContent=o}),t.querySelectorAll("[data-bar-entity]").forEach(t=>{const a=t.getAttribute("data-bar-entity");if(!a)return;const i=e[a],s=Number(t.getAttribute("data-bar-max"))||100,n=i?Number(i.state):NaN,r=Number.isFinite(n)&&s>0?Math.max(0,Math.min(100,n/s*100)):0;t.style.width=`${r.toFixed(1)}%`,t.hasAttribute("data-bar-auto-color")&&(t.style.background=r>=85?"#fb7185":r>=60?"#fbbf24":"#34d399")}),t.querySelectorAll("[data-bar-num-entity][data-bar-den-entity]").forEach(t=>{const a=t.getAttribute("data-bar-num-entity"),i=t.getAttribute("data-bar-den-entity");if(!a||!i)return;const s=Number(e[a]?.state),n=Number(e[i]?.state),r=Number.isFinite(s)&&Number.isFinite(n)&&n>0?Math.max(0,Math.min(100,s/n*100)):0;t.style.width=`${r.toFixed(1)}%`,t.hasAttribute("data-bar-auto-color")&&(t.style.background=r>=85?"#fb7185":r>=60?"#fbbf24":"#34d399")}),t.querySelectorAll("[data-ratio-pct][data-num-entity][data-den-entity]").forEach(t=>{const a=t.getAttribute("data-num-entity"),i=t.getAttribute("data-den-entity");if(!a||!i)return;const s=Number(e[a]?.state),n=Number(e[i]?.state);t.textContent=Number.isFinite(s)&&Number.isFinite(n)&&n>0?`${Math.max(0,Math.min(100,s/n*100)).toFixed(1)}%`:"--"}),t.querySelectorAll("[data-active-entity]").forEach(t=>{const a=t.getAttribute("data-active-entity");if(!a)return;const i=e[a],s=Boolean(i&&"off"!==i.state&&"unavailable"!==i.state&&"unknown"!==i.state&&"0"!==i.state);t.setAttribute("data-active",s?"true":"false")})}_handleClick(t){const e=t.composedPath();for(const a of e){if(!(a instanceof HTMLElement))continue;const e=a.getAttribute("data-action");if(!e)continue;const i=a.getAttribute("data-entity")||a.closest("[data-entity]")?.getAttribute("data-entity")||"";if(!i)return;if(t.stopPropagation(),"toggle"===e)return void(i.startsWith("lock.")?ba(this,i):va(this.hass,i));if("more-info"===e)return void ba(this,i)}}render(){const t=Boolean(this._resolveHtml());return Vt`
      <div class="card ai-shell">
        ${this.cardTitle?Vt`
              <div class="ai-head">
                <span>${this.cardTitle}</span>
                <span class="ai-badge">AI 卡片</span>
              </div>
            `:null}
        ${t?Vt`<div class="ai-canvas"></div>`:Vt`<div class="empty">暂未配置 HTML 卡片内容</div>`}
      </div>
    `}}function Ps(t=("undefined"!=typeof window?window.location.pathname:"")){const e=t.split("/").filter(Boolean)[0]||"";return e&&"lovelace"!==e?"config"===e||"developer-tools"===e||"profile"===e||"history"===e||"logbook"===e?null:e:null}function js(t="home.custom."){const e=Math.random().toString(36).slice(2,7);return`${t}${Date.now().toString(36)}-${e}`}function Rs(a,i,s){return"slot"===s.kind?/^(home|area\.[^.]+)\.custom\..+$/.test(s.id)&&t(a,i):"layout"===s.kind||"blueprints"===s.kind?t(a,i):("settings"===s.kind||"scene"===s.kind)&&e(a,i)}function Us(t,e){if("slot"===e.kind)return function(t,e,a){const i=JSON.parse(JSON.stringify(t||{type:"custom:hass-dashboard-pro"}));return i.hdp_config||(i.hdp_config={}),i.hdp_config.cards||(i.hdp_config.cards={slots:{}}),i.hdp_config.cards.slots||(i.hdp_config.cards.slots={}),null===a?delete i.hdp_config.cards.slots[e]:i.hdp_config.cards.slots[e]={...i.hdp_config.cards.slots[e]||{},...a},i}(t,e.id,e.value);if("settings"===e.kind)return function(t,e){const a=JSON.parse(JSON.stringify(t||{type:"custom:hass-dashboard-pro"}));a.hdp_config||(a.hdp_config={});const i=a.hdp_config;i.dashboard&&"object"==typeof i.dashboard||(i.dashboard={name:"我的家",icon:"mdi:home"});i.visual&&"object"==typeof i.visual||(i.visual={});i.home&&"object"==typeof i.home||(i.home={section_order:[],hidden_sections:[],hidden_info_cards:[]});i.header&&"object"==typeof i.header||(i.header={show_time:!0,show_weather:!0,show_notifications:!0});i.people&&"object"==typeof i.people||(i.people={hidden_persons:[]});i.areas&&"object"==typeof i.areas||(i.areas={hidden_areas:[],area_order:[],hide_unavailable:!1});i.devices&&"object"==typeof i.devices||(i.devices={hidden_domains:[],hidden_device_types:[],hidden_keywords:[],visible_keywords:[]});i.permissions&&"object"==typeof i.permissions||(i.permissions={restrict_non_admin:!1,restrict_settings:!1});i.cards&&"object"==typeof i.cards||(i.cards={slots:{}});i.cards.slots&&"object"==typeof i.cards.slots||(i.cards.slots={});"string"==typeof e.homeName&&e.homeName.trim()&&(i.dashboard.name=e.homeName.trim(),a.title=e.homeName.trim());if("string"==typeof e.backgroundImageUrl){const t=e.backgroundImageUrl.trim();t?i.dashboard.background_image_url=t:delete i.dashboard.background_image_url}if("string"==typeof e.avatarUrl){const t=e.avatarUrl.trim();t?i.dashboard.avatar_url=t:delete i.dashboard.avatar_url}const s=i.visual;if(e.primaryColor){const t=s.colors&&"object"==typeof s.colors?{...s.colors}:{};t.primary=e.primaryColor,s.colors=t}"number"==typeof e.borderRadius&&Number.isFinite(e.borderRadius)&&(s.border_radius=Math.max(10,Math.min(28,Math.round(e.borderRadius))));e.cardStyle&&(s.card_style=e.cardStyle);e.layoutDensity&&(s.layout_density=e.layoutDensity);"boolean"==typeof e.showWallpaper&&(s.show_wallpaper=e.showWallpaper);"number"==typeof e.wallpaperBlur&&Number.isFinite(e.wallpaperBlur)&&(s.wallpaper_blur=Math.max(0,Math.min(40,Math.round(e.wallpaperBlur))));"number"==typeof e.wallpaperScrim&&Number.isFinite(e.wallpaperScrim)&&(s.wallpaper_scrim=Math.max(.25,Math.min(.92,Number(e.wallpaperScrim.toFixed(2)))));e.themePreset&&(s.theme=e.themePreset);Array.isArray(e.sectionOrder)&&(i.home.section_order=en(e.sectionOrder));Array.isArray(e.hiddenSections)&&(i.home.hidden_sections=Array.from(new Set(e.hiddenSections)));Array.isArray(e.favoriteEntities)&&(i.home.favorite_entities=Array.from(new Set(e.favoriteEntities)));"boolean"==typeof e.showTime&&(i.header.show_time=e.showTime);"boolean"==typeof e.showWeather&&(i.header.show_weather=e.showWeather);e.weatherLayout&&(i.header.weather_layout=e.weatherLayout);"boolean"==typeof e.weatherAnimation&&(i.header.weather_animation=e.weatherAnimation);"boolean"==typeof e.weatherScene&&(i.header.weather_scene=e.weatherScene);"string"==typeof e.weatherEntity&&(i.header.weather_entity=e.weatherEntity);"string"==typeof e.alarmEntity&&(i.header.alarm_entity=e.alarmEntity);Array.isArray(e.hiddenPersons)&&(i.people.hidden_persons=Array.from(new Set(e.hiddenPersons)));Array.isArray(e.hiddenAreas)&&(i.areas.hidden_areas=Array.from(new Set(e.hiddenAreas)));Array.isArray(e.areaOrder)&&(i.areas.area_order=Array.from(new Set(e.areaOrder)));"boolean"==typeof e.hideUnavailable&&(i.areas.hide_unavailable=e.hideUnavailable);Array.isArray(e.hiddenDeviceTypes)&&(i.devices.hidden_device_types=Array.from(new Set(e.hiddenDeviceTypes)));Array.isArray(e.hiddenDomains)&&(i.devices.hidden_domains=Array.from(new Set(e.hiddenDomains)));Array.isArray(e.hiddenKeywords)&&(i.devices.hidden_keywords=Array.from(new Set(e.hiddenKeywords)));Array.isArray(e.visibleKeywords)&&(i.devices.visible_keywords=Array.from(new Set(e.visibleKeywords)));"boolean"==typeof e.hideIndicatorLights&&(i.devices.hide_indicator_lights=e.hideIndicatorLights);"boolean"==typeof e.restrictNonAdmin&&(i.permissions.restrict_non_admin=e.restrictNonAdmin);"boolean"==typeof e.restrictSettings&&(i.permissions.restrict_settings=e.restrictSettings);for(const[t,a]of Object.entries(e.entityEdits||{})){if(!/^[a-z0-9_]+\.[a-z0-9_]+$/.test(t))continue;const e="entity."+t,s={...i.cards.slots[e]};"boolean"==typeof a.enabled&&(s.enabled=a.enabled),null===a.order?delete s.order:Number.isFinite(a.order)&&(s.order=a.order),"string"==typeof a.yaml&&(a.yaml.trim()?s.yaml=a.yaml.trim():delete s.yaml),Object.keys(s).length?i.cards.slots[e]=s:delete i.cards.slots[e]}if(e.templateChanges&&Object.keys(e.templateChanges).length){const t={...i.devices.card_templates};for(const[a,i]of Object.entries(e.templateChanges))/^[a-z0-9][a-z0-9_]*(?:\.[a-z0-9_]+)?$/.test(a)&&(i.trim()?t[a]=i.trim():delete t[a]);i.devices.card_templates=t}if(e.cardBackgrounds&&"object"==typeof e.cardBackgrounds)for(const[t,a]of Object.entries(e.cardBackgrounds)){const e=String(a||"").trim(),s=i.cards.slots[t]&&"object"==typeof i.cards.slots[t]?{...i.cards.slots[t]}:{};e?(s.background_image_url=e,i.cards.slots[t]=s):s.background_image_url&&(delete s.background_image_url,i.cards.slots[t]=s)}return a}(t,e.patch);const a=JSON.parse(JSON.stringify(t)),i=a.hdp_config??={};if("layout"===e.kind){const{edit:t}=e;if(!t.view||["__proto__","prototype","constructor"].includes(t.view))throw Error("无效的视图");const a=i.cards??={slots:{}};a.slots??={};const s=a.layout??={},n="home"===t.view?s:{...s.views?.[t.view]};if(n.mode=t.mode,"freeform"===t.mode){n["desktop"===t.breakpoint?"canvas_width":"tablet_canvas_width"]=t.width;for(const[e,i]of Object.entries(t.positions)){if(!e.startsWith("home"===t.view?"home.":`area.${t.view}.`))continue;const s=a.slots[e]||{};a.slots[e]={...s,freeform:{...s.freeform,[t.breakpoint]:i}}}}"home"!==t.view&&(s.views={...s.views,[t.view]:n})}else"scene"===e.kind?(i.home??={section_order:[],hidden_sections:[],hidden_info_cards:[]},i.home.scene_3d=JSON.parse(JSON.stringify(e.scene))):(i.blueprints??={pages:[],replacements:{}},i.blueprints.pages=JSON.parse(JSON.stringify(e.pages)));return a}function Hs(t){if("undefined"==typeof window)return"";const e=Ps()||("lovelace"===window.location.pathname.split("/")[1]?"lovelace":""),a=t?.user?.id||t?.user?.name;return e&&a?"hdp.v6.pending."+JSON.stringify([e,a]):""}Os.properties={hass:{attribute:!1},yaml:{type:String},htmlContent:{type:String},cardTitle:{type:String}},Os.styles=[ma,Ae`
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
    `],customElements.get("hdp-ai-card")||customElements.define("hdp-ai-card",Os);const Vs=new Map,Ws=new Map;function qs(t){if(!t)return[];if(Vs.has(t))return Vs.get(t);try{const e=JSON.parse(localStorage.getItem(t)||"[]");return Array.isArray(e)?e.filter(t=>t?.id&&t.change?.kind):[]}catch{return[]}}function Xs(t,e){try{e.length?localStorage.setItem(t,JSON.stringify(e)):localStorage.removeItem(t),Vs.delete(t)}catch{Vs.set(t,e)}}function Ys(t){const e=Hs(t);return qs(e).length?Vs.has(e)?"配置未同步，浏览器存储不可用，请勿关闭页面":"配置已暂存，等待同步至 Home Assistant":""}function Ks(t,e){const a=Hs(t);let i=e;try{const t=a&&JSON.parse(localStorage.getItem(a+".recent")||"null");t&&Date.now()>=t.at&&Date.now()-t.at<3e5&&t.config&&(i={...e,hdp_config:{...t.config,permissions:e.hdp_config?.permissions}})}catch{}for(const{change:s}of qs(a))if(Rs(t,e,s))try{i=Us(i,s)}catch{}return i}function Js(t,e){const a=Hs(t),i=Ps();if(!a||!t?.callWS)return Promise.resolve(!1);const s=i?{url_path:i}:{},n=(Ws.get(a)||Promise.resolve()).then(async()=>{const i=qs(a);if(!i.length)return!0;if(Hs(t)!==a||!i.every(a=>Rs(t,e,a.change)))return!1;try{const e=await t.callWS({type:"lovelace/config",...s,force:!0}),n=e?.strategy;if(!n||!/^custom:hass-dashboard-pro(-v6)?$/.test(n.type)||!i.every(e=>Rs(t,n,e.change))||Hs(t)!==a)return!1;const r=i.reduce((t,e)=>Us(t,e.change),n);await t.callWS({type:"lovelace/config/save",...s,config:{...e,strategy:r}});try{localStorage.setItem(a+".recent",JSON.stringify({at:Date.now(),config:r.hdp_config}))}catch{}const o=new Set(i.map(t=>t.id));return Xs(a,qs(a).filter(t=>!o.has(t.id))),!0}catch{return!1}});return Ws.set(a,n),n.finally(()=>{Ws.get(a)===n&&Ws.delete(a)})}async function Gs(t,e,a){if(!Rs(t,e,a))throw new Error("当前用户无权修改仪表盘");const i=Hs(t),s=Us(Ks(t,e),a);if(!i)return Ps()||"undefined"==typeof window||"/"!==window.location.pathname||function(t){try{if("undefined"==typeof localStorage)return;t.hdp_config&&(localStorage.setItem("hdp_config",JSON.stringify(t.hdp_config)),localStorage.setItem("hdp_config_local_override_at",String(Date.now())))}catch{}}(s),{nextConfig:s,persistedToLovelace:!1};Xs(i,[...qs(i),{id:js("edit-"),change:a}]);const n=await Js(t,e);return{nextConfig:n?Ks(t,s):s,persistedToLovelace:n}}async function Zs(e,a,i){if(!t(e,a))throw new Error("当前用户无权修改仪表盘");return Gs(e,a,{kind:"blueprints",pages:i})}const Qs=[{id:"welcome",label:"欢迎看板",description:"实时问候、时钟与一键关灯"},{id:"people",label:"人员动态",description:"显示家庭成员在家/离开状态胶囊"},{id:"status_badges",label:"状态胶囊",description:"灯光、开关、窗帘、空调等快捷抽屉入口"},{id:"scene_3d",label:"3D 光影家居",description:"WebGL2 实时太阳光影与户型交互"},{id:"environment",label:"家居环境",description:"室内温湿度均值、安防与自动化概览"},{id:"power_usage",label:"全屋功率",description:"按区域统计实时功率排行"},{id:"summary",label:"系统概览",description:"实体、设备、区域、运行中与待更新规模"},{id:"favorites",label:"常用设备",description:"首页置顶收藏的快捷直控设备"},{id:"custom_ai",label:"自定义与 AI 卡片",description:"AI HTML 卡片与第三方 Lovelace 卡片"}],tn=[{key:"home.welcome",label:"欢迎看板"},{key:"home.environment",label:"家居环境"},{key:"home.power_usage",label:"全屋功率"},{key:"home.summary",label:"系统概览"},{key:"home.scene_3d",label:"3D 光影家居"}];function en(t){const e=new Set(Qs.map(t=>t.id)),a=[];for(const i of t||[])e.has(i)&&!a.includes(i)&&a.push(i);a.includes("welcome")||a.unshift("welcome");for(const t of Qs)a.includes(t.id)||a.push(t.id);return a}class an extends Ve{constructor(){super(...arguments),this.yaml="",this.cardTitle="",this._error="",this._lastKey="",this._mountedEl=null}_resolveConfig(){if(this.cardConfig&&"object"==typeof this.cardConfig)return{config:this.cardConfig,error:""};const t=(this.yaml||"").trim();if(!t)return{config:null,error:"卡片配置为空"};try{const e=t.startsWith("{")?JSON.parse(t):d(t);return e&&"object"==typeof e&&"type"in e&&e.type?{config:e,error:""}:{config:null,error:"YAML 缺少有效的 type 字段"}}catch(t){return{config:null,error:`配置解析失败: ${t instanceof Error?t.message:String(t)}`}}}async updated(){if(!this.hass)return;const t=`${this.yaml}::${this.cardConfig?JSON.stringify(this.cardConfig):""}`;if(t!==this._lastKey){this._lastKey=t;const e=this.renderRoot.querySelector(".mount");if(!e)return;e.innerHTML="",this._mountedEl=null;const a=this._resolveConfig();if(!a.config)return void(this._error=a.error);this._error="";const i=await async function(t,e){const a=window;if("function"!=typeof a.loadCardHelpers)return null;try{const i=await a.loadCardHelpers();if(!i?.createCardElement)return null;const s=i.createCardElement(t);return s&&(s.hass=e),s}catch{return null}}(a.config,this.hass);if(!i)return void(this._error=`当前环境无法加载卡片「${String(a.config.type)}」（请确认已在 HA 资源中安装）`);if(this._lastKey!==t)return;return this._mountedEl=i,void e.appendChild(i)}this._mountedEl&&(this._mountedEl.hass=this.hass)}render(){return Vt`
      <div class="card slot">
        ${this.cardTitle?Vt`
              <div class="slot-head">
                <span>${this.cardTitle}</span>
                <span class="badge">原生卡片</span>
              </div>
            `:null}
        ${this._error?Vt`<div class="error">${this._error}</div>`:null}
        <div class="mount"></div>
      </div>
    `}}an.properties={hass:{attribute:!1},yaml:{type:String},cardConfig:{attribute:!1},cardTitle:{type:String},_error:{state:!0}},an.styles=[ma,Ae`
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
    `],customElements.get("hdp-ha-card-slot")||customElements.define("hdp-ha-card-slot",an);class sn extends Ve{constructor(){super(...arguments),this.open=!1,this.initialCard=null,this._tab="prompt",this._deviceQuery="",this._selectedDeviceId="",this._selectedEntities=[],this._styleGoal="metrics_bars",this._extraNotes="",this._title="",this._titleTouched=!1,this._spanMode="auto",this._code="",this._previewWidth="full",this._statusMsg="",this._saving=!1,this._lastInitialRef=null,this._statusTimer=null}willUpdate(){this.open&&this.initialCard!==this._lastInitialRef&&(this._lastInitialRef=this.initialCard,this._tab=this.initialCard?.tab||(this.initialCard?.slotId?"edit":"prompt"),this._title=this.initialCard?.title||"",this._titleTouched=Boolean(this.initialCard?.title),this._code=this.initialCard?.code||"",this._spanMode=this.initialCard?.spanMode||"auto",this._statusMsg=""),this.open||(this._lastInitialRef=null)}disconnectedCallback(){super.disconnectedCallback(),null!==this._statusTimer&&(window.clearTimeout(this._statusTimer),this._statusTimer=null)}_flash(t){this._statusMsg=t,null!==this._statusTimer&&window.clearTimeout(this._statusTimer),this._statusTimer=window.setTimeout(()=>{this._statusMsg=""},2800)}_selectDevice(t,e){this._selectedDeviceId=t;const a=zi(this.hass,t);this._selectedEntities=a.filter(t=>t.recommended).slice(0,24).map(t=>t.entity_id),this._titleTouched||(this._title=e)}_toggleEntity(t){this._selectedEntities.includes(t)?this._selectedEntities=this._selectedEntities.filter(e=>e!==t):this._selectedEntities=[...this._selectedEntities,t]}_buildCurrentPrompt(t,e=""){const a=t.filter(t=>this._selectedEntities.includes(t.entity_id));return function(t){const{title:e,styleGoal:a,entities:i,extraNotes:s}=t,n=Fi[a]||Fi.minimal,r=i.length?i.map(t=>{const e=t.unit?` (单位: ${t.unit})`:"",a=t.deviceClass?` [${t.deviceClass}]`:"";return`- \`${t.entity_id}\` — ${t.name}${a} · 当前值: \`${t.state}\`${e}`}).join("\n"):"- (请替换为你的真实 Home Assistant entity_id)";return["请为 Home Assistant 的 **Hass Dashboard Pro (v6 <hdp-ai-card>)** 生成一张美观、自适应的 HTML 设备卡片。","","## 卡片信息",`- 标题：${e||"我的设备卡片"}`,`- 视觉风格：${n}（Apple HIG · Dieter Rams 克制极简，圆角统一，高对比留白，适配深色与浅色主题）`,s?.trim()?`- 补充需求：${s.trim()}`:"","","## 可绑定实体清单（请只使用下列真实 entity_id）",r,"","## 必须遵守的渲染与动态绑定规范","1. **只输出纯 `<style>...</style>` + HTML/SVG 代码**（不要输出 `<script>` 标签，也不要写 `onclick=` / `onchange=` 内联事件）。","2. **自适应宽度**：最外层容器请使用 `width: 100%; box-sizing: border-box;`，如包含 SVG 请使用 `viewBox` 并保证 `max-width: 100%; height: auto;`，配合 `@container (max-width: 600px)` 做窄屏适配。","3. **颜色优先使用 CSS 变量**：`var(--primary-text-color)`、`var(--secondary-text-color)`、`var(--disabled-text-color)`、`var(--primary-color)`、`var(--success-color)`、`var(--error-color)`、`var(--divider-color)`。","4. **动态数据绑定属性（渲染器会自动实时更新，无需任何 JS）**：",'   - 实时文本：`<span data-entity="sensor.xxx" data-state-text data-decimals="1" data-unit="%"></span>`','   - 进度条宽度（单值）：`<div class="bar-fill" data-bar-entity="sensor.cpu" data-bar-max="100" data-bar-auto-color style="width:0%;transition:width .6s ease;"></div>`','   - 进度条宽度（已用/总量比例）：`<div class="bar-fill" data-bar-num-entity="sensor.used" data-bar-den-entity="sensor.total" style="width:0%;transition:width .6s ease;"></div>`','   - 容量百分比文本：`<span data-ratio-pct data-num-entity="sensor.used" data-den-entity="sensor.total"></span>`','   - 状态指示灯/高亮态：`<div data-active-entity="switch.xxx"></div>`（开启时自动设置 `data-active="true"`）','   - 点击交互：`<button data-entity="button.xxx" data-action="toggle">...</button>` 或 `data-action="more-info"`',"5. 请直接给出完整、可直接粘贴进 **AI 卡片工作台** 的 `<style> + HTML` 代码块，不要省略任何部分。"].filter(t=>""!==t).join("\n")}({title:this._title.trim()||e||"我的设备卡片",styleGoal:this._styleGoal,entities:a,extraNotes:this._extraNotes})}async _copyText(t,e){try{await navigator.clipboard.writeText(t),this._flash(`已复制${e}`)}catch{this._flash(`请手动选中复制${e}`)}}_insertSnippet(t){this._code=this._code?`${this._code}\n${t}`:t}_close(){this.dispatchEvent(new CustomEvent("hdp-studio-close",{bubbles:!0,composed:!0}))}async _save(){const e=this._code.trim(),a=ya(e),i=Boolean(a.cardType&&!a.isHtmlProCard),s=i?"":Ii(e);if(i||s){this._saving=!0;try{const a=i?e:Ti(s,this._title),n=await async function(e,a,i){if(!t(e,a))throw new Error("当前用户无权修改仪表盘");const s=Boolean(i.slotId&&(i.slotId.startsWith("home.custom.")||/^area\.[^.]+\.custom\./.test(i.slotId)))?i.slotId:js("home.custom."),n="full"===i.spanMode?4:"half"===i.spanMode?2:void 0,r={order:a.hdp_config?.cards?.slots?.[s]?.order??5,kind:"custom",title:i.title.trim(),yaml:i.yaml,v6_span:i.spanMode};return void 0!==n&&(r.grid_columns=n),{slotId:s,...await Gs(e,a,{kind:"slot",id:s,value:r})}}(this.hass,this.config||{type:"custom:hass-dashboard-pro"},{slotId:this.initialCard?.slotId,title:this._title,yaml:a,spanMode:this._spanMode});this.dispatchEvent(new CustomEvent("hdp-config-changed",{detail:{nextConfig:n.nextConfig,persistedToLovelace:n.persistedToLovelace},bubbles:!0,composed:!0})),this._flash(n.persistedToLovelace?"已保存至 Home Assistant":"已保存至本地预览"),this._close()}finally{this._saving=!1}}else this._flash("请先粘贴 HTML 或 Lovelace 卡片 YAML 内容")}async _delete(){const e=this.initialCard?.slotId;if(e){this._saving=!0;try{const a=await async function(e,a,i){if(!t(e,a))throw new Error("当前用户无权修改仪表盘");return Gs(e,a,{kind:"slot",id:i,value:null})}(this.hass,this.config||{type:"custom:hass-dashboard-pro"},e);this.dispatchEvent(new CustomEvent("hdp-config-changed",{detail:{nextConfig:a.nextConfig,persistedToLovelace:a.persistedToLovelace},bubbles:!0,composed:!0})),this._close()}finally{this._saving=!1}}}_renderPromptTab(){const t=function(t){if(!t?.devices||!t?.entities)return[];const e=new Map;for(const[a,i]of Object.entries(t.entities))!i?.device_id||i.disabled_by||i.hidden_by||t.states[a]&&e.set(i.device_id,(e.get(i.device_id)||0)+1);const a=[];for(const[i,s]of Object.entries(t.devices)){const n=e.get(i)||0;if(0===n)continue;const r=s.area_id&&t.areas?.[s.area_id]?.name||"";a.push({id:i,name:s.name_by_user||s.name||i,areaName:r,manufacturer:s.manufacturer||"",model:s.model||"",entityCount:n})}return a.sort((t,e)=>e.entityCount-t.entityCount||t.name.localeCompare(e.name)),a}(this.hass),e=this._deviceQuery.trim().toLowerCase(),a=t.filter(t=>!e||t.name.toLowerCase().includes(e)||t.areaName.toLowerCase().includes(e)||t.model.toLowerCase().includes(e));if(!this._selectedDeviceId&&a.length>0){const t=a[0];this._selectedDeviceId=t.id,this._selectedEntities=zi(this.hass,t.id).filter(t=>t.recommended).slice(0,24).map(t=>t.entity_id),this._titleTouched||(this._title=t.name)}const i=t.find(t=>t.id===this._selectedDeviceId),s=zi(this.hass,this._selectedDeviceId),n=this._buildCurrentPrompt(s,i?.name||"");return Vt`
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
            ${a.slice(0,80).map(t=>Vt`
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
            <span>② 勾选实体 (${this._selectedEntities.length}/${s.length})</span>
            <button
              type="button"
              class="chip"
              style="padding:2px 8px;font-size:10.5px;"
              @click=${()=>{this._selectedEntities=this._selectedEntities.length===s.length?s.filter(t=>t.recommended).slice(0,24).map(t=>t.entity_id):s.map(t=>t.entity_id)}}
            >${this._selectedEntities.length===s.length?"仅推荐":"全选"}</button>
          </div>
          <div class="scroll">
            ${s.map(t=>Vt`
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
            ${Object.keys(Fi).map(t=>Vt`
              <button
                type="button"
                class="chip"
                data-active="${this._styleGoal===t?"true":"false"}"
                @click=${()=>{this._styleGoal=t}}
              >${Fi[t]}</button>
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
    `}_renderEditTab(){const t=this._code.trim(),e=ya(t),a=Boolean(e.cardType&&!e.isHtmlProCard),i=a?"":Ii(t);return Vt`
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
            <button type="button" class="chip" @click=${()=>this._insertSnippet(Bi.stateText)}>+ 状态文本</button>
            <button type="button" class="chip" @click=${()=>this._insertSnippet(Bi.barSingle)}>+ 单值进度条</button>
            <button type="button" class="chip" @click=${()=>this._insertSnippet(Bi.barRatio)}>+ 容量比进度条</button>
            <button type="button" class="chip" @click=${()=>this._insertSnippet(Bi.actionBtn)}>+ 开关按钮</button>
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
              ${a?Vt`
                    <hdp-ha-card-slot
                      .hass=${this.hass}
                      .yaml=${t}
                      .cardTitle=${this._title}
                    ></hdp-ha-card-slot>
                  `:Vt`
                    <hdp-ai-card
                      .hass=${this.hass}
                      .htmlContent=${i}
                      .cardTitle=${this._title}
                    ></hdp-ai-card>
                  `}
            </div>
          </div>
        </div>
      </div>
    `}render(){if(!this.open||!t(this.hass,this.config))return null;const e=Boolean(this.initialCard?.slotId);return Vt`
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
              ${e?Vt`<button type="button" class="btn btn-danger" ?disabled=${this._saving} @click=${this._delete}>删除卡片</button>`:null}
              ${"edit"===this._tab&&this._code.trim()?Vt`<button type="button" class="btn" @click=${()=>this._copyText(Ti(this._code,this._title)," YAML")}>复制 YAML</button>`:null}
              ${this._statusMsg?Vt`<span class="status">${this._statusMsg}</span>`:null}
            </div>
            <div class="foot-right">
              <button type="button" class="btn" @click=${this._close}>取消</button>
              ${"prompt"===this._tab?Vt`<button type="button" class="btn btn-primary" @click=${()=>{this._tab="edit"}}>去粘贴预览 →</button>`:Vt`<button type="button" class="btn btn-primary" ?disabled=${this._saving} @click=${this._save}>保存并应用</button>`}
            </div>
          </footer>
        </section>
      </div>
    `}}sn.properties={hass:{attribute:!1},config:{attribute:!1},open:{type:Boolean},initialCard:{attribute:!1},_tab:{state:!0},_deviceQuery:{state:!0},_selectedDeviceId:{state:!0},_selectedEntities:{state:!0},_styleGoal:{state:!0},_extraNotes:{state:!0},_title:{state:!0},_spanMode:{state:!0},_code:{state:!0},_previewWidth:{state:!0},_statusMsg:{state:!0},_saving:{state:!0}},sn.styles=[ma,Ae`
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
    `],customElements.get("hdp-ai-studio")||customElements.define("hdp-ai-studio",sn);const nn=[{id:"env_monitor",name:"环境监测看板",desc:"选择温湿度与空气质量传感器，自动生成带实时进度条的监测卡片。",yaml:'meta:\n  name: "环境监测看板"\n  description: "实时显示温度、湿度与室内空气质量"\n  version: "1.0.0"\n  type: page\n  inputs:\n    title:\n      name: "看板标题"\n      type: text-field\n      default: "室内环境监测"\n    temp_entity:\n      name: "温度传感器"\n      type: entity-picker\n      domain: sensor\n      default: ""\n    hum_entity:\n      name: "湿度传感器"\n      type: entity-picker\n      domain: sensor\n      default: ""\ncard:\n  type: custom:html-pro-card\n  content: |\n    <style>\n      .bp-env { width: 100%; box-sizing: border-box; display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 14px; }\n      .bp-env-tile { padding: 18px; border-radius: 16px; border: 1px solid var(--divider-color, rgba(127,127,127,.18)); background: rgba(127,127,127,.06); display: grid; gap: 8px; }\n      .bp-env-lbl { font-size: 12px; color: var(--secondary-text-color); font-weight: 600; }\n      .bp-env-val { font-size: 28px; font-weight: 700; color: var(--primary-text-color); font-variant-numeric: tabular-nums; }\n      .bp-bar { height: 6px; border-radius: 999px; background: rgba(127,127,127,.18); overflow: hidden; }\n      .bp-bar-fill { height: 100%; border-radius: 999px; transition: width .5s ease; }\n    </style>\n    <div style="margin-bottom:10px;font-weight:700;font-size:15px;color:var(--primary-text-color);">$title$</div>\n    <div class="bp-env">\n      <div class="bp-env-tile">\n        <span class="bp-env-lbl">温度</span>\n        <span class="bp-env-val" data-entity="$temp_entity$" data-state-text data-decimals="1" data-unit="°C">--</span>\n        <div class="bp-bar"><div class="bp-bar-fill" data-bar-entity="$temp_entity$" data-bar-max="40" data-bar-auto-color style="width:0%"></div></div>\n      </div>\n      <div class="bp-env-tile">\n        <span class="bp-env-lbl">湿度</span>\n        <span class="bp-env-val" data-entity="$hum_entity$" data-state-text data-decimals="0" data-unit="%">--</span>\n        <div class="bp-bar"><div class="bp-bar-fill" data-bar-entity="$hum_entity$" data-bar-max="100" data-bar-auto-color style="width:0%"></div></div>\n      </div>\n    </div>'},{id:"quick_switch_board",name:"快捷控制面板",desc:"绑定两路常用灯光或开关，生成大尺寸一键触控面板。",yaml:'meta:\n  name: "快捷控制面板"\n  description: "常用灯光与开关快捷控制"\n  version: "1.0.0"\n  type: page\n  inputs:\n    title:\n      name: "面板标题"\n      type: text-field\n      default: "睡前快捷控制"\n    entity_1:\n      name: "设备 1"\n      type: entity-picker\n      default: ""\n    entity_2:\n      name: "设备 2"\n      type: entity-picker\n      default: ""\ncard:\n  type: custom:html-pro-card\n  content: |\n    <style>\n      .bp-ctrl { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; width: 100%; box-sizing: border-box; }\n      .bp-btn { appearance: none; padding: 18px 16px; border-radius: 16px; border: 1px solid var(--divider-color, rgba(127,127,127,.2)); background: rgba(127,127,127,.08); color: var(--primary-text-color); font: inherit; font-weight: 600; cursor: pointer; display: grid; gap: 6px; text-align: left; }\n      .bp-btn[data-active="true"] { border-color: var(--primary-color); background: color-mix(in srgb, var(--primary-color) 18%, transparent); }\n      .bp-sub { font-size: 12px; color: var(--secondary-text-color); }\n    </style>\n    <div style="margin-bottom:10px;font-weight:700;font-size:15px;color:var(--primary-text-color);">$title$</div>\n    <div class="bp-ctrl">\n      <button type="button" class="bp-btn" data-entity="$entity_1$" data-active-entity="$entity_1$" data-action="toggle">\n        <span>$entity_1$</span>\n        <span class="bp-sub" data-entity="$entity_1$" data-state-text>--</span>\n      </button>\n      <button type="button" class="bp-btn" data-entity="$entity_2$" data-active-entity="$entity_2$" data-action="toggle">\n        <span>$entity_2$</span>\n        <span class="bp-sub" data-entity="$entity_2$" data-state-text>--</span>\n      </button>\n    </div>'}];class rn extends Ve{constructor(){super(...arguments),this.activePageId="",this._editorOpen=!1,this._editingId="",this._yamlDraft="",this._inputValues={},this._nameDraft="",this._status="",this._saving=!1}_getPages(){const t=this.config?.hdp_config?.blueprints?.pages;return Array.isArray(t)?t:[]}_openTemplate(t){const e=l(t.yaml),a={};for(const[t,i]of Object.entries(e.meta.inputs||{}))a[t]=i.default??"";this._editingId="",this._nameDraft=t.name,this._yamlDraft=t.yaml,this._inputValues=a,this._editorOpen=!0,this._status=`已载入模板「${t.name}」，请选择绑定的实体后保存。`}_openNewBlank(){this._editingId="",this._nameDraft="",this._yamlDraft=nn[0].yaml,this._inputValues={title:"我的蓝图页面"},this._editorOpen=!0,this._status=""}_editPage(t){this._editingId=t.id,this._nameDraft=t.name,this._yamlDraft=t.blueprint_yaml,this._inputValues={...t.inputs||{}},this._editorOpen=!0,this._status=""}async _saveBlueprint(){const t=this._yamlDraft.trim();if(!t)return void(this._status="请先输入蓝图 YAML 内容。");let e;try{e=l(t)}catch(t){return void(this._status=`YAML 解析失败：${t instanceof Error?t.message:"格式错误"}`)}const a={};for(const[t,i]of Object.entries(e.meta.inputs||{}))a[t]=void 0!==this._inputValues[t]?this._inputValues[t]:i.default??"";const i=p(e.card,a),s=this._editingId||`bp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,6)}`,n={id:s,name:(this._nameDraft||e.meta.name||"未命名蓝图").trim(),icon:"mdi:puzzle",blueprint_yaml:t,inputs:a,card:i},r=this._getPages().filter(t=>t.id!==s);r.push(n),this._saving=!0;try{const t=await Zs(this.hass,this.config||{type:"custom:hass-dashboard-pro"},r);this._editorOpen=!1,this._status=t.persistedToLovelace?"蓝图已保存至 Home Assistant":"蓝图已保存到本地预览",this.dispatchEvent(new CustomEvent("hdp-config-changed",{detail:{nextConfig:t.nextConfig},bubbles:!0,composed:!0})),this.dispatchEvent(new CustomEvent("hdp-open-blueprint",{detail:{pageId:s},bubbles:!0,composed:!0}))}finally{this._saving=!1}}async _deletePage(t){const e=this._getPages().filter(e=>e.id!==t),a=await Zs(this.hass,this.config||{type:"custom:hass-dashboard-pro"},e);this.dispatchEvent(new CustomEvent("hdp-config-changed",{detail:{nextConfig:a.nextConfig},bubbles:!0,composed:!0})),this.activePageId===t&&this.dispatchEvent(new CustomEvent("hdp-open-blueprint",{detail:{pageId:""},bubbles:!0,composed:!0}))}_renderEntitySelect(t,e,a){const i=Object.keys(this.hass?.states||{}).filter(t=>!e||t.startsWith(`${e}.`)).sort((t,e)=>t.localeCompare(e)).slice(0,400);return Vt`
      <select
        class="select"
        .value=${a}
        @change=${e=>{this._inputValues={...this._inputValues,[t]:e.target.value}}}
      >
        <option value="">请选择实体…</option>
        ${i.map(t=>Vt`<option value="${t}" ?selected=${a===t}>${this.hass?.states?.[t]?.attributes?.friendly_name||t}</option>`)}
      </select>
    `}_renderEditor(){let t={};try{t=l(this._yamlDraft).meta.inputs||{}}catch{}const e=Object.entries(t);return Vt`
      <section class="editor-card">
        <div class="head-card" style="padding:0;background:transparent;border:none;box-shadow:none;">
          <div>
            <h3 class="bp-name" style="margin:0;">${this._editingId?"编辑蓝图页面":"新建 / 导入蓝图页面"}</h3>
            <div class="sub">完全兼容 v5 蓝图 YAML 格式（meta / inputs / card）</div>
          </div>
          <button type="button" class="btn" @click=${()=>{this._editorOpen=!1}}>取消</button>
        </div>

        <label class="field">
          <span>页面名称</span>
          <input class="input" type="text" placeholder="例如：卧室环境看板" .value=${this._nameDraft} @input=${t=>{this._nameDraft=t.target.value}} />
        </label>

        ${e.length>0?Vt`
              <div class="inputs-grid">
                ${e.map(([t,e])=>{const a=this._inputValues[t]??e.default??"";return Vt`
                    <label class="field">
                      <span>${e.name||t}</span>
                      ${"entity-picker"===e.type?this._renderEntitySelect(t,e.domain,String(a)):"area-picker"===e.type?Vt`
                              <select class="select" .value=${String(a)} @change=${e=>{this._inputValues={...this._inputValues,[t]:e.target.value}}}>
                                <option value="">请选择区域…</option>
                                ${Object.values(this.hass?.areas||{}).map(t=>Vt`<option value="${t.area_id}" ?selected=${String(a)===t.area_id}>${t.name}</option>`)}
                              </select>
                            `:Vt`
                              <input
                                class="input"
                                type="${"number"===e.type?"number":"text"}"
                                .value=${String(a)}
                                @input=${e=>{this._inputValues={...this._inputValues,[t]:e.target.value}}}
                              />
                            `}
                    </label>
                  `})}
              </div>
            `:null}

        <label class="field">
          <span>蓝图 YAML 源码</span>
          <textarea class="textarea" .value=${this._yamlDraft} @input=${t=>{this._yamlDraft=t.target.value}}></textarea>
        </label>

        <div class="actions" style="justify-content:space-between;align-items:center;">
          <span class="status">${this._status}</span>
          <button type="button" class="btn btn-primary" ?disabled=${this._saving} @click=${this._saveBlueprint}>
            ${this._saving?"保存中…":"保存并打开页面"}
          </button>
        </div>
      </section>
    `}get _canEdit(){return t(this.hass,this.config)}_renderActivePage(t){const e=t.card||{},a="custom:html-pro-card"===e.type&&"string"==typeof e.content;return Vt`
      <div class="wrap">
        <div class="head-card">
          <div>
            <h2 class="title">${t.name}</h2>
            <div class="sub">蓝图页面 · 实时联动 Home Assistant</div>
          </div>
          <div class="actions">
            <button type="button" class="btn" @click=${()=>this.dispatchEvent(new CustomEvent("hdp-open-blueprint",{detail:{pageId:""},bubbles:!0,composed:!0}))}>返回蓝图库</button>
            ${this._canEdit?Vt`<button type="button" class="btn" @click=${()=>this._editPage(t)}>编辑参数</button>`:null}
            ${this._canEdit?Vt`<button type="button" class="btn btn-danger" @click=${()=>this._deletePage(t.id)}>删除</button>`:null}
          </div>
        </div>
        ${this._canEdit&&this._editorOpen?this._renderEditor():null}
        ${a?Vt`<hdp-ai-card .hass=${this.hass} .htmlContent=${String(e.content)} .cardTitle=${t.name}></hdp-ai-card>`:Vt`<hdp-ha-card-slot .hass=${this.hass} .yaml=${function(t){const e=[];for(const[a,i]of Object.entries(t||{}))if(null!=i)if("string"==typeof i&&i.includes("\n")){e.push(`${a}: |`);for(const t of i.split("\n"))e.push(`  ${t}`)}else"object"==typeof i?e.push(`${a}: ${JSON.stringify(i)}`):e.push(`${a}: ${String(i)}`);return e.join("\n")}(e)} .cardTitle=${t.name}></hdp-ha-card-slot>`}
      </div>
    `}render(){const t=this._getPages();if(this.activePageId){const e=t.find(t=>t.id===this.activePageId);if(e)return this._renderActivePage(e)}return Vt`
      <div class="wrap">
        <div class="head-card">
          <div>
            <h2 class="title">蓝图页面</h2>
            <div class="sub">一键安装内置模板或粘贴 v5 蓝图 YAML，生成独立可复用的仪表盘页面</div>
          </div>
          <div class="actions">
            ${this._canEdit?Vt`<button type="button" class="btn btn-primary" @click=${this._openNewBlank}>+ 导入蓝图 YAML</button>`:null}
          </div>
        </div>

        ${this._canEdit&&this._editorOpen?this._renderEditor():null}

        <div class="bp-name" style="margin-top:4px;">已安装 (${t.length})</div>
        ${t.length?Vt`
              <div class="grid">
                ${t.map(t=>Vt`
                  <article class="bp-card">
                    <div class="bp-name">${t.name}</div>
                    <div class="bp-desc">ID: ${t.id} · ${Object.keys(t.inputs||{}).length} 个变量参数</div>
                    <div class="actions">
                      <button type="button" class="btn btn-primary" @click=${()=>this.dispatchEvent(new CustomEvent("hdp-open-blueprint",{detail:{pageId:t.id},bubbles:!0,composed:!0}))}>打开页面</button>
                      ${this._canEdit?Vt`<button type="button" class="btn" @click=${()=>this._editPage(t)}>编辑</button>`:null}
                      ${this._canEdit?Vt`<button type="button" class="btn btn-danger" @click=${()=>this._deletePage(t.id)}>删除</button>`:null}
                    </div>
                  </article>
                `)}
              </div>
            `:Vt`<div class="empty">暂未安装蓝图页面，可从下方内置模板一键体验</div>`}

        <div class="bp-name" style="margin-top:6px;">内置蓝图模板</div>
        <div class="grid">
          ${nn.map(t=>Vt`
            <article class="bp-card">
              <div class="bp-name">${t.name}</div>
              <div class="bp-desc">${t.desc}</div>
              <div class="actions">
                ${this._canEdit?Vt`<button type="button" class="btn" @click=${()=>this._openTemplate(t)}>使用此模板</button>`:null}
              </div>
            </article>
          `)}
        </div>
      </div>
    `}}rn.properties={hass:{attribute:!1},config:{attribute:!1},activePageId:{type:String},_editorOpen:{state:!0},_editingId:{state:!0},_yamlDraft:{state:!0},_inputValues:{state:!0},_nameDraft:{state:!0},_status:{state:!0},_saving:{state:!0}},rn.styles=[ma,Ae`
      :host { display: block; width: 100%; min-width: 0; }
      .wrap { display: grid; gap: 16px; }
      .head-card {
        padding: 18px 20px;
        border-radius: var(--hdp-radius, 20px);
        background: var(--hdp-surface-card);
        border: 1px solid var(--hdp-border);
        box-shadow: var(--hdp-shadow-card);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
      }
      .title { margin: 0; font-size: 20px; font-weight: 700; color: var(--hdp-text); }
      .sub { font-size: 12.5px; color: var(--hdp-text-secondary); margin-top: 2px; }
      .actions { display: flex; gap: 8px; flex-wrap: wrap; }
      .btn {
        appearance: none;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
        color: var(--hdp-text);
        font: inherit;
        font-size: 12.5px;
        font-weight: 600;
        padding: 8px 14px;
        border-radius: 999px;
        cursor: pointer;
      }
      .btn:hover { border-color: var(--hdp-primary); }
      .btn-primary { background: var(--hdp-primary); border-color: var(--hdp-primary); color: #fff; }
      .btn-danger { color: #FB7185; border-color: rgba(251, 113, 133, 0.36); }
      .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 290px), 1fr)); gap: 14px; }
      .bp-card {
        padding: 18px;
        border-radius: var(--hdp-radius, 20px);
        background: var(--hdp-surface-card);
        border: 1px solid var(--hdp-border);
        box-shadow: var(--hdp-shadow-card);
        display: grid;
        gap: 10px;
        align-content: start;
      }
      .bp-name { font-size: 15px; font-weight: 700; color: var(--hdp-text); }
      .bp-desc { font-size: 12.5px; color: var(--hdp-text-secondary); line-height: 1.5; }
      .editor-card {
        padding: 18px 20px;
        border-radius: var(--hdp-radius, 20px);
        background: var(--hdp-surface-card-strong);
        border: 1px solid var(--hdp-border-strong);
        box-shadow: var(--hdp-shadow-card);
        display: grid;
        gap: 12px;
      }
      .field { display: grid; gap: 5px; font-size: 12px; font-weight: 600; color: var(--hdp-text-secondary); }
      .input, .select, .textarea {
        width: 100%;
        padding: 9px 12px;
        border-radius: 10px;
        border: 1px solid var(--hdp-border);
        background: var(--hdp-surface-tile);
        color: var(--hdp-text);
        font: inherit;
        font-size: 12.5px;
      }
      .textarea {
        min-height: 170px;
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        resize: vertical;
        line-height: 1.45;
      }
      .inputs-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 10px; }
      .status { font-size: 12px; color: var(--hdp-primary); font-weight: 600; }
      .empty {
        padding: 26px;
        text-align: center;
        border-radius: var(--hdp-radius, 20px);
        border: 1px dashed var(--hdp-border-strong);
        color: var(--hdp-text-muted);
        font-size: 13px;
      }
    `],customElements.get("hdp-blueprints-view")||customElements.define("hdp-blueprints-view",rn);const on="6.0.0",ln=/\b([a-z_]+\.[a-z0-9_]+)\b/g,dn=new Set(["ai_task","alarm_control_panel","alert","assist_satellite","automation","binary_sensor","button","calendar","camera","climate","conversation","counter","cover","date","datetime","device_tracker","event","fan","geo_location","group","humidifier","image","input_boolean","input_button","input_datetime","input_number","input_select","input_text","lawn_mower","light","lock","media_player","notify","number","persistent_notification","person","plant","proximity","remote","scene","schedule","script","select","sensor","siren","stt","sun","switch","text","time","timer","todo","tts","update","vacuum","valve","wake_word","water_heater","weather","zone"]),cn=new Set(["hidden_device_types"]),pn=["entity.","home.favorites.","home.people."];function hn(t){const e=t.indexOf(".");if(e<=0||e===t.length-1)return!1;const a=t.slice(0,e),i=t.slice(e+1);return!!dn.has(a)&&/^[a-z0-9_]+$/.test(i)}function un(t){for(const e of pn){if(!t.startsWith(e))continue;const a=t.slice(e.length);if(hn(a))return{prefix:e,entityId:a}}return null}function mn(t){const e=new Set;return xn(t,t=>{if("string"==typeof t)for(const a of t.matchAll(ln))hn(a[1])&&e.add(a[1])},t=>{const a=un(t);a&&e.add(a.entityId)}),Array.from(e).sort()}function fn(t,e){if(!t||0===Object.keys(e).length)return t;if("string"==typeof t){let a=t;const i=Object.entries(e).sort((t,e)=>e[0].length-t[0].length);for(const[t,e]of i)a=yn(a,t,e);return a}if(Array.isArray(t))return t.map(t=>fn(t,e));if("object"==typeof t){const a={};for(const[i,s]of Object.entries(t)){if(cn.has(i)){a[i]=s;continue}const t=un(i);a[t&&e[t.entityId]?`${t.prefix}${e[t.entityId]}`:i]=fn(s,e)}return a}return t}function gn(t,e,a){const i=t.split(".")[0],s=wn(bn(t));let n=null;for(const[t,r]of Object.entries(e.states)){if(a.has(t))continue;if(t.split(".")[0]!==i)continue;if(!_n(e,t))continue;const o=String(r.attributes?.friendly_name||""),l=e.entities?.[t],d=String(l?.name||""),c=l?.device_id?e.devices?.[l.device_id]:void 0,p=`${c?.name||""} ${c?.name_by_user||""} ${c?.manufacturer||""} ${c?.model||""}`,h=vn(t,e),u=$n(s,wn(`${bn(t)} ${o} ${d} ${p} ${h}`));(!n||u>n.score)&&(n={id:t,score:u})}return n&&n.score>0?n:null}function bn(t){return t.includes(".")?t.split(".").slice(1).join("."):t}function vn(t,e){const a=e.entities?.[t],i=a?.area_id||(a?.device_id?e.devices?.[a.device_id]?.area_id:null)||e.states[t]?.attributes?.area_id||null;return i?e.areas?.[i]?.name||i:""}function yn(t,e,a){const i=function(t){return t.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}(e);return t.replace(new RegExp(`(^|[^a-z0-9_])(${i})(?=$|[^a-z0-9_])`,"g"),`$1${a}`)}function _n(t,e){const a=t.entities?.[e];return!a?.disabled_by&&!a?.hidden_by}function xn(t,e,a){if(e(t),Array.isArray(t))for(const i of t)xn(i,e,a);else if(t&&"object"==typeof t)for(const[i,s]of Object.entries(t))cn.has(i)||(a&&a(i),xn(s,e,a))}function wn(t){const e=t.toLowerCase().replace(/[^a-z0-9_]+/g,"_");return new Set(e.split(/[_\s]+/).filter(t=>t.length>1))}function $n(t,e){let a=0;for(const i of t)e.has(i)&&(a+=i.length);return a}function kn(t){return t>=12?"high":t>=6?"medium":"low"}const An=["classic","glass","gradient","aurora","soft","neon","soft-data"];const Mn="HDP1.",Sn="hass-dashboard-pro.share.v1";function Cn(t){return`${Mn}${function(t){const e=globalThis.Buffer;return(e?e.from(t,"utf8").toString("base64"):btoa(unescape(encodeURIComponent(t)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"")}(JSON.stringify(t))}`}function Fn(t){const e=String(t||"").trim();if(!e.startsWith(Mn))throw new Error("Invalid hass-dashboard-pro share code prefix");const a=function(t){const e=t.replace(/-/g,"+").replace(/_/g,"/"),a=e.padEnd(4*Math.ceil(e.length/4),"="),i=globalThis.Buffer;return i?i.from(a,"base64").toString("utf8"):decodeURIComponent(escape(atob(a)))}(e.slice(5)),i=JSON.parse(a);if(i.schema!==Sn||1!==i.version)throw new Error("Unsupported hass-dashboard-pro share code version");return i}function En(t,e){const a=function(t,e){const a={},i=[],s=[],n=new Set;for(const r of t){if(e.states[r]&&!n.has(r)&&_n(e,r)){a[r]=r,i.push({source:r,target:r,score:999,confidence:"exact"}),n.add(r);continue}const t=gn(r,e,n);t?(a[r]=t.id,i.push({source:r,target:t.id,score:t.score,confidence:kn(t.score)}),n.add(t.id)):s.push(r)}return{mapping:a,matches:i,unmapped:s}}(t.source_entities||mn(t),e),i=zn(fn(t.blueprints||[],a.mapping));return{bundle:t,mapping:a,hdp_config:function(t){if(!On(t))return;const e={...t},a=Ln(e.hidden_areas),i=Ln(e.hidden_domains),s=Ln(e.hidden_device_types),n=Ln(e.hidden_keywords||e.hidden_device_keywords),o=Ln(e.visible_keywords||e.visible_device_keywords),l=Ln(e.hidden_persons);if("visual"in e){const t=Nn(e.visual);t?e.visual=t:delete e.visual}On(e.areas)?e.areas={...e.areas,hidden_areas:Dn(e.areas.hidden_areas,a),area_order:Ln(e.areas.area_order)}:a.length&&(e.areas={hidden_areas:a});On(e.devices)?e.devices={...e.devices,hidden_domains:Dn(e.devices.hidden_domains,i),hidden_device_types:Dn(e.devices.hidden_device_types,s),hidden_keywords:Dn(e.devices.hidden_keywords,n),visible_keywords:Dn(e.devices.visible_keywords,o)}:(i.length||s.length||n.length||o.length)&&(e.devices={hidden_domains:i,hidden_device_types:s,hidden_keywords:n,visible_keywords:o});delete e.hidden_areas,delete e.hidden_domains,delete e.hidden_device_types,delete e.hidden_keywords,delete e.hidden_device_keywords,delete e.visible_keywords,delete e.visible_device_keywords,On(e.people)?e.people={...e.people,hidden_persons:Dn(e.people.hidden_persons,l)}:l.length&&(e.people={hidden_persons:l});if(delete e.hidden_persons,On(e.home)){const t={...e.home,section_order:Ln(e.home.section_order),hidden_sections:Ln(e.home.hidden_sections),hidden_info_cards:Ln(e.home.hidden_info_cards)};if("favorite_entities"in e.home&&(t.favorite_entities=Ln(e.home.favorite_entities)),"scene_3d"in e.home&&On(e.home.scene_3d)){const a=Wa(e.home.scene_3d);!1===e.home.scene_3d.enabled?t.scene_3d={...a,enabled:!1}:t.scene_3d=a}e.home=t}if(On(e.dashboard)){const t={...e.dashboard};if("avatar_url"in t){const e=r(t.avatar_url);e?t.avatar_url=e:delete t.avatar_url}if("background_image_url"in t){const e=r(t.background_image_url);e?t.background_image_url=e:delete t.background_image_url}e.dashboard=t}if(On(e.blueprints)){const t=On(e.blueprints.replacements)?e.blueprints.replacements:{};e.blueprints={...e.blueprints,pages:zn(e.blueprints.pages),replacements:t}}if(delete e.permissions,On(e.cards)){const t={slots:In(e.cards.slots)},a=function(t){if(!On(t))return;const e={};"grid"!==t.mode&&"freeform"!==t.mode||(e.mode=t.mode);"boolean"==typeof t.snap_enabled&&(e.snap_enabled=t.snap_enabled);"number"==typeof t.snap_distance&&Number.isFinite(t.snap_distance)&&(e.snap_distance=Math.max(0,Math.min(40,Math.round(t.snap_distance))));"boolean"==typeof t.collision_push&&(e.collision_push=t.collision_push);"number"==typeof t.canvas_width&&Number.isFinite(t.canvas_width)&&t.canvas_width>=320&&(e.canvas_width=Math.min(4096,Math.round(t.canvas_width)));"number"==typeof t.tablet_canvas_width&&Number.isFinite(t.tablet_canvas_width)&&t.tablet_canvas_width>=320&&(e.tablet_canvas_width=Math.min(2048,Math.round(t.tablet_canvas_width)));if(On(t.views)){const a={};for(const[e,i]of Object.entries(t.views)){if(!e||!On(i))continue;const t={};"grid"!==i.mode&&"freeform"!==i.mode||(t.mode=i.mode),"number"==typeof i.canvas_width&&Number.isFinite(i.canvas_width)&&i.canvas_width>=320&&(t.canvas_width=Math.min(4096,Math.round(i.canvas_width))),"number"==typeof i.tablet_canvas_width&&Number.isFinite(i.tablet_canvas_width)&&i.tablet_canvas_width>=320&&(t.tablet_canvas_width=Math.min(2048,Math.round(i.tablet_canvas_width))),Object.keys(t).length&&(a[e]=t)}Object.keys(a).length&&(e.views=a)}return Object.keys(e).length?e:void 0}(e.cards.layout);a&&(t.layout=a),e.cards=t}return e}(fn(t.hdp_config,a.mapping)),visual_config:Nn(t.visual_config),blueprints:i}}function Nn(t){if(!t||"object"!=typeof t||Array.isArray(t))return;const e={...t};e.card_style&&(e.card_style=function(t,e="classic"){return"string"==typeof t&&An.includes(t)?t:e}(e.card_style)),e.layout_density&&(e.layout_density=function(t,e="standard"){return"string"==typeof t&&A.includes(t)?t:e}(e.layout_density));const a=function(t){if(!On(t))return;const e={};for(const[a,i]of Object.entries(t))a&&"string"==typeof i&&M(i,"md")===i&&(e[a]=i);return Object.keys(e).length?e:void 0}(e.card_sizes);a?e.card_sizes=a:delete e.card_sizes;const i=function(t){if(!On(t))return;const e={};for(const[a,i]of Object.entries(t))a&&"string"==typeof i&&An.includes(i)&&(e[a]=i);return Object.keys(e).length?e:void 0}(e.area_skins);i?e.area_skins=i:delete e.area_skins;const s=function(t){if(!On(t))return;const e=["dawn","day","dusk","night","midnight"],a=new Set(la.map(t=>t.id)),i={};for(const s of e){const e=t[s];"string"==typeof e&&a.has(e)&&(i[s]=e)}return Object.keys(i).length?i:void 0}(e.time_moods);return s?e.time_moods=s:delete e.time_moods,e}function zn(t){return Array.isArray(t)?t.filter(t=>{if(!t||"object"!=typeof t)return!1;const e=t;return"string"==typeof e.id&&"string"==typeof e.name&&"string"==typeof e.blueprint_yaml&&"object"==typeof e.card&&null!==e.card}).map(t=>({...t,icon:"string"==typeof t.icon?t.icon:"mdi:puzzle",inputs:t.inputs&&"object"==typeof t.inputs&&!Array.isArray(t.inputs)?t.inputs:{}})):[]}function In(t){if(!On(t))return{};const e={};for(const[a,i]of Object.entries(t)){if(!a||!On(i))continue;const t={};!1===i.enabled&&(t.enabled=!1),"number"==typeof i.order&&Number.isFinite(i.order)&&(t.order=i.order),"string"==typeof i.size&&M(i.size,"md")===i.size&&(t.size=i.size),"number"==typeof i.grid_columns&&Number.isFinite(i.grid_columns)&&(t.grid_columns=Math.max(1,Math.min(4,Math.round(i.grid_columns)))),"number"==typeof i.grid_rows&&Number.isFinite(i.grid_rows)&&(t.grid_rows=Math.max(1,Math.min(6,Math.round(i.grid_rows))));const s=Bn(i.freeform);s&&(t.freeform=s),"custom"!==i.kind&&"domain"!==i.kind&&"entity"!==i.kind||(t.kind=i.kind),"string"==typeof i.domain&&/^[a-z_][a-z0-9_]*$/.test(i.domain)&&(t.domain=i.domain),"string"==typeof i.entity_id&&/^[a-z_][a-z0-9_]*\.[a-z0-9_]+$/.test(i.entity_id)&&(t.entity_id=i.entity_id),"string"==typeof i.title&&(t.title=i.title.trim().slice(0,80));const n=r(i.background_image_url);n&&(t.background_image_url=n),n&&!0===i.theme_from_image&&(t.theme_from_image=!0),"string"==typeof i.yaml&&(t.yaml=i.yaml),e[a]=t}return e}function Tn(t){if(!On(t))return;const e=Number(t.x),a=Number(t.y),i=Number(t.width),s=Number(t.height);return[e,a,i,s].every(Number.isFinite)?{x:Math.max(0,Math.round(e)),y:Math.max(0,Math.round(a)),width:Math.max(150,Math.round(i)),height:Math.max(96,Math.round(s))}:void 0}function Bn(t){if(!On(t))return;const e={},a=Tn(t.desktop),i=Tn(t.tablet);return a&&(e.desktop=a),i&&(e.tablet=i),Object.keys(e).length?e:void 0}function Ln(t){return Array.isArray(t)?t.filter(t=>"string"==typeof t&&t.length>0):[]}function Dn(...t){const e=new Set;for(const a of t)for(const t of Ln(a))e.add(t);return Array.from(e)}function On(t){return Boolean(t&&"object"==typeof t&&!Array.isArray(t))}const Pn=new Set(["light","switch","climate","cover","fan","media_player","scene","script","lock"]);class jn extends Ve{constructor(){super(...arguments),this.open=!1,this.themeMode="auto",this._templateKey="",this._sampleId="",this._entityEdits={},this._templateChanges={},this._tab="appearance",this._homeName="",this._avatarUrl="",this._primaryColor="#6366F1",this._cardStyle="glass",this._layoutDensity="standard",this._borderRadius=20,this._showWallpaper=!0,this._backgroundImageUrl="",this._wallpaperBlur=28,this._wallpaperScrim=.72,this._selectedBgSlot="home.welcome",this._cardBackgrounds={},this._themePreset="auto",this._sectionOrder=Qs.map(t=>t.id),this._hiddenSections=[],this._favorites=[],this._favQuery="",this._showTime=!0,this._showWeather=!0,this._weatherAnimation=!0,this._weatherScene=!0,this._weatherLayout="card",this._weatherEntity="",this._alarmEntity="",this._hiddenAreas=[],this._areaOrder=[],this._hideUnavailable=!1,this._hiddenPersons=[],this._hiddenDeviceTypes=[],this._hiddenDomains=[],this._hiddenKeywordsText="",this._visibleKeywordsText="",this._hideIndicatorLights=!0,this._restrictNonAdmin=!1,this._restrictSettings=!1,this._shareInput="",this._confirmReset=!1,this._saving=!1,this._status="",this._wasOpen=!1}willUpdate(){if(this.open&&!this._wasOpen){const t=this.config||{type:"custom:hass-dashboard-pro"},e=t.hdp_config?.visual||{};this._homeName=t.hdp_config?.dashboard?.name||t.title||"我的家",this._avatarUrl=t.hdp_config?.dashboard?.avatar_url||"",this._backgroundImageUrl=t.hdp_config?.dashboard?.background_image_url||"",this._primaryColor=e.colors?.primary||("forest"===e.theme?"#10B981":"warm"===e.theme?"#D97736":"#6366F1"),this._cardStyle=ha(t),this._layoutDensity=ua(t),this._borderRadius=Number(e.border_radius)||20,this._showWallpaper=!1!==e.show_wallpaper,this._wallpaperBlur=Number.isFinite(Number(e.wallpaper_blur))?Number(e.wallpaper_blur):28,this._wallpaperScrim=Number.isFinite(Number(e.wallpaper_scrim))?Number(e.wallpaper_scrim):.72,this._themePreset=this.themeMode,this._sectionOrder=en(t.hdp_config?.home?.section_order),this._hiddenSections=Array.isArray(t.hdp_config?.home?.hidden_sections)?[...t.hdp_config.home.hidden_sections]:[],this._favorites=Array.isArray(t.hdp_config?.home?.favorite_entities)?[...t.hdp_config.home.favorite_entities]:[],this._showTime=!1!==t.hdp_config?.header?.show_time,this._showWeather=!1!==t.hdp_config?.header?.show_weather,this._weatherAnimation=!1!==t.hdp_config?.header?.weather_animation,this._weatherScene=!1!==t.hdp_config?.header?.weather_scene,this._weatherLayout=t.hdp_config?.header?.weather_layout||"card",this._weatherEntity=t.hdp_config?.header?.weather_entity??t.weather_entity??"",this._alarmEntity=t.hdp_config?.header?.alarm_entity||"",this._hiddenAreas=st(t),this._areaOrder=this._buildNormalizedAreaOrder(t),this._hideUnavailable=Boolean(t.hdp_config?.areas?.hide_unavailable),this._hiddenPersons=function(t){const e=Z(t),a=e;return Array.isArray(e?.people?.hidden_persons)?ct(e?.people?.hidden_persons):ct(e?.people?.hidden_persons,a?.hidden_persons,t.hidden_persons)}(t),this._entityEdits={},this._templateChanges={},this._hiddenDeviceTypes=rt(t),this._hiddenDomains=nt(t),this._hiddenKeywordsText=ot(t).join(", "),this._visibleKeywordsText=lt(t).join(", "),this._hideIndicatorLights=!1!==t.hdp_config?.devices?.hide_indicator_lights,this._restrictNonAdmin=Boolean(t.hdp_config?.permissions?.restrict_non_admin),this._restrictSettings=Boolean(t.hdp_config?.permissions?.restrict_settings);const a={},i=t.hdp_config?.cards?.slots||{};for(const t of tn){const e=i[t.key]?.background_image_url;"string"==typeof e&&e&&(a[t.key]=e)}this._cardBackgrounds=a,this._confirmReset=!1,this._status=""}this._wasOpen=this.open}_buildNormalizedAreaOrder(t){const e=Object.keys(this.hass?.areas||{}),a=dt(t),i=[];for(const t of a)e.includes(t)&&!i.includes(t)&&i.push(t);for(const t of e)i.includes(t)||i.push(t);return i}_splitKeywords(t){return Array.from(new Set(t.split(/[,，\n]/).map(t=>t.trim().toLowerCase()).filter(Boolean)))}_close(){this.dispatchEvent(new CustomEvent("hdp-settings-close",{bubbles:!0,composed:!0}))}_applyMood(t){this._primaryColor=t.primary,this._themePreset=t.theme,this._cardStyle=t.cardStyle,this._borderRadius=t.radius,this._layoutDensity=t.density,this._status=`已应用「${t.name}」，点击保存生效`}_randomTheme(){const t=function(t){const e=Math.floor(360*Math.random()),a=66+Math.floor(20*Math.random()),i="dark"===t?58+Math.floor(12*Math.random()):44+Math.floor(12*Math.random()),s=["glass","aurora","gradient","soft","soft-data","classic"],n=s[Math.floor(Math.random()*s.length)],r=[14,16,18,20,22,24];return{primary:pa(e,a,i),cardStyle:n,radius:r[Math.floor(Math.random()*r.length)]}}("auto"===this._themePreset?this.hass?.themes?.darkMode?"dark":"light":this._themePreset);this._primaryColor=t.primary,this._cardStyle=t.cardStyle,this._borderRadius=t.radius,this._status=`已生成灵感主题 (${t.primary})`}async _extractFromWallpaper(){if(!this._backgroundImageUrl.trim())return void(this._status="请先填写背景壁纸 URL");this._status="正在提取壁纸主色…";const t=await async function(t){return t&&"undefined"!=typeof document?new Promise(e=>{const a=new Image;a.crossOrigin="anonymous";const i=window.setTimeout(()=>e(null),3500);a.onload=()=>{window.clearTimeout(i);try{const t=document.createElement("canvas");t.width=24,t.height=24;const i=t.getContext("2d");if(!i)return e(null);i.drawImage(a,0,0,24,24);const s=i.getImageData(0,0,24,24).data;let n=99,r=102,o=241,l=-1;for(let t=0;t<s.length;t+=4){const e=s[t],a=s[t+1],i=s[t+2];if(s[t+3]<180)continue;const d=Math.max(e,a,i),c=Math.min(e,a,i),p=(.299*e+.587*a+.114*i)/255,h=(0===d?0:(d-c)/d)*(1-1.4*Math.abs(p-.52));h>l&&(l=h,n=e,r=a,o=i)}const d=t=>t.toString(16).padStart(2,"0");e(`#${d(n)}${d(r)}${d(o)}`)}catch{e(null)}},a.onerror=()=>{window.clearTimeout(i),e(null)},a.src=t}):null}(this._backgroundImageUrl.trim());t?(this._primaryColor=t,this._status=`已提取壁纸主色 ${t}`):this._status="跨域受限无法自动取色，可改用本地 /local/ 壁纸或手动选色"}_moveItem(t,e,a){const i=[...t],s=e+a;return s<0||s>=i.length||([i[e],i[s]]=[i[s],i[e]]),i}_toggleInList(t,e){return t.includes(e)?t.filter(t=>t!==e):[...t,e]}_setCardBg(t,e){this._cardBackgrounds={...this._cardBackgrounds,[t]:e}}async _exportShareCode(){const t=this.config?.hdp_config||{},e=Cn(function(t){const e={hdp_config:t.hdp_config,visual_config:t.visual_config||void 0,blueprints:t.blueprints||[]};return{schema:Sn,version:1,exported_at:t.exported_at||(new Date).toISOString(),name:t.name,hdp_config:t.hdp_config,visual_config:t.visual_config||void 0,blueprints:t.blueprints||[],source_entities:mn(e)}}({name:this._homeName||"Hass Dashboard Pro",hdp_config:{...t,header:{...t.header,show_time:this._showTime,show_weather:this._showWeather,weather_entity:this._weatherEntity,weather_layout:this._weatherLayout,weather_animation:this._weatherAnimation,weather_scene:this._weatherScene},home:{...t.home||{hidden_info_cards:[]},section_order:this._sectionOrder,hidden_sections:this._hiddenSections,favorite_entities:this._favorites},visual:{...t.visual||{},card_style:this._cardStyle,layout_density:this._layoutDensity,border_radius:this._borderRadius,colors:{...t.visual?.colors||{},primary:this._primaryColor}}}}));this._shareInput=e;try{await navigator.clipboard.writeText(e),this._status="已复制 HDP1 分享码"}catch{this._status="已生成分享码，请手动复制"}}_applyShareCode(){if(this.hass&&this._shareInput.trim())try{const t=Fn(this._shareInput.trim()),e=En(t,this.hass),a={...this.config||{type:"custom:hass-dashboard-pro"},hdp_config:e.hdp_config};this.dispatchEvent(new CustomEvent("hdp-config-changed",{detail:{nextConfig:a,persistedToLovelace:!1},bubbles:!0,composed:!0})),this._status=`已导入「${t.name||"方案"}」并匹配 ${Object.keys(e.mapping.mapping).length} 个实体`}catch(t){this._status=`分享码无效: ${t instanceof Error?t.message:String(t)}`}else this._status="请先粘贴 HDP1 分享码"}async _resetVisualAndLayout(){if(!this._confirmReset)return this._confirmReset=!0,void(this._status="再次点击「确认重置」恢复默认外观与布局（保留 AI 自定义卡片）");this._confirmReset=!1,this._primaryColor="#6366F1",this._cardStyle="glass",this._layoutDensity="standard",this._borderRadius=20,this._showWallpaper=!0,this._wallpaperBlur=28,this._wallpaperScrim=.72,this._themePreset="dark",this._sectionOrder=Qs.map(t=>t.id),this._hiddenSections=["people"],this._cardBackgrounds={},this._hideUnavailable=!1,this._hiddenAreas=[],this._hiddenDeviceTypes=[],this._hiddenDomains=[],this._hiddenKeywordsText="",this._visibleKeywordsText="",this._hideIndicatorLights=!0,await this._save()}async _save(){for(const[t,e]of Object.entries(this._entityEdits))if(e.yaml?.trim()&&!C("entity."+t,{yaml:e.yaml}).html)return this._tab="devices",this._templateKey=t.split(".")[0],this._sampleId=t,void(this._status=`请先修正 ${t} 的 YAML`);for(const[t,e]of Object.entries(this._templateChanges))if(e.trim()&&Hi(e).error)return this._tab="devices",this._templateKey=t,void(this._status=`请先修正 ${t} 卡片模板`);this._saving=!0;try{const t=await async function(t,a,i){if(!e(t,a))throw new Error("当前用户无权修改仪表盘");return Gs(t,a,{kind:"settings",patch:i})}(this.hass,this.config||{type:"custom:hass-dashboard-pro"},{homeName:this._homeName,avatarUrl:this._avatarUrl,backgroundImageUrl:this._backgroundImageUrl,primaryColor:this._primaryColor,cardStyle:this._cardStyle,layoutDensity:this._layoutDensity,borderRadius:this._borderRadius,showWallpaper:this._showWallpaper,wallpaperBlur:this._wallpaperBlur,wallpaperScrim:this._wallpaperScrim,themePreset:this._themePreset,sectionOrder:this._sectionOrder,hiddenSections:this._hiddenSections,favoriteEntities:this._favorites,showTime:this._showTime,showWeather:this._showWeather,weatherAnimation:this._weatherAnimation,weatherScene:this._weatherScene,weatherLayout:this._weatherLayout,weatherEntity:this._weatherEntity,alarmEntity:this._alarmEntity,hiddenPersons:this._hiddenPersons,hiddenAreas:this._hiddenAreas,areaOrder:this._areaOrder,hideUnavailable:this._hideUnavailable,hiddenDeviceTypes:this._hiddenDeviceTypes,hiddenDomains:this._hiddenDomains,hiddenKeywords:this._splitKeywords(this._hiddenKeywordsText),visibleKeywords:this._splitKeywords(this._visibleKeywordsText),hideIndicatorLights:this._hideIndicatorLights,restrictNonAdmin:this._restrictNonAdmin,restrictSettings:this._restrictSettings,entityEdits:this._entityEdits,templateChanges:this._templateChanges,cardBackgrounds:this._cardBackgrounds});this.dispatchEvent(new CustomEvent("hdp-theme-mode",{detail:{mode:this._themePreset},bubbles:!0,composed:!0})),this.dispatchEvent(new CustomEvent("hdp-config-changed",{detail:{nextConfig:t.nextConfig,persistedToLovelace:t.persistedToLovelace},bubbles:!0,composed:!0})),this._status=t.persistedToLovelace?"已保存至 Home Assistant":"已应用到预览",this._close()}finally{this._saving=!1}}_renderAppearanceTab(){const t=this._cardBackgrounds[this._selectedBgSlot]||"";return Vt`
      <div class="group">
        <div class="group-title">
          <span>一键生成主题</span>
          <div style="display:flex;gap:6px;">
            <button type="button" class="pill-btn" style="padding:4px 10px;font-size:11px;" @click=${this._randomTheme}>🎲 随机灵感</button>
            <button type="button" class="pill-btn" style="padding:4px 10px;font-size:11px;" @click=${this._extractFromWallpaper}>🎨 壁纸取色</button>
          </div>
        </div>
        <div class="mood-grid">
          ${da.map(t=>Vt`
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
          ${ca.map(t=>Vt`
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
            ${tn.map(t=>Vt`<option value="${t.key}">${t.label}${this._cardBackgrounds[t.key]?" · 已设置":""}</option>`)}
          </select>
          ${t?Vt`<button type="button" class="pill-btn" @click=${()=>this._setCardBg(this._selectedBgSlot,"")}>清除</button>`:null}
        </div>
        <input class="input" type="text" placeholder="为所选卡片设置独立背景图 URL（自动叠加暗角保证文字清晰）" .value=${t} @input=${t=>this._setCardBg(this._selectedBgSlot,t.target.value)} />
        ${t?Vt`<div class="bg-preview" style="background-image:url('${t}');"><span>${tn.find(t=>t.key===this._selectedBgSlot)?.label} 背景预览</span></div>`:null}
      </div>
    `}_renderHomeTab(){const t=new Map(Qs.map(t=>[t.id,t])),e=Object.keys(this.hass?.states||{}).filter(t=>t.startsWith("weather.")),a=Object.keys(this.hass?.states||{}).filter(t=>t.startsWith("alarm_control_panel.")||t.startsWith("lock.")),i=this.hass?gt(this.hass,it(this.config||{})).filter(t=>Pn.has(t.domain)):[],s=this._favQuery.trim().toLowerCase(),n=i.filter(t=>!s||t.name.toLowerCase().includes(s)||t.entity_id.toLowerCase().includes(s));return n.sort((t,e)=>Number(this._favorites.includes(e.entity_id))-Number(this._favorites.includes(t.entity_id))||t.name.localeCompare(e.name)),Vt`
      <div class="group">
        <div class="group-title">首页天气与安防</div>
        <label class="field">
          <span>天气实体</span>
          <select class="select" aria-label="天气实体" @change=${t=>{this._weatherEntity=t.target.value}}>
            <option value="">自动检测</option>
            ${this._weatherEntity&&!e.includes(this._weatherEntity)?Vt`<option selected value="${this._weatherEntity}">${this._weatherEntity}（不可用）</option>`:null}
            ${e.map(t=>Vt`<option value="${t}" ?selected=${this._weatherEntity===t}>${this.hass?.states[t]?.attributes?.friendly_name||t}</option>`)}
          </select>
        </label>
        <label class="field">
          <span>天气布局</span>
          <select class="select" aria-label="天气布局"
            @change=${t=>{this._weatherLayout=t.target.value}}>
            <option value="card" ?selected=${"card"===this._weatherLayout}>欢迎卡旁 · 小屏自动紧凑</option>
            <option value="compact" ?selected=${"compact"===this._weatherLayout}>紧凑横条</option>
            <option value="floating" ?selected=${"floating"===this._weatherLayout}>3D 卡片内悬浮 · 小屏移至上方</option>
          </select>
        </label>
        <label class="field">
          <span>显示首页时间</span>
          <button type="button" class="switch" role="switch" aria-label="显示首页时间"
            aria-checked="${this._showTime}" data-on="${this._showTime}"
            @click=${()=>{this._showTime=!this._showTime}}></button>
        </label>
        <label class="field">
          <span>显示首页天气</span>
          <button type="button" class="switch" role="switch" aria-label="显示首页天气"
            aria-checked="${this._showWeather}" data-on="${this._showWeather}"
            @click=${()=>{this._showWeather=!this._showWeather}}></button>
        </label>
        <label class="field">
          <span>天气背景动效</span>
          <button type="button" class="switch" role="switch" aria-label="天气背景动效"
            aria-checked="${this._weatherAnimation}" data-on="${this._weatherAnimation}"
            @click=${()=>{this._weatherAnimation=!this._weatherAnimation}}></button>
        </label>
        <label class="field">
          <span>天气联动 3D 光影</span>
          <button type="button" class="switch" role="switch" aria-label="天气联动 3D 光影"
            aria-checked="${this._weatherScene}" data-on="${this._weatherScene}"
            @click=${()=>{this._weatherScene=!this._weatherScene}}></button>
        </label>
        <label class="field">
          <span>安防 / 门锁实体</span>
          <select class="select" .value=${this._alarmEntity} @change=${t=>{this._alarmEntity=t.target.value}}>
            <option value="">自动检测</option>
            ${a.map(t=>Vt`<option value="${t}">${this.hass?.states[t]?.attributes?.friendly_name||t}</option>`)}
          </select>
        </label>
      </div>

      <div class="group">
        <div class="group-title">首页模块显隐与排序</div>
        ${this._sectionOrder.map((e,a)=>{const i=t.get(e);if(!i)return null;const s=!this._hiddenSections.includes(e);return Vt`
            <div class="sec-row">
              <div class="sec-meta">
                <span class="sec-name">${i.label}</span>
                <span class="sec-desc">${i.description}</span>
              </div>
              <div class="sec-actions">
                <button type="button" class="mini-btn" ?disabled=${0===a} @click=${()=>{this._sectionOrder=this._moveItem(this._sectionOrder,a,-1)}}>↑</button>
                <button type="button" class="mini-btn" ?disabled=${a===this._sectionOrder.length-1} @click=${()=>{this._sectionOrder=this._moveItem(this._sectionOrder,a,1)}}>↓</button>
                <button type="button" class="switch" data-on="${s?"true":"false"}" @click=${()=>{this._hiddenSections=this._toggleInList(this._hiddenSections,e)}}></button>
              </div>
            </div>
          `})}
      </div>

      <div class="group">
        <div class="group-title">常用设备收藏 (${this._favorites.length})</div>
        <input type="search" class="input" placeholder="搜索灯光、开关、空调、窗帘、场景…" .value=${this._favQuery} @input=${t=>{this._favQuery=t.target.value}} />
        <div class="fav-list">
          ${n.slice(0,40).map(t=>Vt`
            <label class="fav-row">
              <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${t.name}</span>
              <input type="checkbox" .checked=${this._favorites.includes(t.entity_id)} @change=${()=>{this._favorites=this._toggleInList(this._favorites,t.entity_id)}} />
            </label>
          `)}
        </div>
      </div>
    `}_renderAreasTab(){const t=Object.keys(this.hass?.states||{}).filter(t=>t.startsWith("person."));return Vt`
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
        ${this._areaOrder.map((t,e)=>{const a=this.hass?.areas?.[t],i=!this._hiddenAreas.includes(t);return Vt`
            <div class="sec-row">
              <div class="sec-meta">
                <span class="sec-name">${a?.name||t}</span>
                <span class="sec-desc">${t}</span>
              </div>
              <div class="sec-actions">
                <button type="button" class="mini-btn" ?disabled=${0===e} @click=${()=>{this._areaOrder=this._moveItem(this._areaOrder,e,-1)}}>↑</button>
                <button type="button" class="mini-btn" ?disabled=${e===this._areaOrder.length-1} @click=${()=>{this._areaOrder=this._moveItem(this._areaOrder,e,1)}}>↓</button>
                <button type="button" class="switch" data-on="${i?"true":"false"}" @click=${()=>{this._hiddenAreas=this._toggleInList(this._hiddenAreas,t)}}></button>
              </div>
            </div>
          `})}
      </div>

      <div class="group">
        <div class="group-title">家庭成员显示 (${t.length})</div>
        ${t.length?t.map(t=>{const e=this.hass.states[t],a=!this._hiddenPersons.includes(t);return Vt`
                <div class="sec-row">
                  <div class="sec-meta">
                    <span class="sec-name">${e.attributes?.friendly_name||t}</span>
                    <span class="sec-desc">${t} · ${"home"===e.state?"在家":"not_home"===e.state?"离开":e.state}</span>
                  </div>
                  <button type="button" class="switch" data-on="${a?"true":"false"}" @click=${()=>{this._hiddenPersons=this._toggleInList(this._hiddenPersons,t)}}></button>
                </div>
              `}):Vt`<div class="sec-desc">未检测到 person.* 实体</div>`}
      </div>
    `}_renderEntityEditor(t){const e=this.hass?.states[t];if(!e||!this.hass)return null;const a="entity."+t,i=this._entityEdits[t]||{},s={...this.config?.hdp_config?.cards?.slots?.[a],...i},n=e=>{this._entityEdits={...this._entityEdits,[t]:{...i,...e}},this._status=""},r="string"==typeof s.yaml?s.yaml:"",o=r.trim()&&"password"!==e.attributes.mode?C(a,{yaml:r},{entity:t,name:String(e.attributes.friendly_name||t),state:e.state,domain:t.split(".")[0],area:this.hass.areas[ut(this.hass,t)||""]?.name}):null;return Vt`<details>
      <summary>仅设置当前设备 · ${t}</summary>
      <div class="group">
        <label class="sec-row">
          <span>显示此设备卡片</span>
          <input type="checkbox" .checked=${!1!==s.enabled}
            @change=${t=>n({enabled:t.target.checked})} />
        </label>
        <label class="field">同类设备排序（数字越小越靠前）
          <input class="input" type="number" placeholder="默认" .value=${String(s.order??"")}
            @input=${t=>n({order:""===t.target.value?null:t.target.valueAsNumber})} />
        </label>
        <label class="field">单台设备 YAML
          <textarea class="textarea" rows="5" spellcheck="false" placeholder="type: custom:html-pro-card"
            .value=${r} @input=${t=>n({yaml:t.target.value})}></textarea>
        </label>
        <span class="sec-desc">可用 $entity$、$name$、$area$、$state$。填写后替换整张卡片，清空后恢复默认渲染。</span>
        ${o?.error?Vt`<span role="alert">${o.error}</span>`:null}
        ${o?.html?Vt`<div inert><hdp-ai-card .hass=${this.hass} .htmlContent=${o.html}></hdp-ai-card></div>`:null}
      </div>
    </details>`}_renderDeviceTemplates(t){const e={...this.config?.hdp_config?.devices?.card_templates||{},...this._templateChanges};for(const a of Object.keys(e))t.has(a)||t.set(a,[]);const a=this._templateKey,i=t.get(a)||[],s=i.includes(this._sampleId)?this._sampleId:i[0],n=this.hass?.states||{},r="string"==typeof e[a]?e[a]:"",o=a.split(".")[0],l=r.trim()||(o!==a?e[o]:""),d=r.trim()?Hi(r).error:"",c=t=>{this._templateChanges={...this._templateChanges,[a]:t},this._status=""},p=a?function(t,e){const a=Object.keys(e).filter(t=>/^[a-zA-Z0-9_]+$/.test(t)&&["number","string","boolean"].includes(typeof e[t]));return[`为 Home Assistant 的 ${t} 类设备设计一张紧凑的自适应信息卡片，只输出 HTML 片段。`,"图标、详情、控制按钮由系统提供。不要写死设备名、实体 ID 或数值，不要生成脚本、事件或外部资源。","只在文本中使用 {{name}} 名称、{{state}} 状态（含单位）、{{area}} 区域、{{raw_state}} 原始状态、{{unit}} 单位、{{entity_id}} 实体 ID。",`可选属性用 {{attr.属性名}}，缺失时显示 —。参考属性有 ${a.join("、")||"无"}。`,`只允许标签 ${Oi}，只允许内联 style 属性，可用属性为 ${Pi}。颜色可用 var(--hdp-primary)。`,"参考结构",Di].join("\n")}(a,n[s]?.attributes||{}):"";return Vt`
      <div class="group">
        <div class="group-title">设备卡片模板</div>
        <span class="sec-desc">同类设备在所有区域、设备页、常用设备和快捷抽屉中共享设计。子类型优先，原有控制按钮保留。</span>
        <select class="select" aria-label="卡片设备类型" @change=${t=>{this._templateKey=t.target.value,this._sampleId="",this._status=""}}>
          <option value="" .selected=${!a}>选择要自定义的设备类型</option>
          ${[...t.keys()].sort().map(i=>{const s=i.split(".")[0];return Vt`<option value=${i} .selected=${i===a}>
              ${sa(s,s)} · ${i} (${t.get(i)?.length})${i in this._templateChanges?" · 待保存":e[i]?" · 已定制":""}
            </option>`})}
        </select>
        ${a?Vt`
          ${s?Vt`
            <select class="select" aria-label="预览设备" @change=${t=>{this._sampleId=t.target.value}}>
              ${i.map(t=>Vt`<option value=${t} .selected=${t===s}>${n[t]?.attributes?.friendly_name||t} · ${t}</option>`)}
            </select>
            <div inert>
              <hdp-entity-tile .hass=${this.hass} .entityId=${s}
                .templates=${{[o]:l}}></hdp-entity-tile>
            </div>
          `:Vt`<span class="sec-desc">暂无可预览设备，可编辑或恢复模板。</span>`}
          <div class="chip-wrap">
            <button type="button" class="pill-btn" ?disabled=${!!r.trim()} @click=${()=>c(Di)}>使用示例</button>
            <button type="button" class="pill-btn" @click=${async()=>{try{await navigator.clipboard.writeText(p),this._status="已复制提示词，请将 AI 返回的 HTML 粘贴到模板中"}catch{this._status="请展开提示词并手动复制"}}}>复制 AI 提示词</button>
            <button type="button" class="pill-btn" ?disabled=${!r} @click=${()=>c("")}>恢复默认</button>
          </div>
          <details>
            <summary class="sec-desc">查看提示词和可用变量</summary>
            <textarea class="textarea" aria-label="设备卡片提示词" rows="6" readonly .value=${p}></textarea>
          </details>
          <textarea class="textarea" aria-label="设备卡片模板" rows="6" spellcheck="false"
            placeholder="粘贴 AI 生成的 HTML，例如 <b>{{name}}</b> {{state}}"
            .value=${r} @input=${t=>c(t.target.value)}></textarea>
          <span class="sec-desc" role="status">${d||"预览不可操作。清空后保存将恢复上级模板或系统默认卡片。"}</span>
          ${s?this._renderEntityEditor(s):null}
        `:null}
      </div>
    `}_renderDevicesTab(){const t=new Map;for(const[e,a]of Object.entries(this.hass?.states||{})){const i=e.split(".")[0],s=Li(i,a.attributes?.device_class);for(const a of s===i?[i]:[i,s])t.has(a)||t.set(a,[]),t.get(a).push(e)}const e=[...new Set([...t.keys()].filter(t=>t.includes(".")).concat(this._hiddenDeviceTypes))],a=[...t].filter(([t])=>!t.includes(".")).map(([t,e])=>[t,e.length]).sort((t,e)=>e[1]-t[1]);return Vt`
      ${this._renderDeviceTemplates(t)}
      <div class="group">
        <div class="sec-row">
          <div class="sec-meta">
            <span class="sec-name">隐藏指示灯与屏幕背光</span>
            <span class="sec-desc">从首页「灯光」徽章、快速控制抽屉与 3D 灯光统计中过滤插座/网关指示灯及屏幕背光</span>
          </div>
          <button
            type="button"
            class="switch"
            data-testid="toggle-indicator-lights"
            data-on="${this._hideIndicatorLights?"true":"false"}"
            @click=${()=>{this._hideIndicatorLights=!this._hideIndicatorLights}}
          ></button>
        </div>
      </div>

      <div class="group">
        <div class="group-title">隐藏实体域（点击切换隐藏）</div>
        <div class="chip-wrap">
          ${a.map(([t,e])=>{const a=this._hiddenDomains.includes(t);return Vt`
              <button
                type="button"
                class="pill-btn tabular"
                title="${t}"
                data-active="${a?"true":"false"}"
                @click=${()=>{this._hiddenDomains=this._toggleInList(this._hiddenDomains,t)}}
              >${a?"已隐藏 · ":""}${sa(t,t)} (${e})</button>
            `})}
        </div>
      </div>

      ${e.length?Vt`<div class="group">
        <div class="group-title">隐藏设备子类型</div>
        <div class="chip-wrap">${e.sort().map(t=>Vt`
          <button class="pill-btn" type="button" data-active=${this._hiddenDeviceTypes.includes(t)}
            aria-pressed=${this._hiddenDeviceTypes.includes(t)}
            @click=${()=>{this._hiddenDeviceTypes=this._toggleInList(this._hiddenDeviceTypes,t)}}>
            ${this._hiddenDeviceTypes.includes(t)?"已隐藏 · ":""}${t}
          </button>`)}</div>
      </div>`:null}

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
    `}_renderAdvancedTab(){return Vt`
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
        <div class="sec-desc" style="padding:4px 2px;">Hass Dashboard Pro v${on} · 双引擎原生组件 + AI 卡片工作台</div>
      </div>
    `}render(){if(!this.open||!e(this.hass,this.config))return null;return Vt`
      <div class="mask" @click=${t=>{t.target===t.currentTarget&&this._close()}}>
        <section class="sheet" role="dialog" aria-modal="true" aria-label="仪表盘设置">
          <header class="head">
            <div>
              <h2 class="title">仪表盘设置</h2>
              <div class="sub">主题与背景、首页布局、区域、设备卡片与过滤</div>
            </div>
            <button type="button" class="close-btn" aria-label="关闭" @click=${this._close}>×</button>
          </header>

          <nav class="tabs" role="tablist">
            ${[{id:"appearance",label:"外观与主题"},{id:"home",label:"首页与收藏"},{id:"areas",label:"区域与人员"},{id:"devices",label:"设备与卡片"},{id:"advanced",label:"高级与迁移"}].map(t=>Vt`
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
    `}}jn.properties={hass:{attribute:!1},config:{attribute:!1},open:{type:Boolean},themeMode:{type:String},_tab:{state:!0},_homeName:{state:!0},_avatarUrl:{state:!0},_primaryColor:{state:!0},_cardStyle:{state:!0},_layoutDensity:{state:!0},_borderRadius:{state:!0},_showWallpaper:{state:!0},_backgroundImageUrl:{state:!0},_wallpaperBlur:{state:!0},_wallpaperScrim:{state:!0},_selectedBgSlot:{state:!0},_cardBackgrounds:{state:!0},_themePreset:{state:!0},_sectionOrder:{state:!0},_hiddenSections:{state:!0},_favorites:{state:!0},_favQuery:{state:!0},_showTime:{state:!0},_showWeather:{state:!0},_weatherAnimation:{state:!0},_weatherScene:{state:!0},_weatherLayout:{state:!0},_weatherEntity:{state:!0},_alarmEntity:{state:!0},_hiddenAreas:{state:!0},_areaOrder:{state:!0},_hideUnavailable:{state:!0},_hiddenPersons:{state:!0},_templateKey:{state:!0},_sampleId:{state:!0},_entityEdits:{state:!0},_templateChanges:{state:!0},_hiddenDeviceTypes:{state:!0},_hiddenDomains:{state:!0},_hiddenKeywordsText:{state:!0},_visibleKeywordsText:{state:!0},_hideIndicatorLights:{state:!0},_restrictNonAdmin:{state:!0},_restrictSettings:{state:!0},_shareInput:{state:!0},_confirmReset:{state:!0},_saving:{state:!0},_status:{state:!0}},jn.styles=[ma,Ae`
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
        flex-shrink: 0;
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
    `],customElements.get("hdp-settings-sheet")||customElements.define("hdp-settings-sheet",jn);const Rn=Ae`
  hdp-layout-canvas { display:block; min-width:0; }
  .layout-tools { display:flex; align-items:center; flex-wrap:wrap; gap:8px; margin:10px 0; }
  .layout-tools.edit { position:sticky; top:4px; z-index:15; padding:8px; background:var(--hdp-surface-card-strong); border-radius:14px; }
  .layout-panel { display:contents; }
  .layout-free { position:relative; }
  .layout-free > .layout-panel { position:absolute; display:block; min-width:0; }
  .layout-free .layout-body { overflow:auto; width:100%; height:100%; border-radius:var(--hdp-radius); }
  .layout-free.edit > .layout-panel { outline:1px dashed var(--hdp-primary); border-radius:var(--hdp-radius); }
  .layout-grip {
    position:absolute; top:0; left:0; z-index:6; min-width:38px; min-height:32px;
    border:0; background:var(--hdp-primary); color:white; border-radius:10px;
    cursor:move; touch-action:none; user-select:none;
  }
  .layout-grip.resize { top:auto; left:auto; bottom:0; right:0; cursor:nwse-resize; }
  .layout-grip:focus-visible { outline:2px solid var(--hdp-text); }
`;function Un(t,e){const a=Math.min(e,Math.max(150,Math.round(t.width)));return{x:Math.min(e-a,Math.max(0,Math.round(t.x))),y:Math.max(0,Math.round(t.y)),width:a,height:Math.max(90,Math.round(t.height))}}function Hn(t,e,a){const i=e>=320&&a<e-24?a/e:1;return Un({...t,x:t.x*i,width:t.width*i},a)}class Vn extends Ve{constructor(){super(...arguments),this.panels=[],this.view="home",this.editable=!1,this._width=0,this._saving=!1,this._undo=[],this._redo=[],this._breakpoint=this.breakpoint(),this._observer=new ResizeObserver(()=>this.measure()),this.measure=()=>{const t=this.breakpoint();this._breakpoint===t&&this._width===this.clientWidth||(this.cancel(),this._breakpoint=t,this._width=this.clientWidth,this.requestUpdate())},this.cancel=()=>{this._draft=void 0,this._drag=void 0,this._undo=[],this._redo=[]},this.start=()=>{const t=this.querySelector("[data-hdp-layout-mode]"),e=t.getBoundingClientRect(),a={};for(const i of t.querySelectorAll(".layout-panel")){const t=i.style.width?i:i.firstElementChild;if(!t)continue;const s=t.getBoundingClientRect();a[i.dataset.key]=Un({x:s.x-e.x,y:s.y-e.y,width:s.width,height:s.height},this._width)}this._draft=a,this.scrollIntoView({block:"start"})}}createRenderRoot(){return this}breakpoint(){return innerWidth<640?"mobile":innerWidth<1024?"tablet":"desktop"}connectedCallback(){super.connectedCallback(),this._observer.observe(this),window.addEventListener("resize",this.measure),this.measure()}disconnectedCallback(){this._observer.disconnect(),window.removeEventListener("resize",this.measure),super.disconnectedCallback()}willUpdate(t){this.editable&&!t.has("view")||this.cancel()}change(t,e,a,i,s){const n=e[t];if(!n)return;const r=s?{...n,width:n.width+a,height:n.height+i}:{...n,x:n.x+a,y:n.y+i};this._draft={...e,[t]:Un(r,this._width)}}record(t){this._undo.push(t),this._undo.length>50&&this._undo.shift(),this._redo=[],this.requestUpdate()}grip(t,e){const a=a=>{if(!this._drag||this._drag.id!==a.pointerId)return;const{rects:i,x:s,y:n}=this._drag;this.change(t,i,a.clientX-s,a.clientY-n,e)};return Vt`<button type="button" class="layout-grip ${e?"resize":""}" ?disabled=${this._saving}
      aria-label=${(e?"调整大小 ":"移动 ")+t} title="拖动或用方向键调整"
      @pointerdown=${t=>{t.button||this._drag||!this._draft||(t.currentTarget.setPointerCapture(t.pointerId),this._drag={id:t.pointerId,x:t.clientX,y:t.clientY,rects:this._draft})}}
      @pointermove=${a}
      @pointerup=${t=>{this._drag?.id===t.pointerId&&(a(t),this.record(this._drag.rects),this._drag=void 0)}}
      @lostpointercapture=${t=>{this._drag?.id===t.pointerId&&(this._draft=this._drag.rects,this._drag=void 0)}}
      @keydown=${a=>{if(!this._draft||!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(a.key))return;a.preventDefault(),this.record(this._draft);const i=a.shiftKey?1:12;this.change(t,this._draft,"ArrowLeft"===a.key?-i:"ArrowRight"===a.key?i:0,"ArrowUp"===a.key?-i:"ArrowDown"===a.key?i:0,e)}}>${e?"↘":"✥"}</button>`}async save(t){if(this._draft&&this.editable&&this.saveLayout&&"mobile"!==this._breakpoint){this._saving=!0;try{await this.saveLayout({mode:t,view:this.view,breakpoint:this._breakpoint,width:this._width,positions:"grid"===t?{}:this._draft}),this.cancel()}finally{this._saving=!1}}}render(){const t=this.config?.hdp_config?.cards,e="home"===this.view?t?.layout:t?.layout?.views?.[this.view],a=this._breakpoint,i=!!this._draft,s=i||"freeform"===e?.mode,n="tablet"===a?e?.tablet_canvas_width:e?.canvas_width,r={};let o=0;const l=[...this.panels];if(s){for(const{key:e}of l){const i=t?.slots?.[e]?.freeform,s="mobile"===a?i?.desktop||i?.tablet:i?.[a],l=this._draft?.[e]||(s&&[s.x,s.y,s.width,s.height].every(Number.isFinite)?Hn(s,n||0,this._width):null);l&&(r[e]=l,o=Math.max(o,l.y+l.height))}"mobile"===a&&l.sort((t,e)=>{const a=r[t.key],i=r[e.key];return a&&i?Math.floor(a.y/24)-Math.floor(i.y/24)||a.x-i.x:Number(!!i)-Number(!!a)})}const d=l.filter(t=>r[t.key]&&"mobile"!==a),c=l.filter(t=>!r[t.key]||"mobile"===a),p=this.editable&&"mobile"!==a&&l.length?Vt`
      <div class="layout-tools ${i?"edit":""}">
        ${i?Vt`
          <span>${"tablet"===a?"平板":"桌面"} · 拖动左上角移动，右下角缩放</span>
          <button class="chip" ?disabled=${this._saving||!this._undo.length} @click=${()=>{this._redo.push(this._draft),this._draft=this._undo.pop()}}>撤销</button>
          <button class="chip" ?disabled=${this._saving||!this._redo.length} @click=${()=>{this._undo.push(this._draft),this._draft=this._redo.pop()}}>重做</button>
          <button class="chip" ?disabled=${this._saving} @click=${()=>this.save("grid")}>恢复网格</button>
          <button class="chip" ?disabled=${this._saving} @click=${this.cancel}>取消</button>
          <button class="chip" data-active="true" ?disabled=${this._saving} @click=${()=>this.save("freeform")}>保存布局</button>
        `:Vt`<button class="chip" @click=${this.start}>编辑${"home"===this.view?"首页":"区域"}布局</button>`}
      </div>`:qt;return Vt`
      ${i?p:qt}
      <div data-hdp-layout-mode=${s?"freeform":"grid"}>
        ${d.length?Vt`<div class="layout-free ${i?"edit":""}" style="height:${o}px">
          ${ye(d,t=>t.key,t=>{const e=r[t.key];return Vt`<div class="layout-panel" data-key=${t.key}
              style="left:${e.x}px;top:${e.y}px;width:${e.width}px;height:${e.height}px">
              <div class="layout-body" ?inert=${i}>${t.content}</div>
              ${i?[this.grip(t.key,!1),this.grip(t.key,!0)]:null}
            </div>`})}
        </div>`:null}
        <div class="bento" style=${d.length?"margin-top:14px":""}>
          ${ye(c,t=>t.key,t=>Vt`<div class="layout-panel" data-key=${t.key}>${t.content}</div>`)}
        </div>
      </div>
      ${i?qt:p}`}}Vn.properties={panels:{attribute:!1},config:{attribute:!1},view:{},editable:{type:Boolean},saveLayout:{attribute:!1},_draft:{state:!0},_width:{state:!0},_saving:{state:!0}},customElements.get("hdp-layout-canvas")||customElements.define("hdp-layout-canvas",Vn);const Wn=120,qn="hdp_v6_theme_mode",Xn=48;class Yn extends Ve{constructor(){super(),this._view="home",this._activeAreaId="",this._activeBlueprintId="",this._areaLimits={},this._drawerLimit=Wn,this._areaSearch="",this._areaStatus="all",this._drawer=null,this._drawerSearch="",this._drawerActiveOnly=!1,this._deviceSearch="",this._deviceDomain="all",this._deviceArea="all",this._deviceStatus="all",this._deviceLimit=Xn,this._themeOverride="auto",this._studioOpen=!1,this._studioInitial=null,this._settingsOpen=!1,this._fullscreen=!1,this._configOverride=null,this._boundKeyDown=t=>{"Escape"!==t.key||t.composedPath().some(t=>t instanceof HTMLDialogElement)||(this._studioOpen?(this._studioOpen=!1,t.stopPropagation()):this._settingsOpen?(this._settingsOpen=!1,t.stopPropagation()):this._drawer?(this._drawer=null,t.stopPropagation()):this._fullscreen&&(this._exitFullscreen(),t.stopPropagation()))},this._boundFullscreenChange=()=>{!document.fullscreenElement&&this._fullscreen&&this._enteredNativeFullscreen&&(this._enteredNativeFullscreen=!1,this._fullscreen=!1)},this._enteredNativeFullscreen=!1,this._scope="",this._syncing=!1,this._hadConnection=!1,this._retryDelay=5e3,this._retryDraft=async()=>{const t=this._scope;if(this.isConnected&&this.config&&this.hass&&!this._syncing&&Ys(this.hass)){this._syncing=!0,this.requestUpdate();try{await Js(this.hass,this.config)&&t===this._scope&&(this._configOverride=Ks(this.hass,this.config))}finally{this._syncing=!1,this.requestUpdate()}}};try{const t=localStorage.getItem(qn);"dark"!==t&&"light"!==t&&"auto"!==t||(this._themeOverride=t)}catch{}}_toggleFullscreen(){if(this._fullscreen)this._exitFullscreen();else{this._fullscreen=!0;try{const t=document.documentElement;if("function"==typeof t?.requestFullscreen&&!document.fullscreenElement){const e=t.requestFullscreen();e&&"function"==typeof e.then&&e.then(()=>{this._enteredNativeFullscreen=!0}).catch(()=>{this._enteredNativeFullscreen=!1})}}catch{this._enteredNativeFullscreen=!1}}}_exitFullscreen(){this._fullscreen=!1,this._enteredNativeFullscreen=!1;try{if(document.fullscreenElement&&"function"==typeof document.exitFullscreen){const t=document.exitFullscreen();t&&"function"==typeof t.catch&&t.catch(()=>{})}}catch{}}updated(){Ys(this.hass)&&this.isConnected?this._retryTimer||this._syncing||!this._hadConnection||(this._retryTimer=setTimeout(()=>{this._retryTimer=void 0,this._retryDelay=Math.min(12e4,2*this._retryDelay),this._retryDraft()},this._retryDelay)):(clearTimeout(this._retryTimer),this._retryTimer=void 0,this._retryDelay=5e3)}connectedCallback(){super.connectedCallback(),window.addEventListener("online",this._retryDraft),this.hasUpdated&&this._retryDraft(),window.addEventListener("keydown",this._boundKeyDown),document.addEventListener("fullscreenchange",this._boundFullscreenChange)}disconnectedCallback(){super.disconnectedCallback(),clearTimeout(this._retryTimer),this._retryTimer=void 0,window.removeEventListener("online",this._retryDraft),window.removeEventListener("keydown",this._boundKeyDown),document.removeEventListener("fullscreenchange",this._boundFullscreenChange)}setConfig(t){this.config=t}getCardSize(){return 12}_getEffectiveConfig(){const t=this._configOverride||this.config||{type:"custom:hass-dashboard-pro"};return this._configOverride||function(t){const e=Z(t);return e?{...t,hdp_config:e}:t}(t)}_canEdit(){return t(this.hass,this._getEffectiveConfig())}_canConfigure(){return e(this.hass,this._getEffectiveConfig())}willUpdate(t){const e=Hs(this.hass),a=!!this.hass?.callWS&&!1!==this.hass?.connected;if((t.has("config")||this._scope!==e||a&&!this._hadConnection)&&(this._scope!==e&&(clearTimeout(this._retryTimer),this._retryTimer=void 0,this._retryDelay=5e3),this._scope=e,this._configOverride=null,this.config&&e)){const t=Ks(this.hass,this.config);t!==this.config&&(this._configOverride=t),a&&Ys(this.hass)&&this._retryDraft()}this._hadConnection=a,this._settingsOpen&&!this._canConfigure()&&(this._settingsOpen=!1),this._studioOpen&&!this._canEdit()&&(this._studioOpen=!1,this._studioInitial=null)}_openStudio(t=null){this._canEdit()&&(this._studioInitial=t||{tab:"prompt"},this._studioOpen=!0)}_setThemeMode(t){this._themeOverride=t;try{localStorage.setItem(qn,t)}catch{}}_openDomain(t,e){this._drawer={kind:"domain",domain:t,label:e},this._drawerLimit=Wn,this._drawerSearch="",this._drawerActiveOnly=!1}_openArea(t,e){this._drawer=null,this._activeAreaId=t,this._areaLimits={},this._areaSearch="",this._areaStatus="all",this._view="area"}_closeDrawer(){this._drawer=null}_turnOffDrawerEntities(t){const e=this.hass;if(e?.callService)for(const a of t)a.active&&("light"!==a.domain&&"switch"!==a.domain&&"fan"!==a.domain&&"input_boolean"!==a.domain||e.callService(a.domain,"turn_off",{entity_id:a.entity_id}))}_renderTile(t,e,a=""){const i=e.entity_id,s=E(t,e),n=this.hass?.states[i];if(!n||!1===s?.enabled)return null;if("string"==typeof s?.yaml&&"password"!==n.attributes?.mode){const t=this.hass?.areas?.[ut(this.hass,i)||""]?.name,a=C("entity."+i,s,{entity:i,name:e.name,domain:e.domain,state:n.state,area:t});if(a.html)return Vt`<hdp-ai-card .hass=${this.hass} .htmlContent=${a.html}></hdp-ai-card>`}return Vt`<hdp-entity-tile .templates=${t.hdp_config?.devices?.card_templates}
      .hass=${this.hass} .entityId=${i} .areaName=${a}></hdp-entity-tile>`}_canvas(e,a,i){return Vt`<hdp-layout-canvas .config=${i} .view=${e} .panels=${a}
      .editable=${t(this.hass,i)}
      .saveLayout=${async t=>{const e=this._scope,a=await function(t,e,a){return Gs(t,e,{kind:"layout",edit:a})}(this.hass,this._getEffectiveConfig(),t);e===this._scope&&this._canEdit()&&(this._configOverride=a.nextConfig)}}></hdp-layout-canvas>`}_getCustomCards(t,e="home.custom."){const a=t.hdp_config?.cards?.slots||{},i=[];for(const[t,s]of Object.entries(a)){if(!t.startsWith(e))continue;if(!s||"object"!=typeof s||!1===s.enabled)continue;const a="string"==typeof s.yaml?s.yaml.trim():"";if(!a)continue;const n=ya(a),r=s.v6_span,o="full"===r||"half"===r?r:"auto";if(n.isHtmlProCard){if(!n.html)continue;const e="full"===o||"half"!==o&&xa(n.html);i.push({id:t,kind:"ai",title:"string"==typeof s.title?s.title:"",html:n.html,yaml:a,wide:e,spanMode:o})}else n.cardType&&i.push({id:t,kind:"ha",title:"string"==typeof s.title?s.title:"",html:"",yaml:a,wide:"full"===o,spanMode:o})}return z(i,t=>a[t.id].order,t=>t.id)}_wrapWithCardBg(t,e,a,i){const s=e.hdp_config?.cards?.slots?.[t]?.background_image_url,n=fa(s);return n?Vt`
      <div class="slot-bg-wrap" data-theme="${a}">
        <div class="slot-bg-layer" style="background-image:url('${n}');"></div>
        <div class="slot-bg-content">${i}</div>
      </div>
    `:i}_renderHomeSection(a,i,s,n,r,o,l){const d="domain"===this._drawer?.kind?this._drawer.domain:"";switch(a){case"welcome":return Vt`<div class="span-12">${this._wrapWithCardBg("home.welcome",s,n,Vt`<hdp-welcome-card .hass=${this.hass} .config=${s} .themeMode=${n}></hdp-welcome-card>`)}</div>`;case"people":{const t=this.hass?function(t,e=[]){const a=[];for(const[i,s]of Object.entries(t.states)){if(!i.startsWith("person."))continue;if(e.includes(i))continue;if(!Je(t,i))continue;const n=s.state,r=s.attributes.friendly_name||i.replace("person.","").replace(/_/g," "),o=s.attributes.entity_picture||null;a.push({entity_id:i,name:r,state:n,display:Ye(n),is_home:"home"===n,picture:o,last_changed:s.last_changed})}return a.sort((t,e)=>t.is_home!==e.is_home?t.is_home?-1:1:t.name.localeCompare(e.name)),a}(this.hass,s.hdp_config?.people?.hidden_persons||[]):[];return t.length?Vt`
          <div class="span-12 people-row">
            ${t.map(t=>{const e=fa(t.picture);return Vt`
                <div class="person-pill" data-home="${t.is_home?"true":"false"}">
                  <span class="person-avatar">${e?Vt`<img src="${e}" alt="${t.name}" />`:t.name.slice(0,1)}</span>
                  <span>${t.name}</span>
                  <span class="person-dot"></span>
                  <span style="font-size:11px;color:var(--hdp-text-muted);">${t.display}</span>
                </div>
              `})}
          </div>
        `:null}case"status_badges":return Vt`
          <div class="span-12">
            <hdp-status-pills
              .hass=${this.hass}
              .config=${s}
              .activeDomain=${d}
              @hdp-open-domain=${t=>this._openDomain(t.detail.domain,t.detail.label)}
            ></hdp-status-pills>
          </div>
        `;case"environment":return Vt`<div class="span-12">${this._wrapWithCardBg("home.environment",s,n,Vt`<hdp-env-card .hass=${this.hass} .config=${s}></hdp-env-card>`)}</div>`;case"power_usage":return Vt`
          <div class="${i}">
            ${this._wrapWithCardBg("home.power_usage",s,n,Vt`
              <hdp-power-card
                .hass=${this.hass}
                .config=${s}
                @hdp-open-area=${t=>this._openArea(t.detail.areaId,r)}
              ></hdp-power-card>
            `)}
          </div>
        `;case"summary":return Vt`
          <div class="${i}">
            ${this._wrapWithCardBg("home.summary",s,n,Vt`
              <hdp-summary-card
                .hass=${this.hass}
                .config=${s}
                @hdp-summary-click=${t=>{const e=t.detail?.target;"devices"===e||"active"===e?(this._view="devices",this._deviceDomain="all",this._deviceSearch=""):"automations"===e?(this._view="devices",this._deviceDomain="automation"):"updates"===e&&(this._view="devices",this._deviceDomain="update")}}
              ></hdp-summary-card>
            `)}
          </div>
        `;case"scene_3d":return r.length?Vt`
          <div class="span-12">
            ${this._wrapWithCardBg("home.scene_3d",s,n,Vt`
              <hdp-scene3d-card
                .hass=${this.hass}
                .config=${s}
                .themeMode=${n}
                @hdp-open-area=${t=>{const e=t.detail?.areaId;e&&this._openArea(e,r)}}
                @hdp-scene3d-save=${async t=>{const a=t.detail;if(!this._canConfigure()||!a||"object"!=typeof a)return;const i=await async function(t,a,i){if(!e(t,a))throw new Error("当前用户无权修改仪表盘");return Gs(t,a,{kind:"scene",scene:i})}(this.hass,this._getEffectiveConfig(),a);this._configOverride=i.nextConfig}}
              ></hdp-scene3d-card>
            `)}
          </div>
        `:null;case"favorites":return o.length?Vt`
          <div class="span-12 section-block">
            <div class="section-heading">
              <h2>常用设备</h2>
              <span class="hint tabular">${o.length} 项</span>
            </div>
            <div class="tile-grid">
              ${ye(o,t=>t.entity_id,t=>this._renderTile(s,t))}
            </div>
          </div>
        `:null;case"custom_ai":return l.length||t(this.hass,s)?Vt`
          <div class="span-12 section-heading">
            <h2>自定义与 AI 卡片</h2>
            ${t(this.hass,s)?Vt`<button type="button" class="new-ai-btn" @click=${()=>this._openStudio({tab:"prompt"})}>✦ 新建卡片</button>`:null}
          </div>
          ${l.length>0?null:Vt`
                <div class="span-12 card" style="padding:20px 22px;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;">
                  <span style="font-size:13px;color:var(--hdp-text-secondary);">支持粘贴 AI 生成的 HTML 卡片，或任意第三方 Lovelace 卡片 YAML（如 mini-graph-card / Bubble-Card）。</span>
                  ${t(this.hass,s)?Vt`<button type="button" class="new-ai-btn" @click=${()=>this._openStudio({tab:"prompt"})}>打开 AI 卡片工坊</button>`:null}
                </div>
              `}
        `:null;default:return null}}_customPanel(e,a){return{key:e.id,content:Vt`
      <div class="${e.wide?"span-12":"span-6"} ai-wrap">
        ${t(this.hass,a)?Vt`<button
          type="button" class="ai-edit-btn" @click=${()=>this._openStudio({slotId:e.id,title:e.title,code:"ai"===e.kind?e.html:e.yaml,spanMode:e.spanMode,tab:"edit"})}>编辑</button>`:null}
        ${"ai"===e.kind?Vt`<hdp-ai-card .hass=${this.hass} .htmlContent=${e.html} .cardTitle=${e.title}></hdp-ai-card>`:Vt`<hdp-ha-card-slot .hass=${this.hass} .yaml=${e.yaml} .cardTitle=${e.title}></hdp-ha-card-slot>`}
      </div>
    `}}_renderHome(t,e,a,i){const s=I(t,this.hass?function(t,e){const a=Z(e)?.home?.favorite_entities,i=Array.isArray(a)?a:e.favorite_entities||[],s=[],n=new Set(gt(t,it(e)).map(t=>t.entity_id));for(const e of i){const a=t.states[e];if(!a)continue;if(!n.has(e))continue;const i=e.split(".")[0],r=a.attributes.friendly_name||e.replace(`${i}.`,"").replace(/_/g," "),o=a.attributes.unit_of_measurement||null,l=a.attributes.device_class,d=W(a.state,i);let c;if("sensor"!==i&&"number"!==i||!O(e,l,o))c=o?`${a.state} ${o}`:d?"开启":"off"===a.state?"关闭":a.state;else{const t=R(a.state,o);c=isNaN(t)?o?`${a.state} ${o}`:a.state:U(t)}s.push({entity_id:e,name:r,domain:i,state:a.state,display:c,is_active:d,unit:o})}return s}(this.hass,t).filter(e=>!1!==E(t,e)?.enabled):[]),n=this._getCustomCards(t),r=new Set(t.hdp_config?.home?.hidden_sections||[]),o=z(en(t.hdp_config?.home?.section_order).filter(e=>!r.has(e)&&!1!==S(t,"home."+e)?.enabled&&(("scene_3d"!==e||!1!==t.hdp_config?.home?.scene_3d?.enabled)&&(("favorites"!==e||0!==s.length)&&("scene_3d"!==e||0!==i.length)))),e=>S(t,"home."+e)?.order,t=>t),l=t.hdp_config?.header,d=this.hass&&!1!==l?.show_weather&&!1!==S(t,"home.welcome.weather")?.enabled?Ze(this.hass,l?.weather_entity??t.weather_entity):"",c="floating"===l?.weather_layout&&o.includes("scene_3d"),p=c?"scene_3d":"welcome",h=o.includes("welcome")&&"card"===(l?.weather_layout??"card"),u=c?"floating":h?"card":"compact",m=d?Vt`<hdp-weather-card .hass=${this.hass} .entityId=${d}
      layout=${u} .motion=${!1!==l?.weather_animation}></hdp-weather-card>`:null,f=[];m&&!o.includes(p)&&f.push({key:"home.welcome.weather",content:Vt`<div class="span-12">${m}</div>`});for(let a=0;a<o.length;a++){const r=o[a],l=o[a+1],d="power_usage"===r&&"summary"===l||"summary"===r&&"power_usage"===l||"power_usage"===r&&"summary"===o[a-1]||"summary"===r&&"power_usage"===o[a-1],c="home."+r,h=S(t,c),g=h?.yaml&&C(c,h).html,b=g?Vt`<div class="span-12"><hdp-ai-card .hass=${this.hass} .htmlContent=${g}></hdp-ai-card></div>`:this._renderHomeSection(r,d?"span-6":"span-12",t,e,i,s,n);null!=b&&f.push({key:c,content:m&&r===p?Vt`<div class="span-12 weather-row" data-layout=${u}>${b}${m}</div>`:b}),"custom_ai"!==r||g||f.push(...n.map(e=>this._customPanel(e,t)))}return this._canvas("home",f,t)}_renderAreaView(e,a,i){const s=this._activeAreaId,n=i.find(t=>t.area_id===s),r=n?.area_name||this.hass?.areas?.[s]?.name||s,o=!1!==e.hdp_config?.devices?.hide_indicator_lights,l=t=>N(e,s,t),d=a.filter(t=>t.area_id===s&&!1!==S(e,l(t.domain))?.enabled&&!("light"===t.domain&&o&&Xe(t.entity_id,this.hass?.states?.[t.entity_id]))),c=d.filter(t=>"light"===t.domain&&t.active).map(t=>t.entity_id),p=this._areaSearch.trim().toLowerCase(),h=d.filter(t=>!("active"===this._areaStatus&&!t.active)&&(("unavailable"!==this._areaStatus||"unavailable"===t.state||"unknown"===t.state)&&(!p||(t.name.toLowerCase().includes(p)||t.entity_id.toLowerCase().includes(p)||sa(t.domain,t.domain).toLowerCase().includes(p))))),u=["light","cover","climate","fan","switch","media_player","vacuum","lock","camera","sensor","binary_sensor"],m=new Map;for(const t of h){const e=m.get(t.domain)||[];e.push(t),m.set(t.domain,e)}const f=Array.from(m.entries()).sort((t,e)=>{const a=u.indexOf(t[0]),i=u.indexOf(e[0]);return-1!==a||-1!==i?(-1===a?99:a)-(-1===i?99:i):e[1].length-t[1].length}),g=z(f,([t])=>S(e,l(t))?.order,([t])=>t),b=this._getCustomCards(e,`area.${s}.custom.`),v=g.map(([t,a])=>{const i=`area.${s}.domain.${t}`,n=this._areaLimits[t]??60,o=l(t),d=S(e,o),c=d?.yaml&&C(o,d,{domain:t,area:r}).html;if(c)return{key:i,content:Vt`<div class="span-12"><hdp-ai-card .hass=${this.hass} .htmlContent=${c}></hdp-ai-card></div>`};a.sort((t,e)=>Number(e.active)-Number(t.active)||t.name.localeCompare(e.name));const p=I(e,a).slice(0,n);return{key:i,content:Vt`
          <div class="span-12 section-block">
            <div class="section-heading">
              <h2>${sa(t,t)}</h2>
              <span class="hint tabular">${a.filter(t=>t.active).length} 开 / ${a.length}</span>
            </div>
            <div class="tile-grid">
              ${ye(p,t=>t.entity_id,t=>this._renderTile(e,t))}
            </div>
            ${a.length>n?Vt`
              <button type="button" class="load-more tabular"
                @click=${()=>{this._areaLimits={...this._areaLimits,[t]:n+60}}}>
                加载更多（${n} / ${a.length}）
              </button>`:null}
          </div>
        `}});return Vt`
      <section class="card" style="padding:18px 22px;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-bottom:14px;">
        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
          <button type="button" class="chip" @click=${()=>{this._view="home"}}>← 首页</button>
          <div>
            <h1 style="margin:0;font-size:22px;font-weight:750;color:var(--hdp-text);">${r}</h1>
            <div style="font-size:12.5px;color:var(--hdp-text-secondary);margin-top:2px;" class="tabular">
              ${d.filter(t=>t.active).length} 运行中 / 共 ${d.length} 项
              ${n?.temp?Vt` · 温度 ${n.temp}`:null}
              ${n?.humidity?Vt` · 湿度 ${n.humidity}`:null}
            </div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          ${c.length>0?Vt`<button type="button" class="chip" data-active="true" @click=${()=>{const t=this.hass;t?.callService?.("light","turn_off",{entity_id:c})}}>关闭本区灯光 (${c.length})</button>`:null}
          ${t(this.hass,e)?Vt`<button type="button" class="new-ai-btn" @click=${()=>this._openStudio({slotId:`area.${s}.custom.${Date.now().toString(36)}`,tab:"prompt"})}>✦ 新建本区卡片</button>`:null}
        </div>
      </section>

      <div class="card toolbar" style="flex-wrap:wrap;margin-bottom:14px;">
        <input
          type="search"
          class="search-input"
          placeholder="搜索${r}内设备…"
          .value=${this._areaSearch}
          @input=${t=>{this._areaLimits={},this._areaSearch=t.target.value}}
        />
        <div class="chip-row" style="gap:6px;">
          ${[{id:"all",label:"全部"},{id:"active",label:"运行中"},{id:"unavailable",label:"不可用"}].map(t=>Vt`
            <button type="button" class="chip" data-active="${this._areaStatus===t.id?"true":"false"}" @click=${()=>{this._areaLimits={},this._areaStatus=t.id}}>${t.label}</button>
          `)}
        </div>
      </div>

      ${this._canvas(s,[...b.map(t=>this._customPanel(t,e)),...v],e)}
    `}_renderDevices(t,e,a){e=function(t,e){const a=t.hdp_config?.cards?.slots;if(!a||!Object.keys(a).some(t=>t.startsWith("entity.")||t.startsWith("device.domain.")))return e;const i=new Map,s=[];for(const t of e)!1!==a["device.domain."+t.domain]?.enabled&&(i.has(t.domain)||i.set(t.domain,[]),i.get(t.domain).push(t),s.push(t));const n=[...i.keys()],r=z(n,t=>a["device.domain."+t]?.order,t=>t);if(r!==n)return r.flatMap(e=>I(t,i.get(e)));const o=new Map;for(const[e,a]of i)i.set(e,I(t,a));return s.map(t=>{const e=o.get(t.domain)||0;return o.set(t.domain,e+1),i.get(t.domain)[e]})}(t,e);const i=new Map;for(const t of e)i.set(t.domain,(i.get(t.domain)||0)+1);const s=Array.from(i.entries()).sort((t,e)=>e[1]-t[1]).slice(0,12),n=this._deviceSearch.trim().toLowerCase(),r=e.filter(t=>("all"===this._deviceDomain||t.domain===this._deviceDomain)&&(("all"===this._deviceArea||t.area_id===this._deviceArea)&&(!("active"===this._deviceStatus&&!t.active)&&(("unavailable"!==this._deviceStatus||"unavailable"===t.state||"unknown"===t.state)&&(!n||(t.name.toLowerCase().includes(n)||t.entity_id.toLowerCase().includes(n)||sa(t.domain,t.domain).toLowerCase().includes(n)||(t.area_name||"").toLowerCase().includes(n))))))),o=r.slice(0,this._deviceLimit);return Vt`
      <div class="card toolbar" style="flex-wrap:wrap;">
        <input
          type="search"
          class="search-input"
          placeholder="搜索设备名称、类型、实体 ID 或区域…"
          .value=${this._deviceSearch}
          @input=${t=>{this._deviceSearch=t.target.value,this._deviceLimit=Xn}}
        />
        <select
          class="search-input"
          style="flex:0 0 auto;width:auto;min-width:112px;cursor:pointer;"
          aria-label="按区域筛选"
          .value=${this._deviceArea}
          @change=${t=>{this._deviceArea=t.target.value,this._deviceLimit=Xn}}
        >
          <option value="all">全部区域</option>
          ${a.map(t=>Vt`<option value="${t.area_id}">${t.area_name}</option>`)}
        </select>
        <div class="chip-row" style="gap:6px;">
          ${[{id:"all",label:"全部"},{id:"active",label:"运行中"},{id:"unavailable",label:"不可用"}].map(t=>Vt`
            <button
              type="button"
              class="chip"
              data-active="${this._deviceStatus===t.id?"true":"false"}"
              @click=${()=>{this._deviceStatus=t.id,this._deviceLimit=Xn}}
            >${t.label}</button>
          `)}
        </div>
        <span class="section-heading" style="padding:0;">
          <span class="hint tabular">${r.length} 个匹配实体</span>
        </span>
      </div>

      <div class="chip-row">
        <button
          type="button"
          class="chip tabular"
          data-active="${"all"===this._deviceDomain?"true":"false"}"
          @click=${()=>{this._deviceDomain="all",this._deviceLimit=Xn}}
        >全部 (${e.length})</button>
        ${s.map(([t,e])=>Vt`
          <button
            type="button"
            class="chip tabular"
            data-active="${this._deviceDomain===t?"true":"false"}"
            title="${t}"
            @click=${()=>{this._deviceDomain=t,this._deviceLimit=Xn}}
          >${sa(t,t)} (${e})</button>
        `)}
      </div>

      <div class="tile-grid">
        ${ye(o,t=>t.entity_id,e=>this._renderTile(t,e,e.area_name||""))}
      </div>

      ${r.length>o.length?Vt`
            <button
              type="button"
              class="load-more tabular"
              @click=${()=>{this._deviceLimit+=Xn}}
            >加载更多 (${r.length-o.length})</button>
          `:null}
    `}_renderDrawer(t,e){if(!this._drawer)return null;const a=this._drawer,i=this._drawerSearch.trim().toLowerCase(),s=!1!==t.hdp_config?.devices?.hide_indicator_lights,n=e.filter(t=>{if("area"===a.kind)return t.area_id===a.areaId;if(a.domain.startsWith("binary_sensor.")){const e=a.domain.split(".")[1],i=this.hass?.states?.[t.entity_id]?.attributes?.device_class;return"binary_sensor"===t.domain&&i===e}return("light"!==a.domain||!s||!Xe(t.entity_id,this.hass?.states?.[t.entity_id]))&&t.domain===a.domain}),r=n.filter(t=>!(this._drawerActiveOnly&&!t.active)&&(!i||(t.name.toLowerCase().includes(i)||t.entity_id.toLowerCase().includes(i)||(t.area_name||"").toLowerCase().includes(i))));r.sort((t,e)=>Number(e.active)-Number(t.active)||t.name.localeCompare(e.name));const o=I(t,r),l=n.filter(t=>t.active&&["light","switch","fan","input_boolean"].includes(t.domain));return Vt`
      <div class="drawer-mask" @click=${t=>{t.target===t.currentTarget&&this._closeDrawer()}}>
        <section class="drawer" role="dialog" aria-modal="true" aria-label="${a.label}">
          <div class="drawer-head">
            <div>
              <h2 class="drawer-title">${a.label}</h2>
              <div class="drawer-sub tabular">
                ${n.filter(t=>t.active).length} 运行中 / 共 ${n.length} 项
              </div>
            </div>
            <div class="drawer-actions">
              ${l.length>0?Vt`
                    <button
                      type="button"
                      class="chip"
                      @click=${()=>this._turnOffDrawerEntities(l)}
                    >全关 (${l.length})${o.length<n.length||o.length>this._drawerLimit?" · 含未显示设备":""}</button>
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
              @input=${t=>{this._drawerLimit=Wn,this._drawerSearch=t.target.value}}
            />
            <button
              type="button"
              class="chip"
              data-active="${this._drawerActiveOnly?"true":"false"}"
              @click=${()=>{this._drawerLimit=Wn,this._drawerActiveOnly=!this._drawerActiveOnly}}
            >仅看开启</button>
          </div>

          <div class="drawer-scroll">
            ${ye(o.slice(0,this._drawerLimit),t=>t.entity_id,e=>this._renderTile(t,e,"domain"===a.kind?e.area_name||"":sa(e.domain,e.domain)))}
            ${o.length>this._drawerLimit?Vt`
              <button type="button" class="load-more tabular" @click=${()=>{this._drawerLimit+=Wn}}>
                加载更多（${this._drawerLimit} / ${o.length}）
              </button>`:null}
          </div>
        </section>
      </div>
    `}render(){if(!this.hass)return Vt`<div class="app"></div>`;const t=this._getEffectiveConfig(),e=Ys(this.hass),a=function(t,e,a){if("dark"===a||"light"===a)return a;const i=t?.hdp_config?.visual?.theme||t?.visual?.theme;return"dark"===i?"dark":"light"===i||"warm"===i||"forest"===i?"light":e?"dark":"light"}(t,Boolean(this.hass.themes?.darkMode),this._themeOverride),i=function(t,e){const a=e?.hdp_config?.visual||e?.visual||{},i=a.colors?.primary||("forest"===a.theme?"#10B981":"warm"===a.theme?"#D97736":"#6366F1"),s=Math.max(10,Math.min(28,Number(a.border_radius)||20)),n=oa(i,t),r=ua(e),o="compact"===r?10:"spacious"===r?20:14,l=Number.isFinite(Number(a.wallpaper_blur))?Math.max(0,Math.min(40,Number(a.wallpaper_blur))):28,d=Number.isFinite(Number(a.wallpaper_scrim))?Math.max(.25,Math.min(.92,Number(a.wallpaper_scrim))):"dark"===t?.72:.74,c=a.colors?.primary||("forest"===a.theme?"dark"===t?"#34D399":"#059669":n.primary||("dark"===t?"#6F8EFF":"#3B5BFF")),p=n.accent||("dark"===t?"#38BDF8":"#0EA5E9"),h=ha(e),u={glass:"rgba(20, 25, 37, 0.72)",classic:"rgba(22, 26, 36, 0.92)",aurora:`linear-gradient(145deg, color-mix(in srgb, ${c} 14%, rgba(20, 25, 37, 0.80)), rgba(18, 22, 34, 0.76))`,gradient:"linear-gradient(160deg, rgba(32, 39, 58, 0.88), rgba(16, 20, 30, 0.88))",soft:"rgba(24, 29, 41, 0.86)",neon:"rgba(11, 15, 25, 0.86)","soft-data":"rgba(18, 23, 33, 0.94)"},m={glass:"rgba(255, 255, 255, 0.78)",classic:"rgba(255, 255, 255, 0.96)",aurora:`linear-gradient(145deg, color-mix(in srgb, ${c} 9%, rgba(255, 255, 255, 0.88)), rgba(255, 255, 255, 0.82))`,gradient:"linear-gradient(160deg, rgba(255, 255, 255, 0.96), rgba(241, 245, 252, 0.90))",soft:"rgba(247, 249, 253, 0.95)",neon:"rgba(255, 255, 255, 0.92)","soft-data":"rgba(255, 255, 255, 0.98)"},f="neon"===h?`color-mix(in srgb, ${c} 55%, rgba(255, 255, 255, 0.12))`:"rgba(255, 255, 255, 0.09)",g="neon"===h?`color-mix(in srgb, ${c} 48%, rgba(15, 23, 42, 0.08))`:"rgba(15, 23, 42, 0.075)",b="neon"===h?`0 0 24px color-mix(in srgb, ${c} 22%, transparent), 0 12px 32px rgba(0, 0, 0, 0.36)`:"soft"===h?"0 10px 26px rgba(0, 0, 0, 0.30), inset 0 1px 0 rgba(255, 255, 255, 0.08)":"0 12px 32px rgba(0, 0, 0, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.06)",v="neon"===h?`0 0 20px color-mix(in srgb, ${c} 16%, transparent), 0 10px 28px rgba(15, 23, 42, 0.08)`:"0 10px 28px rgba(15, 23, 42, 0.07), inset 0 1px 0 rgba(255, 255, 255, 0.8)";return"dark"===t?["--hdp-mode: dark",`--hdp-primary: ${c}`,`--hdp-accent: ${p}`,`--hdp-radius: ${s}px`,`--hdp-gap: ${o}px`,`--hdp-bg-blur: ${l}px`,"--hdp-bg: #090C12",`--hdp-scrim: rgba(9, 12, 18, ${d.toFixed(2)})`,"--hdp-surface-sidebar: rgba(13, 17, 26, 0.82)",`--hdp-surface-card: ${u[h]}`,"--hdp-surface-card-strong: rgba(24, 30, 44, 0.90)","--hdp-surface-tile: rgba(255, 255, 255, 0.055)","--hdp-surface-tile-hover: rgba(255, 255, 255, 0.095)",`--hdp-border: ${f}`,"--hdp-border-strong: rgba(255, 255, 255, 0.16)","--hdp-border-specular: rgba(255, 255, 255, 0.14)","--hdp-text: #F8FAFC","--hdp-text-secondary: rgba(226, 232, 240, 0.78)","--hdp-text-muted: rgba(148, 163, 184, 0.78)",`--hdp-shadow-card: ${b}`,"--hdp-shadow-hover: 0 18px 42px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.11)","--hdp-track: rgba(255, 255, 255, 0.09)","--hdp-amber: #FBBF24","--hdp-emerald: #34D399","--hdp-sky: #38BDF8","--hdp-rose: #FB7185","--hdp-violet: #A78BFA"].join(";"):["--hdp-mode: light",`--hdp-primary: ${c}`,`--hdp-accent: ${p}`,`--hdp-radius: ${s}px`,`--hdp-gap: ${o}px`,`--hdp-bg-blur: ${l}px`,"--hdp-bg: #EEF2F7",`--hdp-scrim: rgba(240, 244, 250, ${d.toFixed(2)})`,"--hdp-surface-sidebar: rgba(255, 255, 255, 0.80)",`--hdp-surface-card: ${m[h]}`,"--hdp-surface-card-strong: rgba(255, 255, 255, 0.95)","--hdp-surface-tile: rgba(15, 23, 42, 0.04)","--hdp-surface-tile-hover: rgba(15, 23, 42, 0.075)",`--hdp-border: ${g}`,"--hdp-border-strong: rgba(15, 23, 42, 0.14)","--hdp-border-specular: rgba(255, 255, 255, 0.85)","--hdp-text: #0F172A","--hdp-text-secondary: rgba(15, 23, 42, 0.70)","--hdp-text-muted: rgba(71, 85, 105, 0.78)",`--hdp-shadow-card: ${v}`,"--hdp-shadow-hover: 0 16px 38px rgba(15, 23, 42, 0.11), inset 0 1px 0 rgba(255, 255, 255, 0.95)","--hdp-track: rgba(15, 23, 42, 0.08)","--hdp-amber: #D97706","--hdp-emerald: #059669","--hdp-sky: #0284C7","--hdp-rose: #E11D48","--hdp-violet: #7C3AED"].join(";")}(a,t),s=!1!==t.hdp_config?.visual?.show_wallpaper?fa(t.hdp_config?.dashboard?.background_image_url):null,n=gt(this.hass,it(t)).filter(e=>!1!==E(t,e)?.enabled),r=function(t){const e=new Map;for(const a of t)e.has(a.area_id)||e.set(a.area_id,[]),e.get(a.area_id).push(a);return e}(n),o=yt(this.hass,r,st(t),dt(t)),l=ha(t);return Vt`
      <div
        class="app ${this._fullscreen?"is-fullscreen":""}"
        style="${i}"
        data-theme="${a}"
        data-card-style="${l}"
        data-fullscreen="${this._fullscreen?"true":"false"}"
        @hdp-toggle-fullscreen=${()=>this._toggleFullscreen()}
      >
        ${s?Vt`<div class="backdrop-img" style="background-image:url('${s}');"></div>`:null}
        <div class="backdrop-scrim"></div>

        <div class="shell">
          <hdp-sidebar
            ?fullscreen=${this._fullscreen}
            .hass=${this.hass}
            .config=${t}
            .areas=${o}
            .blueprints=${t.hdp_config?.blueprints?.pages||[]}
            .activeView=${this._view}
            .activeAreaId=${"area"===this._view?this._activeAreaId:"area"===this._drawer?.kind?this._drawer.areaId:""}
            .activeBlueprintId=${"blueprints"===this._view?this._activeBlueprintId:""}
            .themeMode=${this._themeOverride}
            @hdp-nav=${t=>{const e=t.detail.view;this._view="devices"===e?"devices":"blueprints"===e?"blueprints":"home","blueprints"===e&&(this._activeBlueprintId=""),this._drawer=null}}
            @hdp-open-area=${t=>this._openArea(t.detail.areaId,o)}
            @hdp-open-blueprint=${t=>{this._drawer=null,this._activeBlueprintId=t.detail?.pageId||"",this._view="blueprints"}}
            @hdp-theme-mode=${t=>this._setThemeMode(t.detail.mode)}
            @hdp-open-studio=${()=>this._openStudio({tab:"prompt"})}
            @hdp-open-settings=${()=>{this._canConfigure()&&(this._settingsOpen=!0)}}
          ></hdp-sidebar>

          <main class="main">
            <div class="main-inner">
              ${e?Vt`
                <div role="status" class="section-heading">
                  <span>${e}</span>
                  <button class="chip" ?disabled=${this._syncing} @click=${this._retryDraft}>
                    ${this._syncing?"同步中…":"立即重试"}
                  </button>
                </div>`:null}
              ${"home"===this._view?this._renderHome(t,a,n,o):"area"===this._view?this._renderAreaView(t,n,o):"blueprints"===this._view?Vt`
                        <hdp-blueprints-view
                          .hass=${this.hass}
                          .config=${t}
                          .activePageId=${this._activeBlueprintId}
                          @hdp-open-blueprint=${t=>{this._activeBlueprintId=t.detail?.pageId||""}}
                          @hdp-config-changed=${t=>{this._canEdit()&&t.detail?.nextConfig&&(this._configOverride=t.detail.nextConfig)}}
                        ></hdp-blueprints-view>
                      `:this._renderDevices(t,n,o)}
            </div>
          </main>
        </div>

        ${this._fullscreen?Vt`<button type="button" class="fs-exit-pill" @click=${()=>this._exitFullscreen()}>退出全屏 · Esc</button>`:null}

        ${this._renderDrawer(t,n)}

        <hdp-ai-studio
          .hass=${this.hass}
          .config=${t}
          .open=${this._studioOpen}
          .initialCard=${this._studioInitial}
          @hdp-studio-close=${()=>{this._studioOpen=!1}}
          @hdp-config-changed=${t=>{this._canEdit()&&t.detail?.nextConfig&&(this._configOverride=t.detail.nextConfig)}}
        ></hdp-ai-studio>

        <hdp-settings-sheet
          .hass=${this.hass}
          .config=${t}
          .open=${this._settingsOpen}
          .themeMode=${this._themeOverride}
          @hdp-settings-close=${()=>{this._settingsOpen=!1}}
          @hdp-theme-mode=${t=>this._setThemeMode(t.detail.mode)}
          @hdp-config-changed=${t=>{this._canConfigure()&&t.detail?.nextConfig&&(this._configOverride=t.detail.nextConfig)}}
        ></hdp-settings-sheet>
      </div>
    `}}Yn.properties={hass:{attribute:!1},config:{attribute:!1},_view:{state:!0},_activeAreaId:{state:!0},_activeBlueprintId:{state:!0},_areaLimits:{state:!0},_drawerLimit:{state:!0},_areaSearch:{state:!0},_areaStatus:{state:!0},_drawer:{state:!0},_drawerSearch:{state:!0},_drawerActiveOnly:{state:!0},_deviceSearch:{state:!0},_deviceDomain:{state:!0},_deviceArea:{state:!0},_deviceStatus:{state:!0},_deviceLimit:{state:!0},_themeOverride:{state:!0},_studioOpen:{state:!0},_studioInitial:{state:!0},_settingsOpen:{state:!0},_fullscreen:{state:!0},_configOverride:{state:!0}},Yn.styles=[ma,Rn,Ae`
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

      .weather-row {
        position: relative;
        display: grid;
        gap: var(--hdp-gap, 14px);
        grid-template-columns: minmax(0, 1fr);
      }
      .bento .weather-row > .span-12 { grid-column: auto; min-width: 0; }
      .weather-row > hdp-weather-card { min-width: 0; }
      .weather-row[data-layout="floating"] > hdp-weather-card { order: -1; }
      @container (width > 920px) {
        .weather-row[data-layout="card"] { grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); }
        .weather-row[data-layout="floating"] > hdp-weather-card {
          position: absolute;
          left: 16px;
          bottom: 74px;
          z-index: 5;
          width: 190px;
        }
      }

      .main-inner {
        container-type: inline-size;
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
    `],customElements.get("hdp-v6-app")||customElements.define("hdp-v6-app",Yn);const Kn="hass-dashboard-pro-v6",Jn=`ll-strategy-dashboard-${Kn}`;customElements.get(Jn)||customElements.define(Jn,class extends HTMLElement{static async generate(t){return{views:[{title:t?.hdp_config?.dashboard?.name||t?.title||"首页",path:"home",icon:t?.hdp_config?.dashboard?.icon||"mdi:home",panel:!0,badges:[],cards:[{...t,type:"custom:hdp-v6-app"}]}]}}});const Gn=window;Gn.customStrategies=Gn.customStrategies||[],Gn.customStrategies.some(t=>t?.type===`custom:${Kn}`)||Gn.customStrategies.push({type:`custom:${Kn}`,strategyType:"dashboard",name:"Hass Dashboard Pro v6",description:"Dual-engine Lit shell + enhanced AI HTML device cards",documentationURL:"https://github.com/SecSunshine/hass-dashboard-pro"}),Gn.customCards=Gn.customCards||[];const Zn=[{type:"hdp-ai-card",name:"HDP AI HTML Card",description:"Isolated AI-generated HTML device card with live entity/bar bindings"},{type:"hdp-scene3d-card",name:"HDP 3D Smart Home",description:"Interactive WebGL2 3D floorplan with real-time solar lighting"},{type:"hdp-welcome-card",name:"HDP Welcome Hero",description:"Sun-phase welcome banner with clock, power & lights-off pill"},{type:"hdp-env-card",name:"HDP Environment KPIs",description:"Indoor temperature, humidity, alarm and active automations"},{type:"hdp-power-card",name:"HDP House Power",description:"Live per-room wattage leaderboard and total consumption"},{type:"hdp-summary-card",name:"HDP System Overview",description:"Balanced 3x2 grid of entities, devices, areas, active, updates & automations"},{type:"hdp-entity-tile",name:"HDP Quick Entity Tile",description:"Tactile tile with inline light/cover/fan/volume sliders and climate steppers"}];for(const t of Zn)Gn.customCards.some(e=>e?.type===t.type)||Gn.customCards.push(t);console.info(`%cHass Dashboard Pro %cv${on} %cDual-Engine loaded`,"color: #5B7CFA; font-weight: bold;","color: #94A3B8;","color: #34D399;");
