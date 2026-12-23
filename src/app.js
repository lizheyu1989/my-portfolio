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

  // three-global:three
  var require_three = __commonJS({
    "three-global:three"(exports, module) {
      module.exports = window.THREE;
    }
  });

  // ../栖页_湖心岛的一天/src/main.js
  var THREE10 = __toESM(require_three());

  // ../栖页_湖心岛的一天/src/util.js
  var THREE = __toESM(require_three());
  var TAU = Math.PI * 2;
  var clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  var lerp = (a, b, t) => a + (b - a) * t;
  var smooth = (t) => t * t * (3 - 2 * t);
  var rand = (a, b) => a + Math.random() * (b - a);
  var pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  var FAST = /[?&]fast=1/.test(location.search);
  var matCache = /* @__PURE__ */ new Map();
  function mat(color, opt) {
    const key = color + "|" + JSON.stringify(opt || {});
    if (matCache.has(key)) return matCache.get(key);
    const m = new THREE.MeshStandardMaterial(Object.assign(
      { color, roughness: 0.92, metalness: 0, flatShading: true },
      opt || {}
    ));
    matCache.set(key, m);
    return m;
  }
  function mesh(geo, material, x = 0, y = 0, z = 0) {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }
  var M = (c, opt) => typeof c === "string" ? mat(c, opt) : c;
  var box = (w, h, d, c, x, y, z, opt) => mesh(new THREE.BoxGeometry(w, h, d), M(c, opt), x, y, z);
  var cyl = (rt, rb, h, c, x, y, z, seg = 10, opt) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), M(c, opt), x, y, z);
  var sph = (r, c, x, y, z, ws = 12, hs2 = 10, opt) => mesh(new THREE.SphereGeometry(r, ws, hs2), M(c, opt), x, y, z);
  var cone = (r, h, c, x, y, z, seg = 8, opt) => mesh(new THREE.ConeGeometry(r, h, seg), M(c, opt), x, y, z);
  function canvasTex(w, h, draw) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }
  function textTex(text, o = {}) {
    const w = o.w || 512, h = o.h || 128;
    const t = canvasTex(w, h, (g) => {
      g.fillStyle = o.bg || "#fbf3e4";
      g.fillRect(0, 0, w, h);
      if (o.border) {
        g.strokeStyle = o.border;
        g.lineWidth = 8;
        g.strokeRect(8, 8, w - 16, h - 16);
      }
      g.fillStyle = o.color || "#5b4636";
      g.font = o.font || "bold " + Math.round(h * 0.5) + 'px "Microsoft YaHei","PingFang SC",sans-serif';
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(text, w / 2, h / 2 + 4);
    });
    return t;
  }
  function ribbonGeo(pts, width, y = 0) {
    const pos = [], idx = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      let dx = b[0] - a[0], dz = b[1] - a[1];
      const l = Math.hypot(dx, dz) || 1;
      dx /= l;
      dz /= l;
      const nx = -dz, nz = dx;
      const w = (typeof width === "function" ? width(i / (pts.length - 1)) : width) / 2;
      pos.push(p[0] + nx * w, y, p[1] + nz * w, p[0] - nx * w, y, p[1] - nz * w);
      if (i > 0) {
        const k = i * 2;
        idx.push(k - 2, k, k - 1, k - 1, k, k + 1);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }
  function resample(pts, step) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, z0] = pts[i], [x1, z1] = pts[i + 1];
      const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / step));
      for (let k = 0; k < n; k++) out.push([lerp(x0, x1, k / n), lerp(z0, z1, k / n)]);
    }
    out.push(pts[pts.length - 1]);
    return out;
  }
  function polyShape(pts) {
    const s = new THREE.Shape();
    pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]));
    s.closePath();
    return s;
  }
  function heartTex() {
    return canvasTex(64, 64, (g) => {
      g.clearRect(0, 0, 64, 64);
      g.fillStyle = "#f08a7a";
      g.beginPath();
      g.moveTo(32, 54);
      g.bezierCurveTo(6, 34, 10, 12, 32, 24);
      g.bezierCurveTo(54, 12, 58, 34, 32, 54);
      g.fill();
    });
  }

  // ../栖页_湖心岛的一天/src/geo.js
  var Y = { f1: 1.2, f2: 3.92, f3: 6.64, roof: 9.36 };
  var BX = 8;
  var BZ = 4;
  /* 每层自己的轮廓：二层向南、东、西外挑，三层向西悬挑并整体收进——恢复原方案的错位 */
  var LVX0 = [-8, -8.4, -8.9], LVX1 = [8, 8.4, 8], LVZ1 = [4, 4.9, 4.3];
  var ISLE_RX = 13.4;
  var ISLE_RZ = 10.4;
  const slideEntryZ=-6.29,slideExitZ=-4.88,slideMouthX=9.1;
  const slidePlan=new THREE.CatmullRomCurve3([
    [9.1,-6.29],[9.92,-6.29],[10.8,-7.03],[11.87,-7.54],[12.99,-7.05],
    [13.57,-5.63],[13.11,-4.16],[11.87,-3.66],[10.77,-4.08],[9.94,-4.88],[9.1,-4.88]
  ].map(([x,z])=>new THREE.Vector3(x,0,z)));
  const SLIDE_LEN=slidePlan.getLength();
  function slidePoint(seg,u){
    const p=slidePlan.getPointAt(u);
    const tangent=slidePlan.getTangentAt(u);
    const top=seg==="A"?Y.f3:Y.f2;
    return [p.x,top-2.72*u*u*(3-2*u),p.z,Math.atan2(tangent.x,tangent.z)];
  }

  var rect = (x0, x1, z0, z1) => ({ x0, x1, z0, z1 });
  var REGIONS = {
    bank: { name: "\u5317\u5CB8\u6865\u5934", y: 1.2, inside: (x, z) => z < -33.4 && z > -54 && Math.abs(x) < 40 },
    bridge: { name: "\u6B65\u884C\u6865", y: 1.2, inside: (x, z) => Math.abs(x + 5) < 0.72 && z >= -34.2 && z <= -6.9 },
    isle: { name: "\u6E56\u5FC3\u5C9B \xB7 \u5C9B\u9762", y: 0, inside: (x, z) => x * x / (ISLE_RX * ISLE_RX) + z * z / (ISLE_RZ * ISLE_RZ) < 1 },
    deck1: { name: "\u9996\u5C42\u5E73\u53F0 \xB10.000", y: 1.2, inside: (x, z) => x > -7.9 && x < 7.3 && z > -7.05 && z < -4.5 },
    deck2: {
      name: "\u4E8C\u5C42\u5E73\u53F0 +2.720",
      y: 3.92,
      inside: (x, z) => x > -7.9 && x < 7.3 && z > -7.05 && z < -4.5 || x >= 4.4 && x < 6.2 && z >= -9.6 && z < -6.9
    },
    deck3: {
      name: "\u4E09\u5C42\u5E73\u53F0 +5.440",
      y: 6.64,
      inside: (x, z) => x > -7.9 && x < 7.3 && z > -7.05 && z < -4.5 || x >= -2.2 && x <= -1 && z >= -9.6 && z < -6.9
    },
    in1: { name: "\u9996\u5C42 \xB7 \u81EA\u4E60\u9605\u89C8", y: 1.2, indoor: true, inside: (x, z) => x > -7.2 && x < 7.3 && Math.abs(z) < 3.4 },
    in2: { name: "\u4E8C\u5C42 \xB7 \u684C\u6E38\u624B\u5DE5", y: 3.92, indoor: true, inside: (x, z) => x > -7 && x < 7.1 && z > -3.4 && z < 4.3 },
    in3: { name: "\u4E09\u5C42 \xB7 \u9633\u5149\u623F", y: 6.64, indoor: true, inside: (x, z) => x > -8.3 && x < 7.2 && z > -3.4 && z < 3.7 }
  };
  // 门洞宽 1.5 米，碰撞宽度为角色留出余量。
  for(const level of [1,2,3]){
    const deck=REGIONS["deck"+level],room=REGIONS["in"+level],doorX=level===1?-5:0;
    const deckInside=deck.inside,roomInside=room.inside;
    const door=(x)=>Math.abs(x-doorX)<.59;
    deck.inside=(x,z)=>deckInside(x,z)||(door(x)&&z>-4.60&&z<=-4.16)
      ||(x>=7.2 && x<8.94 && z>-6.70 && z<-4.47);
    room.inside=(x,z)=>roomInside(x,z)||(x>-7.15&&x<7.12&&z>-3.67&&z<-.2)||(door(x)&&z>-4.25&&z<-3.34);
  }
  var WALK_ADJ = {
    bank: ["bridge"],
    bridge: ["bank", "deck1"],
    deck1: ["bridge","in1"],
    deck2: ["in2"],
    deck3: ["in3"],
    isle: [],
    in1: ["deck1"],
    in2: ["deck2"],
    in3: ["deck3"]
  };
  var TREES_ISLE = [
    [-12.8, 0.8, 1, "round"],
    [-11.2, 6.6, 1.05, "pine"],
    [-6.5, 8.6, 0.95, "round"],
    [-1.5, 9.4, 1, "warm"],
    [3.5, 9, 1.1, "pine"],
    [7.5, 7.6, 0.9, "round"],
    [12.6, -1.8, 1, "pine"],
    [-12.9, -2.6, 0.9, "rose"]
  ];
  var TREES_BANK = (() => {
    const out = [];
    let seed = 11;
    const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 34; i++) {
      const x = -48 + rnd() * 96, z = -40.5 - rnd() * 17;
      if (Math.abs(x + 5) < 4.2) continue;
      const k = rnd();
      out.push([x, z, 0.95 + rnd() * 0.65, k < 0.5 ? "pine" : k < 0.68 ? "warm" : "round"]);
    }
    return out;
  })();
  var ISLE_PATH = [[-10.9, -5.5], [-12, -1.5], [-11, 3], [-8, 6.2], [-3, 7.6], [2, 7.4], [7, 6.2], [10.2, 4.9], [11.4, 3.6]];
  var OBST = {
    bank: TREES_BANK.map(t=>({x:t[0],z:t[1],r:.45})).concat([
      rect(-9.65,-7.53,-37.71,-37.13),
      {x:-3.1,z:-33.25,r:.10},
      ...[-13,3.2,19].map((x,i)=>({x,z:[-36.6,-36.9,-36.4][i],r:.09}))
    ]),
    bridge: [],
    deck1: [],
    deck2: [rect(-7.93,4.31,-7.065,-7.00),rect(6.23,7.93,-7.065,-7.00)],
    deck3: [rect(-7.93,-2.25,-7.065,-7.00),rect(-.96,7.93,-7.065,-7.00)],
    isle: [
      rect(-1.15, 1.15, 7.9, 8.6),
      // 湖边长椅
      rect(-8.4, 8.4, -4.4, 4.4),
      // 驿站主体（首层架空，柱脚与围栏之间不穿行）
      rect(-10.5, -8.4, -6.3, -4.7),
      // 桥头踏步
      rect(7.70,9.12,-6.94,-4.22)
      // 低层平台下方净高不足。
    ].concat(TREES_ISLE.map((t) => ({ x: t[0], z: t[1], r: 0.45 }))),
    in1: [
      rect(-2.15,1.75,-2.18,-.43),
      // 共读桌
      rect(-7.2, 7.2, 2.2, 3.6),
      // 南窗自习位
      rect(1.1, 7.7, -3.8, -3.25),
      // 北侧矮书架
      rect(-7.8, -7.15, -3.8, -2),
      // 西北角高书架
      { x: 3.2, z: -2.4, r: 0.45 }
      // 林学姐
    ],
    in2: [
      rect(-4.78,-2.42,-1.19,1.28),
      // 桌游桌 + 小禾
      rect(2.15, 5.05, -0.55, 1.35),
      // 手工桌
      rect(7.2, 7.8, 1.7, 3.7),
      // 展示架
      rect(-7.8, -7.1, -3.8, -1.8),
      // 桌游架
      rect(-7.8, -7.1, 1.8, 3.8),
      { x: 4.3, z: -2.1, r: 0.62 },
      { x: 3.28, z: -2.1, r: 0.2 },
      { x: 3.985, z: -1.13, r: 0.2 },
      { x: 5.125, z: -1.5, r: 0.2 },
      { x: 5.125, z: -2.7, r: 0.2 },
      { x: 3.985, z: -3.07, r: 0.2 },
      rect(-6.2, -5.6, 2.2, 2.8),
      { x: -5.25, z: 2.5, r: 0.28 },
      { x: -4.0, z: 2.5, r: 0.28 }
    ],
    in3: [
      rect(-5.1, -3.6, -1, 1.6),
      // 西窗沙发
      rect(-2.9, -0.3, 2, 3.4),
      // 南窗沙发
      rect(-7.8, -6.8, -3.4, -1.4),
      // 西窗书桌
      { x: 6.2, z: -1.6, r: 0.45 },
      // 阿远
      { x: -3.3, z: -1.7, r: 0.3 },
      { x: 5.5, z: -1.0, r: 0.3 },
      { x: 5.5, z: 0, r: 0.3 },
      { x: 5.5, z: 1.0, r: 0.3 },
      { x: 4.3, z: -0.5, r: 0.3 },
      { x: 4.3, z: 0.5, r: 0.3 }
      // 落地灯
    ]
  };
  for(const u of [.14,.37,.56,.76,.89]){
    const [x,y,z,yaw]=slidePoint("A",u);
    OBST.isle.push({x:x+Math.cos(yaw)*.68,z:z-Math.sin(yaw)*.68,r:.083});
  }
  for(let i=0;i<=30;i++){
    const [x,y,z]=slidePoint("B",i/30);
    if(y<2.28) OBST.isle.push({x,z,r:.56});
  }
  function blocked(region, x, z) {
    const list = OBST[region];
    if (!list) return false;
    for (let i = 0; i < list.length; i++) {
      const o = list[i];
      if (o.r !== void 0) {
        if (Math.hypot(x - o.x, z - o.z) < o.r + 0.22) return true;
      } else {
        const edgeX=clamp(x,o.x0,o.x1),edgeZ=clamp(z,o.z0,o.z1);
        if(Math.hypot(x-edgeX,z-edgeZ)<.18) return true;
      }
    }
    return false;
  }
  function regionAt(x, z, cur) {
    if (REGIONS[cur].inside(x, z)) return cur;
    const adj = WALK_ADJ[cur] || [];
    for (let i = 0; i < adj.length; i++) if (REGIONS[adj[i]].inside(x, z)) return adj[i];
    return null;
  }
  var RAILS = {
    stair12: {
      kind: "stair",
      a: { r: "deck1", p: [-1, -6.7] },
      b: { r: "deck2", p: [5.3, -7.6], triggerRadius: 0.2 },
      pts: [[-1, -6.7, 1.2], [-1, -7.6, 1.2], [4.4, -7.6, 3.92], [5.3, -7.6, 3.92]],
      speed: 1.7
    },
    stair23: {
      kind: "stair",
      a: { r: "deck2", p: [5.3, -9] },
      b: { r: "deck3", p: [-1.6, -9] },
      pts: [[5.3, -9, 3.92], [4.4, -9, 3.92], [-1, -9, 6.64], [-1.6, -9, 6.64]],
      speed: 1.7
    },
    steps: {
      kind: "stair",
      a: { r: "isle", p: [-10.9, -5.5] },
      b: { r: "deck1", p: [-7.5, -5.5] },
      pts: [[-10.9, -5.5, 0], [-10.6, -5.5, 0], [-8, -5.5, 1.2], [-7.5, -5.5, 1.2]],
      speed: 1.4
    },
    slideA: {kind:"slide",seg:"A",a:{r:"deck3",p:[8.65,slideEntryZ]},b:{r:"deck2",p:[8.53,slideExitZ]}},
    slideB: {kind:"slide",seg:"B",a:{r:"deck2",p:[8.65,slideEntryZ]},b:{r:"deck1",p:[8.53,slideExitZ]}}
  };
  var DOORS = {
    in1: { from: "deck1", out: [-5, -5.3], inn: [-5, -2.2] },
    in2: { from: "deck2", out: [0, -5.3], inn: [0, -2.2] },
    in3: { from: "deck3", out: [0, -5.3], inn: [0, -2.2] }
  };
  var EDGES = [
    { a: "bank", b: "bridge", type: "walk", pa: [-5, -33.9], pb: [-5, -33] },
    { a: "bridge", b: "deck1", type: "walk", pa: [-5, -7.4], pb: [-5, -6.6] },
    { a: "deck1", b: "deck2", type: "rail", rail: "stair12" },
    { a: "deck2", b: "deck3", type: "rail", rail: "stair23" },
    { a: "isle", b: "deck1", type: "rail", rail: "steps" },
    { a: "deck1", b: "in1", type: "door", door: "in1" },
    { a: "deck2", b: "in2", type: "door", door: "in2" },
    { a: "deck3", b: "in3", type: "door", door: "in3" }
  ];
  function planRoute(from, to) {
    if (from === to) return [];
    const prev = { [from]: null };
    const q = [from];
    while (q.length) {
      const r2 = q.shift();
      if (r2 === to) break;
      EDGES.forEach((e) => {
        if (e.a === r2 && !(e.b in prev)) {
          prev[e.b] = { from: r2, e, fwd: true };
          q.push(e.b);
        }
        if (e.b === r2 && !e.oneway && !(e.a in prev)) {
          prev[e.a] = { from: r2, e, fwd: false };
          q.push(e.a);
        }
      });
    }
    if (!(to in prev)) return null;
    const legs = [];
    let r = to;
    while (prev[r]) {
      const p = prev[r];
      legs.unshift({ e: p.e, fwd: p.fwd });
      r = p.from;
    }
    return legs;
  }
  // 每段步行可单独绕过树木、家具和扶栏；楼层间仍按实地连接走。
  function canWalk(region,x,z) {
    return REGIONS[region].inside(x,z) && !blocked(region,x,z);
  }
  function clearWalk(region,a,b,people=[]) {
    const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.20));
    for(let i=0;i<=n;i++){
      const x=lerp(a[0],b[0],i/n),z=lerp(a[1],b[1],i/n);
      if(!canWalk(region,x,z)||people.some(p=>Math.hypot(x-p.x,z-p.z)<p.radius)) return false;
    }
    return true;
  }
  function localWalk(region,from,to,people=[]) {
    if(clearWalk(region,from,to,people)) return [to];
    if(!canWalk(region,...to)) return [];
    const cell=region==="bridge"?.29:.42;
    const key=(x,z)=>x+","+z;
    const point=node=>[from[0]+node.x*cell,from[1]+node.z*cell];
    const dist=(node)=>Math.hypot(to[0]-from[0]-node.x*cell,to[1]-from[1]-node.z*cell);
    const start={x:0,z:0,cost:0,parent:null};
    start.score=dist(start);
    const open=[start], costs=new Map([[key(0,0),0]]);
    for(let n=0;n<4200 && open.length;n++) {
      let index=0;
      for(let i=1;i<open.length;i++) if(open[i].score<open[index].score) index=i;
      const [node]=open.splice(index,1);
      if(node.cost!==costs.get(key(node.x,node.z))) continue;
      const p=point(node);
      if(dist(node)<.88 && clearWalk(region,p,to,people)){
        const steps=[to];
        for(let next=node;next.parent;next=next.parent) steps.unshift(point(next));
        const simple=[];
        let origin=from;
        for(let i=0;i<steps.length;){
          let end=i;
          while(end+1<steps.length && clearWalk(region,origin,steps[end+1],people)) end++;
          origin=steps[end];
          simple.push(origin);
          i=end+1;
        }
        return simple;
      }
      for(const dx of [-1,0,1]) for(const dz of [-1,0,1]){
        if(!dx&&!dz) continue;
        const x=node.x+dx,z=node.z+dz,k=key(x,z);
        const cost=node.cost+Math.hypot(dx,dz)*cell;
        if(cost>=(costs.get(k)??Infinity)) continue;
        const next={x,z,cost,parent:node};
        if(!clearWalk(region,p,point(next),people)) continue;
        costs.set(k,cost);
        next.score=cost+dist(next);
        open.push(next);
      }
    }
    return [];
  }


  // ../栖页_湖心岛的一天/src/state.js
  var KEY_BM = "qiye.bookmarks.v1";
  var KEY_CRAFT = "qiye.crafts.v1";
  var S = {
    mode: "title",
    // title | play | ending
    time: 17 * 60 + 40,
    // 分钟
    region: "bank",
    items: {},
    flags: {},
    crafts: { crane: 0, star: 0 },
    cookies: 0
    // 喂小动物用的小饼干
  };
  var ITEM = {
    book: { name: "\u6CA1\u8BFB\u5B8C\u7684\u4E66", ch: "\u4E66", cls: "" },
    note: { name: "\u7B2C 52 \u9875\u7684\u7EB8\u6761", ch: "\u7EB8", cls: "b" },
    ticket: { name: "\u653E\u6620\u7968\u6839", ch: "\u7968", cls: "g" },
    blank: { name: "\u7A7A\u767D\u4E66\u7B7E", ch: "\u7B7E", cls: "b" },
    mine: { name: "\u6211\u7559\u7684\u4E66\u7B7E", ch: "\u7559", cls: "g" },
    crane: { name: "\u7EB8\u9E64", ch: "\u9E64", cls: "" },
    star: { name: "\u7EB8\u661F\u661F", ch: "\u661F", cls: "" },
    oldmark: { name: "\u65E7\u4E66\u7B7E", ch: "\u65E7", cls: "b" },
    cookie: { name: "\u5C0F\u997C\u5E72", ch: "\u997C", cls: "g" }
  };
  function resetState() {
    S.mode = "play";
    S.time = 17 * 60 + 40;
    S.region = "bank";
    S.items = { book: true };
    S.flags = {};
    S.cookies = 0;
  }
  var has = (id) => !!S.items[id];
  function goalText() {
    if(S.flags.lamp) return "浅沟边的灯已经亮了，想逛可以再转一圈。";
    if(!S.flags.returned) return "你带着一本要还的书。想还的时候，去首层共读桌。";
    return "书放回去了。可以找地方坐坐，或去浅沟边点灯。";
  }
  var BOOKS = [
    {
      id: "house",
      title: "\u300A\u6E56\u8FB9\u7684\u623F\u5B50\u300B",
      color: "#c96f4a",
      sub: "\u5171\u8BFB\u684C \xB7 \u7B2C 52 \u9875\u8D77",
      pages: [
        { no: 52, text: "\u623F\u5B50\u662F\u65E7\u7684\uFF0C\u5899\u76AE\u5265\u843D\u4E86\u4E00\u5C0F\u5757\uFF0C\u9732\u51FA\u91CC\u9762\u7684\u9752\u7816\u3002\n\n\u5C4B\u91CC\u7684\u90A3\u5F20\u684C\u5B50\u6B63\u5BF9\u7740\u7A97\u3002\u7A97\u671D\u5357\uFF0C\u7A97\u53F0\u4E0A\u6446\u7740\u4E00\u53EA\u642A\u74F7\u7F38\uFF0C\u7F38\u91CC\u63D2\u7740\u4E0D\u77E5\u8C01\u6298\u7684\u7EB8\u8239\u3002\n\n\u642C\u6765\u7684\u7B2C\u4E00\u5929\uFF0C\u5C4B\u91CC\u7684\u4EBA\u6CA1\u987E\u4E0A\u6536\u62FE\u884C\u674E\uFF0C\u5148\u628A\u7A97\u64E6\u4E86\u4E09\u904D\u3002" },
        { no: 53, text: "\u623F\u5B50\u91CC\u7684\u4EBA\u8BF4\uFF0C\u7A97\u671D\u5357\u5F00\uFF0C\u662F\u4E3A\u4E86\u8BA9\u5149\u81EA\u5DF1\u8D70\u8FDB\u6765\u3002\n\n\u65E9\u4E0A\uFF0C\u5149\u5148\u843D\u5728\u95E8\u69DB\u4E0A\uFF1B\u4E2D\u5348\uFF0C\u632A\u5230\u684C\u89D2\uFF1B\u508D\u665A\uFF0C\u94FA\u6EE1\u534A\u5F20\u5730\u677F\uFF0C\u50CF\u8C01\u628A\u4E00\u6574\u6761\u6CB3\u7684\u6C34\u90FD\u5012\u8FDB\u4E86\u5C4B\u91CC\u3002\n\n\u300C\u5149\u6765\u4E86\uFF0C\u5C31\u4E0D\u5FC5\u70B9\u706F\u3002\u300D" },
        { no: 54, text: "\u540E\u6765\u623F\u5B50\u91CC\u4F4F\u8FC7\u5F88\u591A\u4EBA\u3002\u6BCF\u4E00\u4E2A\u4F4F\u8FDB\u6765\u7684\u4EBA\uFF0C\u90FD\u4F1A\u5728\u7A97\u524D\u5750\u4E00\u4F1A\u513F\u3002\n\n\u6709\u7684\u5750\u5F97\u4E45\uFF0C\u6709\u7684\u5750\u5F97\u77ED\u3002\u8D70\u7684\u65F6\u5019\uFF0C\u8C01\u4E5F\u6CA1\u628A\u7A97\u5173\u4E0A\u3002\n\n\u2014\u2014\u53CD\u6B63\u4E0B\u4E00\u4E2A\u6765\u7684\u4EBA\uFF0C\u4E5F\u559C\u6B22\u671D\u5357\u7684\u7A97\u3002" }
      ]
    },
    {
      id: "plants",
      title: "\u300A\u96E8\u5929\u7684\u690D\u7269\u56FE\u9274\u300B",
      color: "#6f9f7a",
      sub: "\u5171\u8BFB\u684C \xB7 \u5C9B\u4E0A\u7684\u8349\u6728",
      pages: [
        { no: 12, text: "\u9E22\u5C3E\n\n\u53F6\u50CF\u4E00\u628A\u628A\u6CA1\u6253\u5F00\u7684\u4F1E\u3002\n\u96E8\u843D\u4E0B\u6765\uFF0C\u5148\u5728\u53F6\u9762\u4E0A\u6EDA\u6210\u4E00\u9897\u4E00\u9897\u7684\u73E0\u5B50\uFF0C\u518D\u987A\u7740\u53F6\u5C16\u6EF4\u8FDB\u571F\u91CC\u3002\n\u5B83\u4E0D\u6015\u6E7F\u811A\uFF0C\u6D45\u6C9F\u8FB9\u4E0A\u957F\u5F97\u6700\u597D\u3002" },
        { no: 13, text: "\u83D6\u84B2\n\n\u957F\u5728\u6C34\u8FB9\uFF0C\u53F6\u5B50\u53C8\u76F4\u53C8\u786C\uFF0C\u50CF\u4E00\u6392\u6CA1\u5199\u5B8C\u7684\u7AD6\u6392\u5B57\u3002\n\u98CE\u4E00\u5439\u5C31\u6C99\u6C99\u5730\u54CD\u3002\n\u636E\u8BF4\u653E\u5728\u7A97\u53F0\u4E0A\uFF0C\u591C\u91CC\u4F1A\u66FF\u4F60\u628A\u96E8\u58F0\u542C\u8FDB\u53BB\u3002" },
        { no: 14, text: "\u82D4\n\n\u4E0D\u4E89\u9633\u5149\uFF0C\u4E5F\u4E0D\u4E89\u9AD8\u5EA6\u3002\n\u77F3\u7F1D\u3001\u6811\u6839\u3001\u53F0\u9636\u7684\u80CC\u9762\uFF0C\u54EA\u91CC\u6F6E\u5C31\u4F4F\u5728\u54EA\u91CC\u3002\n\u4E0B\u96E8\u5929\u662F\u5B83\u7684\u8282\u65E5\u2014\u2014\u6574\u5EA7\u5C9B\u90FD\u662F\u5B83\u7684\u3002" }
      ]
    },
    {
      id: "bike",
      title: "\u300A\u665A\u98CE\u4E0E\u81EA\u884C\u8F66\u300B",
      color: "#5b7fa6",
      sub: "\u5171\u8BFB\u684C \xB7 \u7ED5\u6E56\u4E00\u5708",
      pages: [
        { no: 7, text: "\u7ED5\u6E56\u4E00\u5708\u662F\u56DB\u5341\u5206\u949F\u3002\n\n\u4ECE\u5317\u5CB8\u51FA\u53D1\uFF0C\u5148\u8FC7\u90A3\u5EA7\u7A84\u7A84\u7684\u6728\u6865\u3002\u6865\u9762\u53EA\u5BB9\u4E00\u4E2A\u4EBA\u63A8\u8F66\u8D70\u8FC7\uFF0C\u6240\u4EE5\u5230\u4E86\u6865\u5934\uFF0C\u5927\u5BB6\u90FD\u4F1A\u505C\u4E0B\u6765\u7B49\u4E00\u7B49\u3002" },
        { no: 8, text: "\u6E56\u5FC3\u7684\u5C9B\u5F88\u5C0F\uFF0C\u7ED5\u4E00\u5708\u53EA\u8981\u4E94\u5206\u949F\u3002\n\n\u5C9B\u4E0A\u6709\u4E00\u5EA7\u4E09\u5C42\u7684\u9A7F\u7AD9\u3002\u9996\u5C42\u6709\u4EBA\u81EA\u4E60\uFF0C\u4E8C\u5C42\u6709\u4EBA\u4E0B\u68CB\uFF0C\u4E09\u5C42\u6709\u4EBA\u5750\u5728\u7A97\u8FB9\u6652\u592A\u9633\u3002\n\u8C01\u4E5F\u4E0D\u8BA4\u8BC6\u8C01\uFF0C\u53EF\u8C01\u4E5F\u4E0D\u89C9\u5F97\u5435\u3002" },
        { no: 9, text: "\u9A91\u5230\u4E1C\u8FB9\u7684\u65F6\u5019\uFF0C\u5929\u5F00\u59CB\u6697\u3002\n\n\u540E\u89C6\u955C\u91CC\uFF0C\u665A\u971E\u628A\u6E56\u6C34\u70E7\u6210\u4E86\u4E00\u6761\u91D1\u7EBF\u3002\n\u4F60\u5FFD\u7136\u60F3\uFF1A\u660E\u5929\u8FD8\u8981\u518D\u6765\u4E00\u5708\u3002" }
      ]
    }
  ];
  var NOTE_TEXT = "\u8BFB\u5230\u8FD9\u91CC\u7684\u4F60\uFF0C\u8F9B\u82E6\u4E86\u3002\n\u540E\u9762\u7B2C 53 \u9875\u8BB2\u7684\u662F\u2014\u2014\u623F\u5B50\u91CC\u7684\u4EBA\u628A\u7A97\u671D\u5357\u5F00\u3002\n\u6162\u6162\u8BFB\uFF0C\u4E0D\u7740\u6025\u3002\n\u2014\u2014 \u4E00\u4E2A\u4E5F\u6CA1\u8BFB\u5B8C\u7684\u4EBA";
  var MARK_COLORS = ["#e8a87c", "#7fae8b", "#6f9fb5", "#e6c15a", "#c98bb0"];
  var SEEDS = [
    { book: "house", name: "\u4E00\u4E2A\u4E5F\u6CA1\u8BFB\u5B8C\u7684\u4EBA", text: "\u8BFB\u5230\u8FD9\u91CC\u7684\u4F60\uFF0C\u8F9B\u82E6\u4E86\u3002\u6162\u6162\u8BFB\uFF0C\u4E0D\u7740\u6025\u3002", date: "2026-11-28", color: "#e8a87c" },
    { book: "house", name: "\u963F\u8FDC", text: "\u7B2C 53 \u9875\u5199\u7684\u662F\u623F\u5B50\u91CC\u7684\u4EBA\u628A\u7A97\u671D\u5357\u5F00\u3002", date: "2026-12-01", color: "#7fae8b" },
    { book: "house", name: "\u6797", text: "\u4ECA\u5929\u6709\u4EBA\u5728\u8FD9\u91CC\u5750\u4E86\u4E00\u6574\u4E2A\u4E0B\u5348\u3002", date: "2026-12-05", color: "#6f9fb5" },
    { book: "plants", name: "\u5C0F\u79BE", text: "\u6D45\u6C9F\u8FB9\u7684\u9E22\u5C3E\u53C8\u957F\u9AD8\u4E86\u4E00\u622A\u3002", date: "2026-11-30", color: "#7fae8b" },
    { book: "plants", name: "\u8DEF\u8FC7\u7684", text: "\u539F\u6765\u83D6\u84B2\u4F1A\u542C\u96E8\u3002", date: "2026-12-03", color: "#e8a87c" },
    { book: "bike", name: "\u9A91\u8F66\u7684\u4EBA", text: "\u7ED5\u6E56\u4E00\u5708\u56DB\u5341\u5206\u949F\uFF0C\u6211\u9A91\u4E86\u4E94\u5341\u5206\u949F\u3002", date: "2026-12-02", color: "#6f9fb5" },
    { book: "bike", name: "\u4E1C\u4E5D\u697C", text: "\u660E\u5929\u8FD8\u8981\u518D\u6765\u4E00\u5708\u3002", date: "2026-12-06", color: "#e6c15a" }
  ];
  var mem = { bm: null, craft: null };
  function read(key, memKey, dflt) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const v = JSON.parse(raw);
        if (v) return v;
      }
    } catch (e) {
    }
    return mem[memKey] || dflt;
  }
  function write(key, memKey, v) {
    mem[memKey] = v;
    try {
      window.localStorage.setItem(key, JSON.stringify(v));
    } catch (e) {
    }
  }
  function loadBookmarks() {
    const mine = read(KEY_BM, "bm", []);
    const list = Array.isArray(mine) ? mine.filter((b) => b && b.book && b.text) : [];
    return SEEDS.map((s, i) => Object.assign({ seed: true, id: "seed" + i }, s)).concat(list);
  }
  function addBookmark(b) {
    const mine = read(KEY_BM, "bm", []);
    const list = Array.isArray(mine) ? mine : [];
    const nb = Object.assign({ id: "m" + Date.now() + Math.floor(Math.random() * 1e3), mine: true }, b);
    list.push(nb);
    write(KEY_BM, "bm", list);
    return nb;
  }
  function importBookmarks(json) {
    const arr = JSON.parse(json);
    if (!Array.isArray(arr)) throw new Error("\u683C\u5F0F\u4E0D\u5BF9");
    const mine = read(KEY_BM, "bm", []);
    const list = Array.isArray(mine) ? mine : [];
    const keys2 = new Set(list.map((b) => b.id));
    let n = 0;
    arr.forEach((b) => {
      if (!b || !b.book || !b.text || !BOOKS.some((k) => k.id === b.book)) return;
      const id = b.id || "i" + Date.now() + Math.floor(Math.random() * 1e3);
      if (keys2.has(id)) return;
      keys2.add(id);
      list.push({ id, book: b.book, name: String(b.name || "\u8DEF\u8FC7\u7684").slice(0, 12), text: String(b.text).slice(0, 80), date: String(b.date || "").slice(0, 10), color: /^#[0-9a-fA-F]{6}$/.test(b.color || "") ? b.color : "#e8a87c" });
      n++;
    });
    write(KEY_BM, "bm", list);
    return n;
  }
  function exportBookmarks() {
    return JSON.stringify(read(KEY_BM, "bm", []));
  }
  var marksOf = (all, bookId) => all.filter((b) => b.book === bookId);
  function loadCrafts() {
    const c = read(KEY_CRAFT, "craft", null);
    return { crane: (c && c.crane) | 0, star: (c && c.star) | 0 };
  }
  function saveCrafts(c) {
    write(KEY_CRAFT, "craft", c);
  }
  function todayStr() {
    const d = /* @__PURE__ */ new Date();
    const p = (n) => n < 10 ? "0" + n : "" + n;
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
  }
  function clockStr(m) {
    const mm = Math.floor(m);
    const h = Math.floor(mm / 60), mi = mm % 60;
    return (h < 10 ? "0" : "") + h + ":" + (mi < 10 ? "0" : "") + mi;
  }

  // ../栖页_湖心岛的一天/src/audio.js
  var ctx = null;
  var master = null;
  var muted = false;
  var amb = null;
  var SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
  function ensure() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.5;
      master.connect(ctx.destination);
      startAmbient();
      return true;
    } catch (e) {
      ctx = null;
      return false;
    }
  }
  function noiseBuf(sec) {
    const n = Math.floor(ctx.sampleRate * sec);
    const b = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  function startAmbient() {
    if (!ctx || amb) return;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf(4);
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 420;
    const g = ctx.createGain();
    g.gain.value = 0.05;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.13;
    const lg = ctx.createGain();
    lg.gain.value = 0.025;
    lfo.connect(lg);
    lg.connect(g.gain);
    src.connect(lp);
    lp.connect(g);
    g.connect(master);
    src.start();
    lfo.start();
    amb = { src, g };
  }
  function tone(freq, dur, o = {}) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + (o.delay || 0);
    const osc = ctx.createOscillator();
    osc.type = o.type || "sine";
    osc.frequency.setValueAtTime(freq, t0);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t0 + dur);
    const g = ctx.createGain();
    const v = o.vol === void 0 ? 0.18 : o.vol;
    g.gain.setValueAtTime(1e-4, t0);
    g.gain.exponentialRampToValueAtTime(v, t0 + (o.attack || 0.015));
    g.gain.exponentialRampToValueAtTime(1e-4, t0 + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }
  function noise(dur, o = {}) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + (o.delay || 0);
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf(Math.max(0.05, dur));
    const f = ctx.createBiquadFilter();
    f.type = o.filter || "bandpass";
    f.frequency.setValueAtTime(o.freq || 1200, t0);
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t0 + dur);
    f.Q.value = o.q || 0.8;
    const g = ctx.createGain();
    const v = o.vol === void 0 ? 0.15 : o.vol;
    g.gain.setValueAtTime(1e-4, t0);
    g.gain.exponentialRampToValueAtTime(v, t0 + (o.attack || 0.01));
    g.gain.exponentialRampToValueAtTime(1e-4, t0 + dur);
    src.connect(f);
    f.connect(g);
    g.connect(master);
    src.start(t0);
    src.stop(t0 + dur + 0.05);
  }
  var Snd = {
    init() {
      ensure();
    },
    resume() {
      if (ctx && ctx.state === "suspended") ctx.resume();
    },
    toggle() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    isMuted() {
      return muted;
    },
    chime(k = 0) {
      const f = SCALE[k % SCALE.length];
      tone(f, 1.2, { vol: 0.13 });
      tone(f * 1.5, 0.9, { vol: 0.05, delay: 0.09, type: "triangle" });
    },
    gain() {
      [0, 2, 4, 5].forEach((k, i) => tone(SCALE[k], 1.1, { vol: 0.12, delay: i * 0.11 }));
    },
    step() {
      noise(0.07, { freq: 520 + Math.random() * 160, vol: 0.05, q: 1.2 });
    },
    page() {
      noise(0.22, { freq: 2400, to: 900, vol: 0.09, q: 0.6 });
    },
    stone() {
      tone(1650, 0.06, { vol: 0.12, type: "triangle" });
      noise(0.04, { freq: 3200, vol: 0.05 });
    },
    fold() {
      noise(0.16, { freq: 3e3, to: 1500, vol: 0.08, q: 0.7 });
    },
    door() {
      noise(0.3, { freq: 300, to: 160, vol: 0.1, filter: "lowpass" });
      tone(180, 0.25, { vol: 0.05, type: "triangle" });
    },
    jump() {
      tone(300, 0.16, { to: 520, vol: 0.07 });
    },
    meow() {
      tone(620, 0.16, { to: 900, vol: 0.14, type: "triangle" });
      tone(900, 0.3, { to: 560, vol: 0.13, type: "triangle", delay: 0.14 });
    },
    purr() {
      for (let i = 0; i < 14; i++) noise(0.045, { freq: 140, vol: 0.11, filter: "lowpass", delay: i * 0.07 });
    },
    bark() {
      tone(430, 0.09, { to: 300, vol: 0.12, type: "triangle" });
      tone(390, 0.11, { to: 250, vol: 0.11, type: "triangle", delay: 0.15 });
    },
    quack() {
      tone(540, 0.12, { to: 380, vol: 0.1, type: "triangle" });
      tone(520, 0.13, { to: 350, vol: 0.09, type: "triangle", delay: 0.17 });
    },
    eat() {
      for (let i = 0; i < 5; i++) noise(0.05, { freq: 1700 + Math.random() * 500, vol: 0.06, delay: i * 0.13 });
    },
    whoosh(dur = 2.4) {
      noise(dur, { freq: 500, to: 1400, vol: 0.09, q: 0.5, attack: 0.3 });
    },
    lamp() {
      [0, 2, 4, 5, 7].forEach((k, i) => tone(SCALE[k % SCALE.length], 1.8, { vol: 0.1, delay: i * 0.16 }));
    },
    wrong() {
      tone(300, 0.18, { to: 220, vol: 0.1, type: "triangle" });
    },
    win() {
      [0, 2, 4, 5, 7, 5].forEach((k, i) => tone(SCALE[k % SCALE.length], 0.7, { vol: 0.11, delay: i * 0.13 }));
    },
    lose() {
      [4, 2, 1, 0].forEach((k, i) => tone(SCALE[k], 0.6, { vol: 0.09, delay: i * 0.16, type: "triangle" }));
    },
    film() {
      [0, 2, 4].forEach((k, i) => tone(SCALE[k] / 2, 2.6, { vol: 0.08, delay: i * 0.5, attack: 0.4 }));
    }
  };

  // ../栖页_湖心岛的一天/src/ui.js
  var $ = (s) => document.querySelector(s);
  var UI = {
    _lb: {},
    onLabel: null,
    init() {
      $("#btnHelp").onclick = () => $("#help").classList.remove("hide");
      $("#helpClose").onclick = () => $("#help").classList.add("hide");
      $("#btnSnd").onclick = () => {
        const m = Snd.toggle();
        $("#btnSnd").textContent = m ? "\u97F3\u6548\uFF1A\u5173" : "\u97F3\u6548\uFF1A\u5F00";
      };
      $("#btnReset").onclick = () => {
        if (this.onReset) this.onReset();
      };
      $("#btnStart").onclick = () => {
        if (this.onStart) this.onStart();
      };
      $("#btnAgain").onclick = () => {
        if (this.onReset) this.onReset();
      };
      $("#btnLook").onclick = () => {
        $("#ending").classList.add("hide");
        if (this.onLook) this.onLook();
      };
      $("#shClose").onclick = () => $("#shareModal").classList.add("hide");
    },
    toast(text) {
      const d = document.createElement("div");
      d.className = "toast";
      d.textContent = text;
      $("#toasts").appendChild(d);
      setTimeout(() => d.remove(), 2800);
    },
    _sig: "",
    refresh() {
      const sig = clockStr(S.time) + "|" + goalText() + "|" + Object.keys(S.items).filter((k) => S.items[k]).join(",") + "|" + S.cookies + "|" + (this.envLabel || "");
      if (sig === this._sig) return;
      this._sig = sig;
      $("#clock").textContent = clockStr(S.time);
      if (this.envLabel) {
        const et = $("#envTag");
        if (et) et.textContent = this.envLabel;
      }
      $("#goal").textContent = goalText();
      const bag = $("#bag");
      bag.innerHTML = "";
      const ids = Object.keys(S.items).filter((k) => S.items[k] && ITEM[k]);
      if (!ids.length && !(S.cookies > 0)) bag.innerHTML = '<span class="bag-empty">\u7A7A\u7684</span>';
      const chip = (it, name) => {
        const d = document.createElement("span");
        d.className = "it " + it.cls;
        const i = document.createElement("i");
        i.textContent = it.ch;
        d.appendChild(i);
        d.appendChild(document.createTextNode(name));
        bag.appendChild(d);
      };
      ids.forEach((k) => chip(ITEM[k], ITEM[k].name));
      if (S.cookies > 0) chip(ITEM.cookie, ITEM.cookie.name + " \xD7" + S.cookies);
    },
    setPlace(name) {
      const el = $("#place");
      if (el.textContent !== name) el.textContent = name;
    },
    /* ---------- 叙事 ---------- */
    say(text, speaker, choices) {
      return new Promise((resolve) => {
        const box2 = $("#narr"), el = $("#nText"), ch = $("#nChoices");
        box2.classList.remove("hide");
        $("#nSpeaker").textContent = speaker || "\u65C1\u767D";
        el.textContent = "";
        ch.innerHTML = "";
        let i = 0, done = false, timer2 = null;
        const close = (k) => {
          clearInterval(timer2);
          this._close = close;
          box2.onclick = null;
          ch.innerHTML = "";
          if (choices && choices.length) box2.classList.add("hide");
          resolve(k);
        };
        const finish = () => {
          clearInterval(timer2);
          done = true;
          el.textContent = text;
          $("#nTip").textContent = choices && choices.length ? "\u9009\u4E00\u4E2A" : "\u70B9\u51FB\u8FD9\u6BB5\u6587\u5B57\u7EE7\u7EED";
          (choices || []).forEach((c, k) => {
            const b = document.createElement("button");
            b.className = "choice";
            b.textContent = c;
            b.onclick = (e) => {
              e.stopPropagation();
              close(k);
            };
            ch.appendChild(b);
          });
        };
        box2.onclick = () => {
          if (!done) finish();
          else if (!choices || !choices.length) close(-1);
        };
        if (FAST) {
          finish();
          const q = window.__choices;
          let k = -1;
          if (choices && choices.length) {
            k = 0;
            if (q && q.length) {
              const v = q.shift();
              k = choices.indexOf(v);
              if (k < 0) k = 0;
            }
          }
          close(k);
          return;
        }
        timer2 = setInterval(() => {
          i++;
          el.textContent = text.slice(0, i);
          if (i >= text.length) finish();
        }, 18);
      });
    },
    hideNarr() {
      $("#narr").classList.add("hide");
    },
    /* ---------- 热点标签 ---------- */
    syncLabels(items) {
      const box2 = $("#labels");
      const seen = /* @__PURE__ */ new Set();
      items.forEach((it) => {
        seen.add(it.id);
        let el = this._lb[it.id];
        if (!el) {
          el = document.createElement("button");
          el.className = "hs";
          el.innerHTML = '<span class="dot"></span><span class="tx"></span><span class="aff"><i>♥</i><b><u></u></b></span>';
          el.onclick = (e) => {
            e.stopPropagation();
            if (this.onLabel) this.onLabel(it.id);
          };
          box2.appendChild(el);
          this._lb[it.id] = el;
        }
        const tx = el.querySelector(".tx");
        if (tx.textContent !== it.text) tx.textContent = it.text;
        const af = el.querySelector(".aff");
        if (af) {
          if (it.aff && it.aff.v > 0) {
            const cn = "aff on" + (it.aff.friend ? " fr" : "");
            if (af.className !== cn) af.className = cn;
            af.querySelector("u").style.width = Math.min(100, it.aff.v) + "%";
          } else if (af.className !== "aff") af.className = "aff";
        }
        el.className = "hs " + (it.cls || "") + (it.dim ? " dim" : "");
        el.style.left = Math.round(it.x) + "px";
        el.style.top = Math.round(it.y) + "px";
      });
      for (const id in this._lb) if (!seen.has(id)) {
        this._lb[id].remove();
        delete this._lb[id];
      }
    },
    flashLabel(id, cls) {
      const el = this._lb[id];
      if (!el) return;
      el.classList.add(cls);
      setTimeout(() => el.classList.remove(cls), 400);
    },
    /* ---------- 读书面板 ---------- */
    book(book, getAll, hooks) {
      return new Promise((resolve) => {
        const p = $("#bookPanel");
        p.classList.remove("hide");
        $("#narr").classList.add("left");
        document.body.classList.add("reading");
        let page = 0, color = MARK_COLORS[0];
        const render = () => {
          const all = getAll();
          $("#bkTitle").textContent = book.title;
          $("#bkSub").textContent = book.sub;
          const pg = book.pages[page];
          $("#bkPage").textContent = pg.text;
          $("#bkPageNo").textContent = "\u7B2C " + pg.no + " \u9875";
          $("#bkPrev").disabled = page === 0;
          $("#bkNext").disabled = page === book.pages.length - 1;
          const box2 = $("#bkMarks");
          box2.innerHTML = "";
          const ms = marksOf(all, book.id);
          if (!ms.length) box2.innerHTML = '<div class="mk-empty">\u8FD9\u672C\u4E66\u91CC\u8FD8\u6CA1\u6709\u4E66\u7B7E\u3002</div>';
          ms.forEach((m) => {
            const d = document.createElement("div");
            d.className = "mk" + (m.mine ? " mine" : "");
            d.style.borderLeftColor = m.color || "#e8a87c";
            const t = document.createElement("div");
            t.textContent = m.text;
            const w = document.createElement("div");
            w.className = "who";
            w.textContent = "\u2014\u2014 " + (m.name || "\u8DEF\u8FC7\u7684") + (m.date ? " \xB7 " + m.date : "");
            d.appendChild(t);
            d.appendChild(w);
            box2.appendChild(d);
          });
          box2.scrollTop = box2.scrollHeight;
          $("#bkAdd").textContent = has("blank") ? "\u5939\u4E00\u679A\u4E66\u7B7E" : "\u5939\u4E00\u679A\u4E66\u7B7E\uFF08\u9700\u8981\u7A7A\u767D\u4E66\u7B7E\uFF09";
        };
        const close = () => {
          p.classList.add("hide");
          $("#narr").classList.remove("left");
          document.body.classList.remove("reading");
          $("#shareModal").classList.add("hide");
          ["bkPrev", "bkNext", "bkAdd", "bkSave", "bkCancel", "bkClose", "bkShare", "shCopy", "shImport"].forEach((id) => {
            $("#" + id).onclick = null;
          });
          resolve();
        };
        const colors = $("#bkColors");
        colors.innerHTML = "";
        MARK_COLORS.forEach((c) => {
          const s = document.createElement("span");
          s.className = "sw" + (c === color ? " on" : "");
          s.style.background = c;
          s.onclick = () => {
            color = c;
            Array.from(colors.children).forEach((x) => x.classList.remove("on"));
            s.classList.add("on");
          };
          colors.appendChild(s);
        });
        $("#bkPrev").onclick = () => {
          if (page > 0) {
            page--;
            Snd.page();
            render();
          }
        };
        $("#bkNext").onclick = () => {
          if (page < book.pages.length - 1) {
            page++;
            Snd.page();
            render();
          }
        };
        $("#bkAdd").onclick = () => {
          if (!has("blank")) {
            hooks.needBlank();
            return;
          }
          $("#bkForm").classList.remove("hide");
          $("#bkText").focus();
        };
        $("#bkCancel").onclick = () => {
          $("#bkForm").classList.add("hide");
        };
        $("#bkSave").onclick = () => {
          const text = $("#bkText").value.trim();
          if (!text) {
            $("#bkText").focus();
            return;
          }
          const nb = addBookmark({ book: book.id, name: $("#bkName").value.trim() || "\u8DEF\u8FC7\u7684", text: text.slice(0, 60), date: todayStr(), color });
          $("#bkText").value = "";
          $("#bkForm").classList.add("hide");
          Snd.gain();
          hooks.onMark(nb);
          render();
        };
        $("#bkClose").onclick = close;
        $("#bkShare").onclick = () => {
          $("#shText").value = exportBookmarks();
          $("#shMsg").textContent = "";
          $("#shareModal").classList.remove("hide");
        };
        $("#shCopy").onclick = () => {
          const ta = $("#shText");
          ta.select();
          let ok = false;
          try {
            ok = document.execCommand("copy");
          } catch (e) {
            ok = false;
          }
          if (!ok && navigator.clipboard) navigator.clipboard.writeText(ta.value).catch(() => {
          });
          $("#shMsg").textContent = "\u5DF2\u590D\u5236\u3002\u628A\u5B83\u53D1\u7ED9\u540C\u5B66\uFF0C\u5BF9\u65B9\u70B9\u300C\u5BFC\u5165\u300D\u5C31\u80FD\u770B\u5230\u3002";
        };
        $("#shImport").onclick = () => {
          const raw = $("#shText").value.trim();
          if (!raw) {
            $("#shMsg").textContent = "\u5148\u628A\u4E66\u7B7E\u6587\u5B57\u7C98\u8D34\u5230\u4E0A\u9762\u7684\u6846\u91CC\u3002";
            return;
          }
          try {
            const n = importBookmarks(raw);
            $("#shMsg").textContent = n ? "\u5BFC\u5165\u4E86 " + n + " \u679A\u4E66\u7B7E\u3002" : "\u6CA1\u6709\u53D1\u73B0\u65B0\u7684\u4E66\u7B7E\u3002";
            hooks.onImport();
            render();
          } catch (e) {
            $("#shMsg").textContent = "\u8FD9\u6BB5\u6587\u5B57\u4E0D\u662F\u4E66\u7B7E\u6587\u4EF6\uFF0C\u7C98\u8D34\u65F6\u522B\u6F0F\u4E86\u5F00\u5934\u548C\u7ED3\u5C3E\u7684\u62EC\u53F7\u3002";
          }
        };
        render();
      });
    },
    /* ---------- 结局 ---------- */
    ending(text, eggs, title, kicker) {
      if (title) $("#eTitle").textContent = title;
      if (kicker) $("#eKicker").textContent = kicker;
      $("#eText").textContent = text;
      const box2 = $("#eEggs");
      box2.innerHTML = "";
      eggs.forEach((e) => {
        const d = document.createElement("div");
        d.textContent = e;
        box2.appendChild(d);
      });
      $("#ending").classList.remove("hide");
    },
    fade(on) {
      $("#fade").classList.toggle("on", on);
    },
    showHud(on) {
      $("#hud").classList.toggle("hide", !on);
    }
  };

  // ../栖页_湖心岛的一天/src/world.js
  var THREE2 = __toESM(require_three());
  var WALL = "#eee4ce";
  var FRAME = "#586355";
  var WOOD = "#ba8d61";
  var WOOD2 = "#966d49";
  var DECKC = "#cfad81";
  function buildWorld(scene2) {
    const W2 = { night: { inside: 0, lamp: false }, nightK: 0, anim: [], rain: [], intLights: {}, bankLights: [] };
    const ext = new THREE2.Group();
    scene2.add(ext);
    W2.ext = ext;
    // 木纹为离线绘制的平铺纹理，颜色随原方案材料与光照变化。
    const woodGrain=canvasTex(256,128,(ctx,w,h)=>{
      ctx.fillStyle="#fff9ed";ctx.fillRect(0,0,w,h);
      for(let y=0;y<h;y+=1.5){
        const shift=Math.sin(y*4.65+1.2);
        ctx.strokeStyle="rgba(95,71,48,"+(.035+.05*Math.abs(shift))+")";
        ctx.lineWidth=.5+.72*Math.abs(shift);ctx.beginPath();
        for(let x=0;x<=w;x+=8){
          const py=y+Math.sin(x*.028+y*.16)*1.1+Math.cos(x*.061+y*.39)*.50;
          if(!x)ctx.moveTo(x,py);else ctx.lineTo(x,py);
        }
        ctx.stroke();
      }
    });
    for(const shade of [WOOD,WOOD2,DECKC]){
      const surface=mat(shade);surface.map=woodGrain;surface.roughness=.78;surface.needsUpdate=true;
    }
    const skyU = {
      uTop: { value: new THREE2.Color("#8cc3e6") },
      uHor: { value: new THREE2.Color("#fde6bd") },
      uSunCol: { value: new THREE2.Color("#fff1d6") },
      uSunDir: { value: new THREE2.Vector3(-0.8, 0.3, 0.4).normalize() },
      uMoonDir: { value: new THREE2.Vector3(0.5, 0.6, 0.6).normalize() },
      uMoonCol: { value: new THREE2.Color("#dfe6ff") },
      uStar: { value: 0 },
      uCloud: { value: 0.12 },
      uCloudCol: { value: new THREE2.Color("#ffffff") },
      uCloudShade: { value: new THREE2.Color("#b8c4d0") },
      uTime: { value: 0 },
      uWind: { value: 1 }
    };
    const sky = new THREE2.Mesh(
      new THREE2.SphereGeometry(520, 32, 18),
      new THREE2.ShaderMaterial({
        side: THREE2.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: skyU,
        vertexShader: "varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: [
          "uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uSunCol; uniform vec3 uSunDir;",
          "uniform vec3 uMoonDir; uniform vec3 uMoonCol; uniform float uStar;",
          "uniform float uCloud; uniform vec3 uCloudCol; uniform vec3 uCloudShade; uniform float uTime; uniform float uWind;",
          "varying vec3 vDir;",
          "float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }",
          "float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);",
          "  return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),f.x), mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),f.x), f.y); }",
          "float fbm(vec2 p){ float a=0.5, s=0.0; for(int i=0;i<4;i++){ s+=a*noise(p); p=p*2.03+vec2(7.3,3.1); a*=0.5; } return s; }",
          "void main(){",
          "  vec3 d = normalize(vDir);",
          "  float h = clamp(d.y * 1.36 + 0.005, 0.0, 1.0);",
          "  vec3 c = mix(uHor, uTop, pow(h, 0.55));",
          "  float s = max(dot(d, normalize(uSunDir)), 0.0);",
          "  c += uSunCol * (pow(s, 700.0) * 2.5 + pow(s, 40.0) * 0.32 + pow(s, 6.0) * 0.16);",
          "  float m = max(dot(d, normalize(uMoonDir)), 0.0);",
          "  c += uMoonCol * (smoothstep(0.9992, 0.9996, m) * 1.5 + pow(m, 320.0) * 0.22 + pow(m, 26.0) * 0.07) * uStar;",
          "  if (uStar > 0.01 && d.y > 0.0) {",
          "    vec2 sp = d.xz / (d.y + 0.35) * 46.0; vec2 si = floor(sp); vec2 sf = fract(sp) - 0.5;",
          "    float ph = hash(si);",
          "    float tw = 0.55 + 0.45 * sin(uTime * (0.8 + ph * 2.2) + ph * 30.0);",
          "    vec2 off = (vec2(hash(si + 1.7), hash(si + 5.3)) - 0.5) * 0.6;",
          "    float st = smoothstep(0.10, 0.0, length(sf + off)) * step(0.74, ph);",
          "    c += vec3(0.86, 0.91, 1.0) * st * tw * uStar * smoothstep(0.0, 0.22, d.y);",
          "  }",
          "  if (d.y > 0.02) {",
          "    vec2 cp = d.xz / (d.y + 0.18) * 1.25 + vec2(uTime * 0.011 * uWind, uTime * 0.005 * uWind);",
          "    float n = fbm(cp);",
          "    float edge = .89 - uCloud * .66;",
          "    float cov = smoothstep(edge, edge + 0.3, n + 0.16);",
          "    vec3 cc = mix(uCloudShade, uCloudCol, smoothstep(0.3, 0.75, n));",
          "    cc += uSunCol * pow(s, 8.0) * 0.22;",
          "    c = mix(c, cc, cov * smoothstep(0.02, 0.2, d.y));",
          "  }",
          "  gl_FragColor = vec4(c, 1.0);",
          "  #include <colorspace_fragment>",
          "}"
        ].join("\n")
      })
    );
    sky.renderOrder = -10;
    sky.frustumCulled = false;
    scene2.add(sky);
    W2.sky = sky;
    W2.skyU = skyU;
    const ownMat = (color) => new THREE2.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0, flatShading: true });
    const ground = { isle: ownMat("#cfe3b0"), bank: ownMat("#d5e3bd"), ring: ownMat("#c9dab4"), hills: [ownMat("#b7cfa6"), ownMat("#c7d8b2")], reeds: ownMat("#8fbf8a") };
    const foliage = {};
    const leafMat = (kind, color) => {
      if (!foliage[kind]) {
        foliage[kind] = ownMat(color);
        foliage[kind].userData.base = new THREE2.Color(color);
      }
      return foliage[kind];
    };
    W2.ground = ground;
    W2.foliage = foliage;
    const hemi = new THREE2.HemisphereLight(16777215, 16777215, 1);
    scene2.add(hemi);
    const sun = new THREE2.DirectionalLight(16777215, 2);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1536,1536);
    const sc = sun.shadow.camera;
    sc.left = -27;
    sc.right = 27;
    sc.top = 27;
    sc.bottom = -27;
    sc.near = 1;
    sc.far = 160;
    sc.updateProjectionMatrix();
    sun.shadow.bias = -6e-4;
    sun.shadow.normalBias = 0.035;
    sun.target.position.set(0, 3, -2);
    scene2.add(sun);
    scene2.add(sun.target);
    W2.sun = sun;
    W2.hemi = hemi;
    scene2.fog = new THREE2.Fog(16180936, 70, 280);
    // 周期波谱存放两个方向的斜率。三层采样共用贴图，远处由 mipmap 消除闪烁。
    function waveTexture(){
      const size=256,field=new Float32Array(size*size*2),pixels=new Uint8Array(size*size*4);
      let power=0;
      for(let n=0;n<36;n++){
        const a=2.39996323*n,frequency=3.4+n*.57;
        const x=Math.round(Math.cos(a)*frequency*.56);
        const y=Math.round(Math.sin(a)*frequency);
        const amp=1/Math.sqrt(frequency),r=Math.hypot(x,y);
        power+=amp*amp;
        for(let j=0;j<size;j++)for(let i=0;i<size;i++){
          const k=2*(j*size+i);
          const slope=Math.cos((x*i+y*j)*TAU/size+n*n*.247)*amp/r;
          field[k]+=slope*x;field[k+1]+=slope*y;
        }
      }
      const mult=89/Math.sqrt(power);
      for(let i=0;i<size*size;i++){
        pixels[i*4]=clamp(Math.round(128+field[i*2]*mult),0,255);
        pixels[i*4+1]=clamp(Math.round(128+field[i*2+1]*mult),0,255);
        pixels[i*4+2]=128;pixels[i*4+3]=255;
      }
      const texture=new THREE2.DataTexture(pixels,size,size);
      texture.wrapS=texture.wrapT=THREE2.RepeatWrapping;
      texture.generateMipmaps=true;
      texture.minFilter=THREE2.LinearMipmapLinearFilter;
      texture.magFilter=THREE2.LinearFilter;
      texture.needsUpdate=true;
      return texture;
    }
    const lakeGeometry=new THREE2.PlaneGeometry(900,900,144,144);
    const lakeVertices=lakeGeometry.attributes.position;
    function concentrate(d){
      const s=d/450;
      return 22*s+428*s**7;
    }
    for(let i=0;i<lakeVertices.count;i++){
      lakeVertices.setXY(i,concentrate(lakeVertices.getX(i)),concentrate(lakeVertices.getY(i)));
    }
    const lakeVertex=`
      uniform float uTime;
      varying vec3 vW;
      void main(){
        vec4 w=modelMatrix*vec4(position,1.);
        float swell=.011*sin(dot(w.xz,vec2(.92,1.62))-uTime*1.65)
                   +.006*sin(dot(w.xz,vec2(-1.61,1.08))-uTime*1.23);
        w.y+=swell*(1.-smoothstep(18.,49.,length(w.xz)));
        vW=w.xyz;
        gl_Position=projectionMatrix*viewMatrix*w;
      }`;

    const waterU = {
      uSlope:{value:waveTexture()},
      uTime: { value: 0 },
      uSunDir: { value: new THREE2.Vector3(-0.8, 0.3, 0.4).normalize() },
      uSunCol: { value: new THREE2.Color("#fff1d6") },
      uSkyTop: { value: new THREE2.Color() },
      uSkyHor: { value: new THREE2.Color() },
      uDeep: { value: new THREE2.Color() },
      uShal: { value: new THREE2.Color() },
      uFog: { value: new THREE2.Color() },
      uMirror:{value:null},uProjection:{value:new THREE2.Matrix4()},uRain:{value:0},
      uSpark: { value: 1 }
    };
    const water = new THREE2.Mesh(
      lakeGeometry,
      new THREE2.ShaderMaterial({
        uniforms: waterU,
        fog: false,
        vertexShader: lakeVertex,
        fragmentShader: [
          "uniform float uTime; uniform float uSpark;",
          "uniform vec3 uSunDir; uniform vec3 uSunCol; uniform vec3 uSkyTop; uniform vec3 uSkyHor; uniform vec3 uDeep; uniform vec3 uShal; uniform vec3 uFog;",
          "varying vec3 vW;",
          "float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }",
          "float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);",
          "  return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),f.x), mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),f.x), f.y); }",
          "uniform sampler2D uMirror;",
          "uniform sampler2D uSlope;",
          "uniform mat4 uProjection;",
          "uniform float uRain;",
          "vec2 wave(vec2 p){return texture2D(uSlope,p).rg*2.-1.;}",
          "vec2 droplets(vec2 p,float t){",
          "  vec2 cell=floor(p),d=fract(p)-.5;",
          "  d+=vec2(hash(cell+2.),hash(cell+13.))*.24-.12;",
          "  float age=fract(hash(cell)+t*.94);",
          "  float r=length(d),front=r-age*.36;",
          "  float ring=sin(134.*front)*exp(-780.*front*front);",
          "  return d/max(r,.002)*ring*(1.-age)*smoothstep(0.,.11,age);",
          "}",
          "void main(){",
          "  vec2 p=vW.xz;",
          "  float t=uTime;",
          "  vec3 V=normalize(cameraPosition-vW);",
          "  float dist=length(cameraPosition-vW);",
          "  float a=dot(p,vec2(.92,1.62))-t*1.65;",
          "  float b=dot(p,vec2(-1.61,1.08))-t*1.23;",
          "  vec2 broad=.011*cos(a)*vec2(.92,1.62)+.006*cos(b)*vec2(-1.61,1.08);",
          "  float breeze=.79+.29*noise(p*.23-t*vec2(.035,.106));",
          "  vec2 drift=vec2(sin(b*.43),cos(a*.49))*.047;",
          "  vec2 swells=wave((p+drift)*.119-vec2(.021,.039)*t);",
          "  mat2 rot=mat2(.857,.515,-.515,.857);",
          "  vec2 chop=wave(rot*(p-drift)*.282+vec2(.035,-.068)*t)*rot;",
          "  vec2 fine=wave(p*.635-vec2(.12,.078)*t);",
          "  vec2 slope=broad+breeze*(.075*swells+.052*chop+.033*fine);",
          "  if(uRain>.001){",
          "    float rainK=uRain*(1.-smoothstep(9.,27.,dist));",
          "    slope+=.17*rainK*(droplets(p*1.86,t)+droplets(p*2.1+.53,t*1.2));",
          "  }",
          "  vec3 N=normalize(vec3(-slope.x,1.,-slope.y));",
          "  float f=pow(clamp(1.-dot(V,N),0.,1.),3.4);",
          "  vec3 R=reflect(-V,N);",
          "  float sun=max(0.,dot(R,normalize(uSunDir)));",
          "  vec4 projected=uProjection*vec4(vW,1.);",
          "  vec2 uv=.5+.5*projected.xy/max(.00001,projected.w);",
          "  vec2 axis=normalize(vec2(viewMatrix[0].x,viewMatrix[2].x));",
          "  vec2 refractOffset=vec2(dot(axis,slope),dot(vec2(-axis.y,axis.x),slope));",
          "  uv+=refractOffset*vec2(.106,.235)*clamp(18./dist,.32,1.29);",
          "  vec3 reflected=texture2D(uMirror,clamp(uv,.003,.997)).rgb;",
          "  vec3 sky=mix(uSkyHor,uSkyTop,smoothstep(0.,.87,R.y));",
          "  float inside=smoothstep(.0,.038,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));",
          "  reflected=mix(sky,reflected,inside*step(0.,projected.w));",
          "  float deep=smoothstep(.78,1.55,length(p/vec2(17.,14.)));",
          "  vec3 base=mix(uShal,uDeep,.43+.44*deep+.036*sin(a)+.018*sin(b))*vec3(.40,.63,.62);",
          "  vec3 col=mix(base,reflected,clamp(.39+.63*f,.28,.90));",
          "  col+=uSunCol*(pow(sun,610.)*1.19+pow(sun,62.)*.135)*uSpark;",
          "  col=mix(col,uFog,smoothstep(42.,151.,dist)*.69);",
          "  gl_FragColor=vec4(col,1.);",
          "  #include <colorspace_fragment>",
          "}"

        ].join("\n")
      })
    );
    water.rotation.x = -Math.PI / 2;
    water.position.y = -0.35;
    scene2.add(water);
    W2.water = water;
    W2.waterU = waterU;
    const islPts = [];
    for (let i = 0; i < 48; i++) {
      const a = i / 48 * TAU;
      const r = 1 + 0.045 * Math.sin(a * 3 + 0.6) + 0.03 * Math.sin(a * 5 + 1.7);
      islPts.push([Math.cos(a) * 15.6 * r, Math.sin(a) * 12.6 * r]);
    }
    const islGeo = new THREE2.ExtrudeGeometry(polyShape(islPts), { depth: 1.5, bevelEnabled: true, bevelSize: 0.7, bevelThickness: 0.5, bevelSegments: 2, curveSegments: 1 });
    islGeo.rotateX(-Math.PI / 2);
    islGeo.translate(0, -2, 0);
    const isle = new THREE2.Mesh(islGeo, [ground.isle, mat("#d9c8a4")]);
    isle.receiveShadow = true;
    scene2.add(isle);
    const beachGeo = new THREE2.ExtrudeGeometry(polyShape(islPts.map((p) => [p[0] * 1.05, p[1] * 1.05])), { depth: 0.3, bevelEnabled: true, bevelSize: 0.35, bevelThickness: 0.25, bevelSegments: 1, curveSegments: 1 });
    beachGeo.rotateX(-Math.PI / 2);
    beachGeo.translate(0, -0.82, 0);
    const beach = new THREE2.Mesh(beachGeo, mat("#efdcb4"));
    beach.receiveShadow = true;
    scene2.add(beach);
    resample(ISLE_PATH, 0.9).forEach((p, i) => {
      const m = cyl(0.3, 0.33, 0.05, i % 2 ? "#eadcc0" : "#e2d2b2", p[0] + rand(-0.06, 0.06), 0.03, p[1] + rand(-0.06, 0.06), 8);
      m.castShadow = false;
      scene2.add(m);
    });
    const SW = resample([[9.3, 4.4], [10.6, 4.6], [12, 4.3], [13.6, 4.8], [14.7, 5]], 0.5);
    const sw1 = new THREE2.Mesh(ribbonGeo(SW, (u) => 1.5 - 0.3 * u, 0.02), mat("#b4d7a2"));
    const sw2 = new THREE2.Mesh(ribbonGeo(SW, (u) => 0.62 - 0.1 * u, 0.035), mat("#9fd3da", { transparent: true, opacity: 0.92 }));
    sw1.receiveShadow = true;
    sw2.receiveShadow = true;
    scene2.add(sw1);
    scene2.add(sw2);
    for (let i = 0; i < 16; i++) {
      const p = SW[Math.floor(rand(1, SW.length - 1))];
      const s = rand(-0.75, 0.75);
      scene2.add(cone(0.07, rand(0.35, 0.6), ground.reeds, p[0] + s * 0.5, 0.22, p[1] + rand(-0.5, 0.5), 5));
    }
    W2.swale = [10.4, 0.05, 4.55];
    const shal = new THREE2.Mesh(new THREE2.CircleGeometry(1, 20), mat("#b5e2dc", { transparent: true, opacity: 0.85 }));
    shal.rotation.x = -Math.PI / 2;
    shal.scale.set(2.6, 1.7, 1);
    shal.position.set(15.4, -0.33, 5.4);
    scene2.add(shal);
    for (let i = 0; i < 14; i++) {
      const a = rand(0, TAU), r = rand(0.3, 1.5);
      scene2.add(cone(0.06, rand(0.5, 1), ground.reeds, 15.3 + Math.cos(a) * r * 1.5, 0.1, 5.4 + Math.sin(a) * r, 5));
    }
    [[14.9, 5.9], [15.6, 5], [15.9, 6]].forEach((p) => scene2.add(cyl(0.32, 0.36, 0.3, "#d9cbb0", p[0], -0.25, p[1], 8)));
    const lampG = new THREE2.Group();
    lampG.position.set(11.4, 0, 3.3);
    const stone = sph(0.42, "#d6cbb6", 0, 0.1, 0, 8, 6);
    stone.scale.set(1.2, 0.45, 1);
    lampG.add(stone);
    const lampMat = new THREE2.MeshStandardMaterial({ color: "#f8ecd0", emissive: "#ffc766", emissiveIntensity: 0, roughness: 0.6, flatShading: true });
    const lampBox = box(0.24, 0.32, 0.24, lampMat, 0, 0.45, 0);
    lampG.add(lampBox);
    lampG.add(box(0.3, 0.05, 0.3, "#b98349", 0, 0.63, 0));
    lampG.add(box(0.26, 0.04, 0.26, "#b98349", 0, 0.29, 0));
    const lampLight = new THREE2.PointLight("#ffc766", 0, 16, 1.6);
    lampLight.position.set(0, 0.7, 0);
    lampG.add(lampLight);
    scene2.add(lampG);
    W2.lamp = { light: lampLight, mat: lampMat, pos: [11.4, 0.45, 3.3] };
    const bankPts = [[-150, 160], [150, 160], [150, 33.08]];
    for (let x = 140; x >= -150; x -= 10) bankPts.push([x, 33.08+.14*Math.sin(x*.13)]);
    const bankGeo = new THREE2.ExtrudeGeometry(polyShape(bankPts), { depth: 2.2, bevelEnabled: true, bevelSize: 1, bevelThickness: 0.8, bevelSegments: 2, curveSegments: 1 });
    bankGeo.rotateX(-Math.PI / 2);
    bankGeo.translate(0, -1.8, 0);
    const bank = new THREE2.Mesh(bankGeo, [ground.bank, mat("#dccba6")]);
    bank.receiveShadow = true;
    scene2.add(bank);
    const pathGeo = ribbonGeo(resample([[-70, -36.3], [-30, -36], [-5, -36.2], [20, -36.6], [70, -36.2]], 4), 2.4, 1.215);
    const paving=mat("#cbbfa5");
    const pathM=new THREE2.Mesh(pathGeo,paving);
    pathM.receiveShadow = true;
    const pathVertex=pathGeo.attributes.position;
    const pathUV=[];
    for(let i=0;i<pathVertex.count;i++)pathUV.push(pathVertex.getX(i),pathVertex.getZ(i));
    pathGeo.setAttribute("uv",new THREE2.Float32BufferAttribute(pathUV,2));
    scene2.add(pathM);
    const apron=box(3.2,.018,3.4,paving,-5,1.214,-35.4);
    apron.castShadow = false;
    scene2.add(apron);
    const bench = new THREE2.Group();
    bench.position.set(-8.6, 1.2, -37.4);
    for(let i=0;i<4;i++){
      roundedPart(bench,i%2?"#af7c51":"#be8a59",1.82,.055,.119,.011,0,.45,.186-i*.124);
      const back=roundedPart(bench,i%2?"#bc895d":"#bb8556",1.82,.103,.047,.012,0,.598+i*.116,-.236-.019*i);
      back.rotation.x=-.16;
      for(const x of [-.691,.691]){
        const screw=sph(.011,"#433f33",x,.598+i*.116,-.209-.019*i,7,5);bench.add(screw);
      }
    }
    for(const x of [-.691,.691]){
      cord(bench,[[x,.015,-.19],[x,.361,-.167],[x,.384,.185],[x,.012,.197]],.034,"#425047");
      cord(bench,[[x,.305,-.167],[x,.52,-.26],[x,.955,-.339]],.022,"#425047");
      cord(bench,[[x,.405,.147],[x,.653,.133],[x,.665,-.239]],.021,"#425047");
      roundedPart(bench,"#a77956",.084,.036,.45,.013,x,.683,-.039);
    }
    combineRigidParts(bench);
    scene2.add(bench);
    const basket = new THREE2.Group();
    basket.position.set(-8.05, 1.2 + 0.485, -37.4);
    basket.add(box(0.34, 0.16, 0.26, "#c9a26b", 0, 0.08, 0));
    basket.add(box(0.38, 0.03, 0.3, "#b98349", 0, 0.17, 0));
    for (let i = 0; i < 6; i++) {
      basket.add(cyl(0.045, 0.045, 0.02, i % 2 ? "#e8b06a" : "#f2cf8f", -0.1 + i % 3 * 0.1, 0.19 + (i > 2 ? 0.02 : 0), -0.04 + (i > 2 ? 0.09 : 0), 8));
    }
    scene2.add(basket);
    const lakeBench = new THREE2.Group();
    lakeBench.position.set(0, 0, 8.25);
    for (const z of [-0.18, 0, 0.18]) lakeBench.add(box(2.05, 0.07, 0.15, WOOD, 0, 0.46, z));
    for (const y of [0.73, 0.93]) lakeBench.add(box(2.05, 0.15, 0.07, WOOD, 0, y, -0.26));
    for (const x of [-0.8, 0.8]) {
      lakeBench.add(box(0.09, 0.48, 0.55, WOOD2, x, 0.24, 0));
      lakeBench.add(box(0.08, 0.96, 0.08, WOOD2, x, 0.48, -0.26));
    }
    lakeBench.name = "lake-bench";
    scene2.add(lakeBench);
    const post = new THREE2.Group();
    post.position.set(-2.2, 1.2, -35.3);
    post.add(box(0.1, 1.5, 0.1, WOOD2, 0, 0.75, 0));
    const signP = new THREE2.Mesh(new THREE2.PlaneGeometry(1.3, 0.42), new THREE2.MeshBasicMaterial({ map: textTex("\u6E56\u5FC3\u5C9B \u2192", { w: 512, h: 160, bg: "#fbf3e4", border: "#c9a26b", color: "#5b4636" }) }));
    signP.position.set(0, 1.35, -0.06);
    signP.rotation.y = Math.PI;
    post.add(signP);
    post.add(box(1.4, 0.5, 0.05, WOOD, 0, 1.35, 0));
    scene2.add(post);
    const gauge = new THREE2.Group();
    gauge.position.set(-3.1, -0.4, -33.2);
    gauge.add(box(0.14, 1.8, 0.14, "#fdfaf2", 0, 0.6, 0));
    for (let i = 0; i < 6; i++) gauge.add(box(0.15, 0.05, 0.15, i % 2 ? "#e07a5f" : "#5b7fa6", 0, 0.1 + i * 0.26, 0));
    scene2.add(gauge);
    [[-13, -36.6], [3.2, -36.9], [19, -36.4]].forEach((p) => {
      const g = new THREE2.Group();
      g.position.set(p[0], 1.2, p[1]);
      g.add(cyl(0.06, 0.08, 2.7, "#8a7460", 0, 1.35, 0, 6));
      const head = box(0.34, 0.4, 0.34, new THREE2.MeshStandardMaterial({ color: "#fbf0d6", emissive: "#ffcf7a", emissiveIntensity: 0, flatShading: true }), 0, 2.85, 0);
      g.add(head);
      g.add(box(0.42, 0.06, 0.42, "#8a7460", 0, 3.08, 0));
      const l = new THREE2.PointLight("#ffcf7a", 0, 15, 1.7);
      l.position.set(0, 2.8, 0);
      g.add(l);
      scene2.add(g);
      W2.bankLights.push(l);
      (W2.lampHeads = W2.lampHeads || []).push(head);
    });
    const br = new THREE2.Group();
    br.add(box(1.8, 0.16, 27.9, WOOD, -5, 1.12, -20.85));
    for (let z = -34.4; z < -7; z += 0.9) br.add(box(1.8, 0.02, 0.05, "#c48f58", -5, 1.21, z));
    [-5.85, -4.15].forEach((x) => {
      br.add(box(0.09, 0.08, 27.9, "#d9b07a", x, 2.12, -20.85));
      br.add(box(0.05, 0.05, 27.9, "#d9b07a", x, 1.68, -20.85));
      for (let z = -34.5; z <= -7; z += 2.3) br.add(box(0.08, 0.95, 0.08, WOOD2, x, 1.67, z));
    });
    for (let z = -31; z <= -9; z += 5.5) [-5.6, -4.4].forEach((x) => br.add(cyl(0.13, 0.15, 2.8, "#b08a62", x, -0.3, z, 8)));
    batchStation(br);scene2.add(br);
    const glass = new THREE2.MeshStandardMaterial({ color: "#d6ecf2", transparent: true, opacity: 0.3, roughness: 0.15, metalness: 0, emissive: "#ffd58a", emissiveIntensity: 0 });
    W2.glass = glass;
    function wall(g, axis, fixed, a0, a1, y0, h, ops, color) {
      const th = 0.2;
      const B = (len, hh, c, mid, yy, t = th) => axis === "x" ? box(len, hh, t, c, mid, yy, fixed) : box(t, hh, len, c, fixed, yy, mid);
      const add = (len, hh, c, mid, yy, t) => {
        if (len > 0.01 && hh > 0.01) g.add(B(len, hh, c, mid, yy, t));
      };
      ops = (ops || []).slice().sort((p, q) => p.c - q.c);
      let cur = a0;
      ops.forEach((o) => {
        const a = o.c - o.w / 2, b = o.c + o.w / 2;
        add(a - cur, h, color, (a + cur) / 2, y0 + h / 2);
        const sill = o.sill || 0, head = o.head || h;
        add(o.w, sill, color, o.c, y0 + sill / 2);
        add(o.w, h - head, color, o.c, y0 + (head + h) / 2);
        if (!o.door) {
          const pane = B(o.w, head - sill, glass, o.c, y0 + (sill + head) / 2, 0.04);
          pane.castShadow = false;
          pane.receiveShadow = false;
          g.add(pane);
          const n = o.mull || 0;
          for (let k = 1; k < n; k++) add(0.07, head - sill, FRAME, a + o.w * k / n, y0 + (sill + head) / 2, 0.1);
          add(o.w, 0.07, FRAME, o.c, y0 + head - 0.035, 0.12);
          add(o.w, 0.07, FRAME, o.c, y0 + sill + 0.035, 0.12);
          add(0.07, head - sill, FRAME, a + 0.035, y0 + (sill + head) / 2, 0.12);
          add(0.07, head - sill, FRAME, b - 0.035, y0 + (sill + head) / 2, 0.12);
        } else {
          add(0.1, head, FRAME, a + 0.05, y0 + head / 2, 0.26);
          add(0.1, head, FRAME, b - 0.05, y0 + head / 2, 0.26);
          add(o.w, 0.1, FRAME, o.c, y0 + head - 0.05, 0.26);
        }
        cur = b;
      });
      add(a1 - cur, h, color, (a1 + cur) / 2, y0 + h / 2);
    }
    const H = 2.52;
    /* 三层阳光房：几乎全透明的玻璃 + 细木框 */
    const sunGlass = new THREE2.MeshStandardMaterial({ color: "#eaf7f9", transparent: true, opacity: 0.13, roughness: 0.06, metalness: 0, emissive: "#ffd58a", emissiveIntensity: 0, depthWrite: false });
    W2.sunGlass = sunGlass;
    const glassRoom = (g, x0, x1, z0, z1, y, h, nOps) => {
      const FR = "#b98a5e", t = 0.05;
      const P2 = (axis, fixed, a0, a1) => {
        const len = a1 - a0, mid = (a0 + a1) / 2;
        if (len < 0.05) return;
        const m = axis === "x" ? box(len, h, t, sunGlass, mid, y + h / 2, fixed) : box(t, h, len, sunGlass, fixed, y + h / 2, mid);
        m.castShadow = false; m.receiveShadow = false; m.userData.noSnow = true;
        g.add(m);
      };
      const V = (axis, fixed, a0, a1, n) => {
        for (let k = 0; k <= n; k++) {
          const a = a0 + (a1 - a0) * k / n;
          g.add(axis === "x" ? box(0.07, h, 0.09, FR, a, y + h / 2, fixed) : box(0.09, h, 0.07, FR, fixed, y + h / 2, a));
        }
      };
      const door = (nOps || []).filter((o) => o.door)[0];
      const d0 = door ? door.c - door.w / 2 : 0, d1 = door ? door.c + door.w / 2 : 0;
      P2("x", z1, x0, x1); V("x", z1, x0, x1, 12);
      P2("z", x0, z0, z1); V("z", x0, z0, z1, 6);
      P2("z", x1, z0, z1); V("z", x1, z0, z1, 6);
      P2("x", z0, x0, d0); V("x", z0, x0, d0, 4);
      P2("x", z0, d1, x1); V("x", z0, d1, x1, 4);
      for (const yy of [y + 0.04, y + h - 0.04]) {
        g.add(box(x1 - x0, 0.08, 0.09, FR, (x0 + x1) / 2, yy, z1));
        g.add(box(x1 - x0, 0.08, 0.09, FR, (x0 + x1) / 2, yy, z0));
        g.add(box(0.09, 0.08, z1 - z0, FR, x0, yy, (z0 + z1) / 2));
        g.add(box(0.09, 0.08, z1 - z0, FR, x1, yy, (z0 + z1) / 2));
      }
      if (door) {
        g.add(box(0.1, 2.1, 0.26, FR, d0 + 0.05, y + 1.05, z0));
        g.add(box(0.1, 2.1, 0.26, FR, d1 - 0.05, y + 1.05, z0));
        g.add(box(door.w, 0.1, 0.26, FR, door.c, y + 2.05, z0));
        const top = box(door.w, h - 2.1, t, sunGlass, door.c, y + 2.1 + (h - 2.1) / 2, z0);
        top.castShadow = false; top.receiveShadow = false; top.userData.noSnow = true;
        g.add(top);
      }
    };
    const win = (c, w, sill, head, mull) => ({ c, w, sill, head, mull });
    const door = (c) => ({ c, w: 1.5, head: 2.1, door: true });
    const N_OPS = {
      1: [door(-5), win(-1.6, 2.4, 0.9, 2.1, 2), win(1.6, 2.4, 0.9, 2.1, 2), win(5.2, 3, 0.9, 2.1, 3)],
      2: [door(0), win(-5, 3.2, 0.9, 2.1, 3), win(3.6, 2.6, 0.9, 2.1, 2), win(6.4, 1.6, 0.9, 2.1, 0)],
      3: [door(0), win(-4.8, 3.6, 0.9, 2.1, 3), win(4.2, 4.4, 0.9, 2.1, 4)]
    };
    const S_OPS = {
      1: [-6, -3, 0, 3, 6].map((c) => win(c, 2.7, 0.85, 2.2, 3)),
      2: [-6, -3, 0, 3, 6].map((c) => win(c, 2.7, 0.85, 2.2, 3)),
      3: [win(0, 15.2, 0.25, 2.4, 8)]
    };
    const W_OPS = { 1: [win(0, 5.0, 0.9, 2.1, 3)], 2: [win(0.45, 5.0, 0.9, 2.1, 3)], 3: [win(0, 7.4, 0.25, 2.4, 4)] };
    const E_OPS = { 1: [win(0, 4.2, 0.9, 2.1, 3)], 2: [win(0.45, 4.2, 0.9, 2.1, 3)], 3: [win(-2.6, 1.6, 1.5, 2.2, 0)] };
    [1, 2, 3].forEach((lv) => {
      const i = lv - 1;
      const y = [Y.f1, Y.f2, Y.f3][i];
      const x0 = LVX0[i], x1 = LVX1[i], z1 = LVZ1[i];
      if (lv < 3) {
        wall(ext, "x", -BZ, x0, x1, y, H, N_OPS[lv], WALL);
        wall(ext, "x", z1, x0, x1, y, H, S_OPS[lv], WALL);
        wall(ext, "z", x0, -BZ, z1, y, H, W_OPS[lv], WALL);
        wall(ext, "z", x1, -BZ, z1, y, H, E_OPS[lv], WALL);
      } else {
        glassRoom(ext, x0, x1, -BZ, z1, y, H, N_OPS[3]);
      }
      ext.add(box(x1 - x0 + 0.4, 0.2, z1 + BZ + 0.4, "#efe2c8", (x0 + x1) / 2, y - 0.1, (z1 - BZ) / 2));
      ext.add(box(16.2, 0.14, 3.1, DECKC, 0, y - 0.07, -5.55));
      const il = new THREE2.PointLight("#ffd9a0", 0, 18, 1.4);
      il.position.set(0, y + 2.2, 0);
      scene2.add(il);
      W2.intLights[lv] = il;
    });
    for (const x of [-7.6, -3.8, 0, 3.8, 7.6]) for (const z of [-3.6, 0, 3.6]) ext.add(cyl(0.15, 0.17, 1.2, "#cdb995", x, 0.6, z, 8));
    /* ---------- 层间挑檐：每层跟自己的轮廓走，错位才看得出来 ---------- */
    const EAVE = "#f6eeda";
    const STONE = "#dfd0b2";
    [Y.f1, Y.f2, Y.f3].forEach((y, i) => {
      const out = [0.26, 0.5, 0.62][i];
      const x0 = LVX0[i], x1 = LVX1[i], z1 = LVZ1[i];
      ext.add(box(x1 - x0 + out * 2, 0.12, out, EAVE, (x0 + x1) / 2, y - 0.06, z1 + out / 2));
      ext.add(box(out, 0.12, z1 + BZ, EAVE, x1 + out / 2, y - 0.06, (z1 - BZ) / 2));
      ext.add(box(out, 0.12, z1 + BZ, EAVE, x0 - out / 2, y - 0.06, (z1 - BZ) / 2));
    });
    // 南立面窗带上下的通长遮阳板与窗台板（首层、二层）
    [0, 1].forEach((i) => {
      const y = i === 0 ? Y.f1 : Y.f2;
      const x0 = LVX0[i], x1 = LVX1[i], z1 = LVZ1[i];
      ext.add(box(x1 - x0 - 0.5, 0.07, 0.36, EAVE, (x0 + x1) / 2, y + 2.27, z1 + 0.18));
      ext.add(box(x1 - x0 - 0.5, 0.05, 0.2, EAVE, (x0 + x1) / 2, y + 0.81, z1 + 0.1));
    });
    // 底层架空柱：柱帽与柱础
    for (const x of [-7.6, -3.8, 0, 3.8, 7.6]) for (const z of [-3.6, 0, 3.6]) {
      ext.add(box(0.52, 0.1, 0.52, "#e8dfc8", x, 1.15, z));
      ext.add(box(0.44, 0.08, 0.44, "#c4b48f", x, 0.04, z));
    }
    // 东端竖向石材墙：贴着二层东墙外侧，与三层玻璃房脱开
    const SX = LVX1[1] + 0.25;
    ext.add(box(0.46, Y.roof - 0.1, 1.7, STONE, SX, (Y.roof - 0.1) / 2, 3.05));
    for (let yy = 0.9; yy < Y.roof - 0.3; yy += 0.9) ext.add(box(0.48, 0.03, 1.72, "#cbbb9b", SX, yy, 3.05));
    ext.add(box(0.56, 0.12, 1.8, "#c2b69d", SX, Y.roof - 0.04, 3.05));
    // 屋顶南侧挑檐
    const eaveS = box(17.9, 0.2, 1.0, "#f1e6d0", 0, Y.roof + 0.02, LVZ1[2] + 0.86);
    eaveS.rotation.z = -0.035;
    ext.add(eaveS);
    const eaveTop = box(17.9, 0.06, 1.0, "#657b71", 0, Y.roof + 0.15, LVZ1[2] + 0.86);
    eaveTop.rotation.z = -0.035;
    eaveTop.material = mat("#657b71", { roughness: 0.61, metalness: 0.13 });
    ext.add(eaveTop);
    // 屋顶圆筒：挪到北侧实屋面上，不挡阳光房的玻璃顶
    ext.add(cyl(0.55, 0.55, 0.86, "#f1e6d0", -3.6, Y.roof + 0.74, -5.8, 22));
    ext.add(cyl(0.63, 0.63, 0.07, "#cdb995", -3.6, Y.roof + 1.2, -5.8, 22));
    ext.add(cyl(0.72, 0.72, 0.06, "#b9a57f", -3.6, Y.roof + 0.36, -5.8, 22));
    const fence = (x0, z0, x1, z1) => {
      const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / 1.9));
      for (let i = 0; i <= n; i++) ext.add(box(0.08, 0.6, 0.08, WOOD2, lerp(x0, x1, i / n), 0.3, lerp(z0, z1, i / n)));
      const r = box(0.07, 0.06, len, "#d9b07a", (x0 + x1) / 2, 0.6, (z0 + z1) / 2);
      r.rotation.y = Math.atan2(x1 - x0, z1 - z0);
      ext.add(r);
    };
    fence(-8.2, 4.2, 8.2, 4.2);
    fence(-8.2, -4.2, 8.2, -4.2);
    fence(-8.2, -4.2, -8.2, 4.2);
    fence(8.2, -4.2, 8.2, 4.2);
    ext.add(box(1.6, 0.06, 0.4, WOOD, -3, 0.42, 1.6));
    [-3.6, -2.4].forEach((x) => ext.add(box(0.07, 0.42, 0.36, WOOD2, x, 0.21, 1.6)));
    [[1.5, 1.4], [2.3, 1.9]].forEach((p) => {
      const bk = new THREE2.Group();
      bk.position.set(p[0], 0, p[1]);
      bk.add(mesh(new THREE2.TorusGeometry(0.3, 0.035, 6, 14), mat("#5b4d40"), -0.45, 0.32, 0));
      bk.add(mesh(new THREE2.TorusGeometry(0.3, 0.035, 6, 14), mat("#5b4d40"), 0.45, 0.32, 0));
      bk.add(box(0.9, 0.05, 0.05, "#e07a5f", 0, 0.55, 0));
      bk.add(box(0.05, 0.3, 0.05, "#e07a5f", -0.3, 0.5, 0));
      bk.rotation.y = rand(-0.5, 0.5);
      ext.add(bk);
    });
    /* 屋顶：北段（外廊上方）保留实屋面，南段换成玻璃顶 + 木格栅梁 */
    const roof = box(17.8, 0.24, 3.2, "#f1e6d0", 0, Y.roof + 0.12, -5.8);
    roof.rotation.z = -0.035;
    ext.add(roof);
    const skyRoof = new THREE2.Group();
    skyRoof.position.set(0, Y.roof, 0);
    skyRoof.rotation.z = -0.035;
    const skyPane = box(17.8, 0.08, 9.2, sunGlass, 0, 0.2, 0.4);
    skyPane.castShadow = false; skyPane.receiveShadow = false; skyPane.userData.noSnow = true;
    skyRoof.add(skyPane);
    for (let i = 0; i <= 12; i++) skyRoof.add(box(0.09, 0.16, 9.2, "#b98a5e", -8.9 + i * 17.8 / 12, 0.09, 0.4));
    for (let j = 0; j <= 6; j++) skyRoof.add(box(17.8, 0.14, 0.09, "#b98a5e", 0, 0.09, -4.2 + j * 9.2 / 6));
    ext.add(skyRoof);
    ext.add(box(0.5, 0.1, 0.5, "#e3d4b6", -0.2, Y.roof + 0.3, -5.8));
    ext.add(box(0.24, 0.18, 12.4, "#c9b79a", 9, Y.roof - 0.26, -1.2));
    ext.add(cyl(0.085, 0.085, Y.roof - 0.55, "#c9b79a", 9, (Y.roof - 0.55) / 2 + 0.25, 4.6, 8));
    ext.add(cyl(0.085, 0.085, 0.5, "#c9b79a", 9, 0.25, 4.45, 8).rotateX(Math.PI / 2));
    const sign = new THREE2.Mesh(new THREE2.PlaneGeometry(2.2, 0.55), new THREE2.MeshBasicMaterial({ map: textTex("\u6816\u9875\u9A7F\u7AD9", { w: 640, h: 160, bg: "#fbf3e4", border: "#c9a26b", color: "#5b4636" }) }));
    sign.position.set(-5, Y.f1 + 2.42, -BZ - 0.14);
    sign.rotation.y = Math.PI;
    ext.add(sign);
    ext.add(box(2.36, 0.7, 0.06, WOOD2, -5, Y.f1 + 2.42, -BZ - 0.1));
    function railing(x0, z0, x1, z1, y) {
      const len = Math.hypot(x1 - x0, z1 - z0);
      if (len < 0.08) return;
      const n = Math.max(1, Math.round(len / 1.6));
      for (let i = 0; i <= n; i++) ext.add(box(0.07, 0.95, 0.07, WOOD2, lerp(x0, x1, i / n), y + 0.475, lerp(z0, z1, i / n)));
      const ang = Math.atan2(x1 - x0, z1 - z0);
      const top = box(0.09, 0.07, len, "#d9b07a", (x0 + x1) / 2, y + 0.95, (z0 + z1) / 2);
      top.rotation.y = ang;
      ext.add(top);
      const mid = box(0.05, 0.05, len, "#d9b07a", (x0 + x1) / 2, y + 0.5, (z0 + z1) / 2);
      mid.rotation.y = ang;
      ext.add(mid);
    }
    const zN = -7, zS = -4.1;
    railing(-8, zN, -5.9, zN, Y.f1);
    railing(-4.1, zN, -1.6, zN, Y.f1);
    railing(-0.4, zN, 8, zN, Y.f1);
    railing(-8, zN, -8, -6.2, Y.f1);
    railing(-8, -4.8, -8, zS, Y.f1);
    railing(-8, zN, 4.4, zN, Y.f2);
    railing(6.2, zN, 8, zN, Y.f2);
    railing(-8, zN, -8, zS, Y.f2);
    railing(4.4, -9.6, 6.2, -9.6, Y.f2);
    railing(6.2, -9.6, 6.2, zN, Y.f2);
    railing(-8, zN, -2.2, zN, Y.f3);
    railing(-1, zN, 8, zN, Y.f3);
    railing(-8, zN, -8, zS, Y.f3);
    railing(-2.2, -9.6, -1, -9.6, Y.f3);
    railing(-2.2, -9.6, -2.2, zN, Y.f3);
    function flight(xa, xb, zc, w, ya, yb, n) {
      const run = (xb - xa) / n;
      for (let i = 0; i < n; i++) {
        const x = xa + run * (i + 0.5), y = ya + (yb - ya) * (i + 1) / n;
        ext.add(box(Math.abs(run) + 0.03, 0.07, w, DECKC, x, y - 0.035, zc));
      }
      const len = Math.hypot(xb - xa, yb - ya), ang = Math.atan2(yb - ya, xb - xa);
      [-1, 1].forEach((s) => {
        const z = zc + s * (w / 2 - 0.04);
        const st = box(len, 0.2, 0.06, WOOD2, (xa + xb) / 2, (ya + yb) / 2 - 0.17, z);
        st.rotation.z = ang;
        ext.add(st);
        const hr = box(len, 0.06, 0.06, "#d9b07a", (xa + xb) / 2, (ya + yb) / 2 + 0.95, z);
        hr.rotation.z = ang;
        ext.add(hr);
        for (let i = 0; i <= n; i += 4) {
          const t = i / n;
          ext.add(box(0.05, 0.95, 0.05, WOOD2, xa + (xb - xa) * t, ya + (yb - ya) * t + 0.475, z));
        }
      });
    }
    flight(-1, 4.4, -7.6, 1.2, Y.f1, Y.f2, 16);
    ext.add(box(1.8, 0.14, 2.6, DECKC, 5.3, Y.f2 - 0.07, -8.3));
    flight(4.4, -1, -9, 1.2, Y.f2, Y.f3, 16);
    ext.add(box(1.2, 0.14, 2.6, DECKC, -1.6, Y.f3 - 0.07, -8.3));
    ext.add(cyl(0.08, 0.08, Y.f2 - 0.1, WOOD2, 6.1, (Y.f2 - 0.1) / 2, -9.5, 6));
    ext.add(cyl(0.08, 0.08, Y.f3 - 0.1, WOOD2, -2.1, (Y.f3 - 0.1) / 2, -9.5, 6));
    ext.add(cyl(0.08, 0.08, Y.f2 - 0.1, WOOD2, 4.5, (Y.f2 - 0.1) / 2, -9.5, 6));
    flight(-10.6, -8, -5.5, 1.4, 0, Y.f1, 7);
    const troughMat=new THREE2.MeshStandardMaterial({color:"#83a493",metalness:.27,roughness:.44,side:THREE2.DoubleSide});
    const edgeMat=new THREE2.MeshStandardMaterial({color:"#d5d9be",metalness:.48,roughness:.33});
    const steel=mat("#586d63");
    function chute(seg){
      const positions=[],indices=[],rims=[[],[]];
      const profile=[[-.56,.33],[-.52,.20],[-.44,.10],[-.30,.035],[-.15,.009],[0,0],[.15,.009],[.30,.035],[.44,.10],[.52,.20],[.56,.33]];
      for(let i=0;i<=100;i++){
        const [x,y,z,yaw]=slidePoint(seg,i/100);
        const sideX=Math.cos(yaw),sideZ=-Math.sin(yaw);
        for(let j=0;j<profile.length;j++){
          const [width,height]=profile[j];
          const px=x+sideX*width,pz=z+sideZ*width,py=y+height;
          positions.push(px,py,pz);
          if(j===0||j===profile.length-1) rims[j===0?0:1].push(new THREE2.Vector3(px,py,pz));
          if(i<100&&j<profile.length-1){
            const a=i*profile.length+j,b=a+profile.length;
            indices.push(a,b,a+1,b,b+1,a+1);
          }
        }
      }
      const geo=new THREE2.BufferGeometry();
      geo.setAttribute("position",new THREE2.Float32BufferAttribute(positions,3));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      const shell=mesh(geo,troughMat); ext.add(shell); W2.chuteShells.push(shell);
      for(const points of rims) ext.add(mesh(new THREE2.TubeGeometry(new THREE2.CatmullRomCurve3(points),100,.034,8,false),edgeMat));
    }
    W2.chuteShells=[];
    chute("A");chute("B");
    for(const u of [.14,.37,.56,.76,.89]){
      const [x,y,z,yaw]=slidePoint("A",u);
      const ox=Math.cos(yaw)*.68,oz=-Math.sin(yaw)*.68;
      ext.add(cyl(.058,.083,y+.46,steel,x+ox,(y-.80)/2,z+oz,12));
      for(const seg of ["A","B"]){
        const floor=slidePoint(seg,u)[1];
        const brace=box(1.43,.085,.10,steel,x,floor-.14,z);
        brace.rotation.y=yaw;
        ext.add(brace);
      }
    }
    for(const [level,y] of [Y.f1,Y.f2,Y.f3].entries()){
      ext.add(box(1.38,.14,2.73,DECKC,8.46,y-.075,-5.58));
      for(let i=0;i<9;i++) ext.add(box(.014,.011,2.68,WOOD2,7.91+i*.145,y+.004,-5.58));
      railing(7.93,-6.94,9.13,-6.94,y);
      railing(7.93,-4.22,9.13,-4.22,y);
      if(level===0) railing(9.10,-6.94,9.10,-5.52,y);
      if(level===2) railing(9.10,-5.55,9.10,-4.22,y);
      if(level>0){
        ext.add(box(.87,.25,.056,"#a78558",8.60,y+.82,-6.94));
        for(const face of [1,-1]){
          const tex=textTex(face>0?"滑梯入口 →":"← 滑梯入口",{w:512,h:144,bg:"#395d52",color:"#fff7de"});
          const sign=mesh(new THREE2.PlaneGeometry(.85,.23),new THREE2.MeshBasicMaterial({map:tex}),8.60,y+.82,-6.94+face*.032);
          if(face<0)sign.rotation.y=Math.PI;
          ext.add(sign);
        }
        for(let i=0;i<3;i++){
          const arrow=box(.08,.013,.26,"#faf0cd",8.05+.24*i,y+.014,slideEntryZ);
          ext.add(arrow);
        }
      }
    }

    // 所有近景植被与石块采用同一组实地坐标。按材质批量绘制细小物体。
    let lakeSeed=17467;
    function randomLake(){
      lakeSeed=(Math.imul(lakeSeed,1664525)+1013904223)>>>0;
      return lakeSeed/4294967296;
    }
    const dRange=(a,b)=>lerp(a,b,randomLake());
    const designGroup=new THREE2.Group();
    scene2.add(designGroup);
    const unit=new THREE2.Object3D();
    const square=new THREE2.BoxGeometry();
    const compactRock=new THREE2.IcosahedronGeometry(1,1);
    const sprigGeo=new THREE2.PlaneGeometry();
    const tapered=new THREE2.CylinderGeometry(.47,1,1,7);
    const batches=new Map();
    function stamp(shape,material,x,y,z,w,h,d,yaw=0,tone="#fff",tilt=0,roll=0){
      if(!batches.has(material))batches.set(material,new Map());
      const groups=batches.get(material);
      if(!groups.has(shape)) groups.set(shape,[]);
      unit.position.set(x,y,z);
      unit.scale.set(w,h,d);
      if(typeof yaw==="number")unit.rotation.set(tilt,yaw,roll,"YXZ");
      else unit.quaternion.copy(yaw);
      unit.updateMatrix();
      groups.get(shape).push([unit.matrix.clone(),new THREE2.Color(tone)]);
    }
    function batchRods(a,b,r,rgb){
      const v=new THREE2.Vector3().subVectors(b,a);
      const q=new THREE2.Quaternion().setFromUnitVectors(new THREE2.Vector3(0,1,0),v.clone().normalize());
      stamp(tapered,bark,(a.x+b.x)*.5,(a.y+b.y)*.5,(a.z+b.z)*.5,r,v.length(),r,q,rgb);
    }
    function finishLandscape(){
      for(const [material,groups] of batches)for(const [geometry,items] of groups){
        const batch=new THREE2.InstancedMesh(geometry,material,items.length);
        items.forEach(([matrix,tone],i)=>{batch.setMatrixAt(i,matrix);batch.setColorAt(i,tone);});
        batch.castShadow=!material.userData.skipCast;
        batch.receiveShadow=true;
        batch.computeBoundingSphere();
        designGroup.add(batch);
      }
      batches.clear();
    }
    function naturalTexture(scale,strokes){
      const t=canvasTex(512,512,(c,w,h)=>{
        c.fillStyle="#f0f1de";c.fillRect(0,0,w,h);
        for(let i=0;i<strokes;i++){
          const a=dRange(0,w),b=dRange(0,h),r=dRange(.4,2.6);
          c.fillStyle=randomLake()>.5?"rgba(255,255,243,.33)":"rgba(80,88,45,.15)";
          c.beginPath();c.ellipse(a,b,r,r*.32,dRange(0,3.14),0,TAU);c.fill();
        }
        for(let i=0;i<170;i++){
          const x=randomLake()*512,y=randomLake()*512;
          const blot=c.createRadialGradient(x,y,0,x,y,dRange(4,38));
          blot.addColorStop(0,i%2?"#62603813":"#fffff233");blot.addColorStop(1,"#77784100");
          c.fillStyle=blot;c.fillRect(x-40,y-40,80,80);
        }
      });
      t.wrapS=t.wrapT=THREE2.RepeatWrapping;t.repeat.set(scale,scale);t.anisotropy=4;
      return t;
    }
    const sod=naturalTexture(.153,52000);
    const turf=sod.image.getContext("2d");
    for(let i=0;i<1250;i++){
      const x=randomLake()*512,y=randomLake()*512,r=dRange(5,48);
      for(const dx of [0,x<256?512:-512])for(const dy of [0,y<256?512:-512]){
        const ax=x+dx,ay=y+dy;
        if(ax+r<0||ax-r>512||ay+r<0||ay-r>512)continue;
        const t=turf.createRadialGradient(ax,ay,0,ax,ay,r);
        t.addColorStop(0,i%3?"#59612f17":"#ffdb7e23");t.addColorStop(1,"#83946700");
        turf.fillStyle=t;turf.fillRect(ax-r,ay-r,r*2,r*2);
      }
    }
    for(let i=0;i<45000;i++){
      const x=randomLake()*512,y=randomLake()*512;
      turf.strokeStyle=i%2?"rgba(55,76,37,.22)":"rgba(237,230,150,.33)";
      turf.lineWidth=.77;turf.beginPath();turf.moveTo(x,y);turf.lineTo(x+dRange(-3.4,3.4),y+dRange(.5,4.2));turf.stroke();
    }
    ground.isle.map=ground.bank.map=sod;
    const gravelTex=naturalTexture(.87,44000);
    paving.map=gravelTex;
    const masonry=mat("#d9c8a4");
    masonry.map=gravelTex;
    const chalk=mat(WALL);chalk.map=naturalTexture(1.58,18500);
    chalk.bumpMap=chalk.map;chalk.bumpScale=.018;
    const paintedStone=new THREE2.MeshStandardMaterial({color:"#fff",roughness:.94,flatShading:true});
    const bark=new THREE2.MeshStandardMaterial({color:"#fff",roughness:.98});
    const contactMap=canvasTex(96,96,c=>{
      const edge=c.createRadialGradient(48,48,0,48,48,48);
      edge.addColorStop(0,"#36422fc0");edge.addColorStop(.36,"#35422b73");edge.addColorStop(1,"#28332100");
      c.fillStyle=edge;c.fillRect(0,0,96,96);
    });
    const contact=new THREE2.MeshBasicMaterial({map:contactMap,transparent:true,depthWrite:false,opacity:.59});
    contact.userData.skipCast=true;
    function ambientSpot(x,z,w,d,y=.017){
      stamp(sprigGeo,contact,x,y,z,w,d,1,0,"#fff",-Math.PI/2);
    }
    ambientSpot(.3,.3,21,13,.009);
    for(const z of [-7,-13,-19,-25,-31])ambientSpot(-5,z,2.2,4,-.341);
    ambientSpot(-8.6,-37.4,2.55,1.22,1.241);
    ambientSpot(4.65,6.58,2.7,1.7);ambientSpot(0,8.25,3,1.3);
    // 一张叶簇纹理包含分叉、叶片、叶脉和透空处，交叉布置在树枝末端。
    function sprayMap(pine){
      return canvasTex(256,256,(c,w,h)=>{
        c.lineCap="round";
        for(let k=0;k<9;k++){
          const a=(k-4)*.36+.22*randomLake(),len=dRange(65,118);
          const bx=128,by=157,ex=bx+Math.sin(a)*len,ey=by-Math.cos(a)*len;
          c.strokeStyle="#716e53";c.lineWidth=1.2;
          c.beginPath();c.moveTo(bx,by);c.lineTo(ex,ey);c.stroke();
          for(let j=0;j<34;j++){
            const t=dRange(.13,1),side=j%2?1:-1;
            const x=lerp(bx,ex,t)+side*dRange(1,17),y=lerp(by,ey,t)+dRange(-10,10);
            const value=Math.round(dRange(146,255));
            c.fillStyle="rgb("+value+","+value+","+Math.round(value*.94)+")";
            c.beginPath();
            c.ellipse(x,y,pine?1.75:dRange(2,6),pine?13:dRange(5,13),a+side*dRange(.1,1.33),0,TAU);
            c.fill();
          }
        }
        for(let j=0;j<220;j++){
          const a=randomLake()*TAU,spread=Math.sqrt(randomLake())*86;
          const x=126+Math.cos(a)*spread,y=133+Math.sin(a)*spread*.92;
          const v=Math.floor(dRange(139,252));
          c.fillStyle="rgb("+v+","+v+","+Math.floor(v*.92)+")";
          c.beginPath();c.ellipse(x,y,pine?1.7:4,pine?13:9,a*.56,0,TAU);c.fill();
        }
      });
    }
    const sprays=[sprayMap(false),sprayMap(true)];
    const leafMaterials=new Map();
    function leavesFor(kind){
      if(leafMaterials.has(kind))return leafMaterials.get(kind);
      const m=leafMat(kind,"#829665");
      m.map=sprays[Number(kind.startsWith("pine"))];
      m.alphaTest=.44;m.side=THREE2.DoubleSide;
      m.flatShading=false;m.roughness=.92;
      m.userData.skipCast=true;
      leafMaterials.set(kind,m);return m;
    }
    const innerCanopy=new THREE2.MeshLambertMaterial({color:"#fff",side:THREE2.DoubleSide,map:sprays[0],alphaTest:.26});
    const crowns=[];
    function tree(x,z,s,kind,y=0){
      const point=(a,b,c)=>new THREE2.Vector3(x+a*s,y+b*s,z+c*s);
      const angle=dRange(0,TAU),pine=kind==="pine";
      const stem=point(Math.sin(angle)*.11,1.48,Math.cos(angle)*.11);
      const top=point(.10,pine?4.6:3.49,.03);
      batchRods(point(0,0,0),stem,.163*s,"#735944");
      batchRods(stem,top,.096*s,"#79614b");
      ambientSpot(x,z,3.5*s,3.3*s,y+.021);
      for(let j=0;j<5;j++){
        const a=j*TAU/5;
        batchRods(point(0,.26,0),point(.30*Math.sin(a),.005,.28*Math.cos(a)),.068*s,"#73604a");
      }
      const count=pine?25:16;
      for(let j=0;j<count;j++){
        const a=angle+j*2.39996,rise=j/count;
        const radius=pine?1.05*(1-rise*.84):(.82+.45*randomLake())*Math.sqrt(1-rise);
        const py=pine?1.45+rise*3.05:2.04+rise*1.97+dRange(-.14,.28);
        const p=point(Math.sin(a)*radius,py,Math.cos(a)*radius);
        const limb=point(.08,pine?py+.18:1.27+rise*1.7,.05);
        batchRods(limb,p,(pine?.037:.052)*s,"#786049");
        const key=pine?"pine"+Math.floor(2.95*rise):kind;
        const matLeaf=leavesFor(key);
        const size=pine?(.84-.40*rise)*s:(.80+randomLake()*.34)*s;
        const tint=new THREE2.Color().setScalar(.70+rise*.45);
        const pivot=new THREE2.Vector3().lerpVectors(limb,p,pine?.68:.89);
        if(j%2===0||!pine){
          const color=new THREE2.Color(kind==="rose"?"#795a48":kind==="warm"?"#86703d":pine?"#405e46":"#526c44");
          stamp(compactRock,innerCanopy,pivot.x,pivot.y,pivot.z,size*.50,size*(pine?.25:.43),size*.46,a,color,0,angle*.2);
        }
        for(let i=0;i<(pine?7:9);i++){
          const b=a+i*2.40;
          const xx=pivot.x+Math.sin(b)*size*.38, zz=pivot.z+Math.cos(b)*size*.38;
          const yy=pivot.y+size*dRange(-.24,.33);
          const span=size*dRange(1.18,1.79);
          stamp(sprigGeo,matLeaf,xx,yy,zz,span,span*(pine?.82:1),1,b,tint,pine?-.8+dRange(-.51,.44):dRange(-1.28,1.28),dRange(-.84,.84));
        }
      }
      crowns.push({x,z,s,y});
    }
    TREES_ISLE.forEach(t=>tree(t[0],t[1],t[2]*1.11,t[3],0));
    TREES_BANK.forEach(t=>tree(t[0],t[1],t[2]*1.15,t[3],1.2));
    W2.trees=crowns;
    // 远岸林带由较低密度的树冠组成，视线尽头保留朝天空的开口。
    const borderMaterial=new THREE2.MeshLambertMaterial({color:"#fff"});
    borderMaterial.userData.skipCast=true;
    const borderGeo=new THREE2.IcosahedronGeometry(1,0);
    // 以三层半径不同的环形林冠表现对岸，树梢与空隙从当前视点自然透出。
    function treeLine(row){
      const tex=canvasTex(2048,384,(c,w,h)=>{
        function cluster(x,y,r,color){
          c.fillStyle=color;
          c.beginPath();
          for(let j=0;j<19;j++){
            const a=j*TAU/19,radius=r*dRange(.67,1.11);
            c.lineTo(x+Math.cos(a)*radius,y+Math.sin(a)*radius*.78);
          }
          c.closePath();c.fill();
        }
        c.fillStyle="#5d665c";c.fillRect(0,355,w,29);
        for(let j=0;j<130;j++){
          const x=dRange(0,w);
          const y=h-dRange(2,36);
          const height=60+145*randomLake()+35*Math.sin(4*TAU*x/w)+30*Math.sin(2*TAU*x/w);
          const tones=["#445b49","#4c644e","#526847","#69804e","#637456","#58674e","#697147"];
          const base=tones[Math.floor(randomLake()*tones.length)];
          const brightness=dRange(.68,1.14);
          const palette=[.56,.76,.91,1.04,1.22].map(v=>"#"+new THREE2.Color(base).multiplyScalar(v*brightness).getHexString());
          const width=height*dRange(.17,.41);
          for(const dx of [x,x<width*2?x+w:x-w]){
            if(dx< -160||dx>w+160)continue;
            c.fillStyle="#565944";c.fillRect(dx-2,y-height*.77,4,height);
            for(let l=0;l<26;l++){
              const a=l*2.4,t=l/26,spread=width*Math.sqrt(1-t);
              const px=dx+Math.sin(a)*spread,py=y-height*(.28+.68*t)+Math.cos(a)*width*.42;
              const size=width*dRange(.34,.78);
              cluster(px,py,size,palette[Math.floor(1+t*2)]);
              for(let m=0;m<6;m++){
                const v=dRange(0,TAU);
                cluster(px+Math.sin(v)*size*.83,py+Math.cos(v)*size*.60,size*dRange(.16,.33),palette[Math.floor(randomLake()*3+t*2)]);
              }
            }
          }
        }
      });
      tex.wrapS=THREE2.RepeatWrapping;
      tex.repeat.set(7+row,1);tex.offset.x=row*.17;
      const matLine=new THREE2.MeshLambertMaterial({color:["#c2d5bb","#a3bca8","#8aa299"][row],alphaTest:.42,map:tex,side:THREE2.DoubleSide});
      const vertices=[],indices=[],uv=[];
      for(let i=0;i<=192;i++){
        const a=i*TAU/192;
        const radius=68+row*13+3*Math.sin(a*7)+2.8*Math.sin(a*5);
        const height=10+row*2.9+2.7*Math.cos(a*3+row)+1.2*Math.sin(a*6);
        const x=radius*Math.cos(a),z=radius*Math.sin(a);
        const y=z<-36?.77:-.42;
        vertices.push(x,y,z,x,y+height,z);uv.push(i/192,0,i/192,1);
        if(i<192)indices.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);
      }
      const geo=new THREE2.BufferGeometry();
      geo.setAttribute("position",new THREE2.Float32BufferAttribute(vertices,3));
      geo.setAttribute("uv",new THREE2.Float32BufferAttribute(uv,2));
      geo.setIndex(indices);geo.computeVertexNormals();
      const ridgeTrees=mesh(geo,matLine);ridgeTrees.castShadow=false;ridgeTrees.receiveShadow=false;
      scene2.add(ridgeTrees);
    }
    treeLine(2);treeLine(1);treeLine(0);

    const meadowMaterial=new THREE2.MeshLambertMaterial({color:"#fff",side:THREE2.DoubleSide,vertexColors:true});
    meadowMaterial.userData.skipCast=true;
    const grassPositions=[],grassColors=[];
    const leafTones=["#819351","#a3ad66","#687f45","#989349","#aeb871"];
    function tuft(x,z,y,s,n,flower){
      const leafTint=new THREE2.Color(leafTones[Math.floor(randomLake()*leafTones.length)]);
      for(let i=0;i<n;i++){
        const a=dRange(0,TAU),h=s*dRange(.55,1.16),w=h*dRange(.025,.061);
        const x0=x+dRange(-.18,.18)*s,z0=z+dRange(-.18,.18)*s;
        const dx=Math.cos(a),dz=Math.sin(a);
        const arc=h*dRange(.13,.59);
        const foot=[x0-dz*w,y,z0+dx*w],right=[x0+dz*w,y,z0-dx*w];
        const m=[x0+dx*arc*.29-dz*w*.55,y+h*.56,z0+dz*arc*.29+dx*w*.55];
        const tip=[x0+dx*arc,y+h,z0+dz*arc];
        grassPositions.push(...foot,...right,...m,...right,...tip,...m);
        for(const light of [.39,.5,.87,.5,1.13,.87])grassColors.push(leafTint.r*light,leafTint.g*light,leafTint.b*light);
      }
      if(flower){
        const h=y+s*.91;
        const c=randomLake()>.35?"#fff2ce":"#ce926f";
        for(let j=0;j<5;j++){
          const a=j*TAU/5;
          stamp(borderGeo,paintedStone,x+.031*Math.cos(a),h,z+.031*Math.sin(a),.032,.012,.018,-a,c,0,.16);
        }
        stamp(borderGeo,paintedStone,x,h+.011,z,.019,.016,.019,0,"#e0ae53");
      }
    }
    for(let j=0;j<205;j++){
      const x=randomLake()*83-42;
      if(Math.abs(x+5)<1.8)continue;
      const z=-34.43-.3*Math.sin(x*.11);
      for(let k=0;k<6;k++)tuft(x+dRange(-.40,.40),z+dRange(-.44,.36),1.19,dRange(.14,.59),7,k===4);
    }
    for(let i=0;i<570;i++){
      const a=TAU*i/570;
      const r=1+.045*Math.sin(a*3+.6)+.03*Math.sin(a*5+1.7);
      const reach=dRange(.876,1.018);
      const x=Math.cos(a)*15.6*r,z=-Math.sin(a)*12.6*r;
      if(Math.abs(x+5)<1.15&&z<0) continue;
      if(i%2===0){
        const size=dRange(.09,.41);
        stamp(compactRock,paintedStone,x*1.044,-.25+size*.21,z*1.042,size*1.35,size*.70,size,dRange(0,TAU),["#a4997c","#888775","#b9a484","#c4b797"][i%5%4],.28,.1);
      }
      if(i%3!==0 || Math.sin(5*a)>.1)tuft(x*reach,z*reach,-.026,dRange(.23,.80),10,i%8===1);
    }
    for(let patch=0;patch<210;patch++){
      const a=dRange(0,TAU),r=dRange(.75,.96);
      let x=14.8*Math.cos(a)*r,z=11.9*Math.sin(a)*r,y=0;
      if(patch%3===0){x=dRange(-34,32);z=dRange(-39.7,-38.1);y=1.2;}
      if(y===0&&(Math.abs(z)<5&&Math.abs(x)<8.9||z<-4&&x>7||z<0&&Math.abs(x+5)<1.3)) continue;
      for(let i=0;i<10;i++)tuft(x+dRange(-.62,.62),z+dRange(-.58,.58),y+.006,dRange(.09,.31),6,i===0);
    }
    for(let j=0;j<345;j++){
      const x=dRange(-34,31),z=dRange(-66,-39);
      const h=dRange(.095,.34);
      for(let i=0;i<8;i++)tuft(x+dRange(-1.45,1.45),z+dRange(-.91,.91),1.203,h*dRange(.31,1.11),5,i===1&&j%4===0);
    }
    for(const {x,z,y,s} of crowns){
      for(let j=0;j<23;j++){
        const a=j*2.398,r=dRange(.18,.96)*s;
        tuft(x+Math.cos(a)*r,z+Math.sin(a)*r,y+.005,dRange(.09,.37),7,j%16===0);
      }
    }
    // 码头护岸外侧的浅滩，桥头一段留空。
    for(let i=0;i<340;i++){
      const x=-72+i*.424;
      if(Math.abs(x+5)<1.55)continue;
      const z=-32.04-.14*Math.sin(x*.13);
      const reach=.62+.35*Math.sin(x*.67)+.33*Math.cos(x*.3);
      for(let layer=0;layer<3;layer++){
        const r=dRange(.29,.56);
        const front=z+(layer===0?reach:layer===1?-.03:-.71);
        const y=layer===0?-.23:layer===1?.17:.67;
        stamp(compactRock,paintedStone,x+dRange(-.15,.15),y,front,r*1.58,r*1.16,r*1.66,dRange(-.39,.58),
          ["#867e6c","#9e9079","#898875","#beb091","#827b6c"][Math.floor(randomLake()*5)],.21,dRange(-.34,.34));
      }
      if(i%5&&Math.abs(x)<46){
        for(let k=0;k<4;k++)tuft(x+dRange(-.27,.27),z+reach+dRange(-.43,.21),-.27,dRange(.47,1.42),8,false);
        tuft(x,z-1.07,1.14,dRange(.18,.48),9,i%6===1);
      }
    }
    const meadow=new THREE2.BufferGeometry();
    meadow.setAttribute("position",new THREE2.Float32BufferAttribute(grassPositions,3));
    meadow.setAttribute("color",new THREE2.Float32BufferAttribute(grassColors,3));
    meadow.computeVertexNormals();
    const greens=mesh(meadow,meadowMaterial);greens.castShadow=false;greens.userData.skipMirror=true;designGroup.add(greens);
    const pad=new THREE2.CircleGeometry(1,15,.13,TAU-.26);
    const padMaterial=new THREE2.MeshLambertMaterial({color:"#fff",side:THREE2.DoubleSide});
    padMaterial.userData.skipCast=true;
    for(const [cx,cz] of [[-9,-14],[6.4,-15.2],[16,7.45],[-13.7,10.2],[2.6,15.7],[-8.5,-31.4]]){
      for(let j=0;j<44;j++){
        const x=cx+dRange(-1.65,1.65),z=cz+dRange(-1.12,1.12),r=dRange(.075,.24);
        stamp(pad,padMaterial,x,-.322+randomLake()*.009,z,r,r,1,dRange(0,TAU),j%2?"#617c50":"#79905d",-Math.PI/2);
        if(j%14===0){
          for(let k=0;k<10;k++){
            const a=k*2.4;
            stamp(compactRock,paintedStone,x+.047*Math.cos(a),-.259,z+.047*Math.sin(a),.064,.031,.030,-a,"#f1ccc0",0,.56);
          }
          stamp(compactRock,paintedStone,x,-.218,z,.023,.021,.025,0,"#ebb357");
        }
      }
    }
    // 屋檐、廊柱和立面细部。扶手与踏面沿用原建筑的通行边界。
    const cypress=mat("#90684a"),bronze=mat("#46584e",{roughness:.68,metalness:.17});
    const soffit=mat("#c6a376"),limestone=mat("#e1d7c3");
    const illuminated=new THREE2.MeshStandardMaterial({color:"#ffe4ae",emissive:"#ffb965",emissiveIntensity:.35});
    const fixtures=new THREE2.MeshStandardMaterial({color:"#ede3c7",emissive:"#fed195",emissiveIntensity:.2});
    const thin=(x,y,z,w,h,d,m,angle=0)=>stamp(square,m,x,y,z,w,h,d,angle);
    // 喷砂锌板屋面，细分立缝与实木封檐。
    roof.material=mat("#657b71",{roughness:.61,metalness:.13});
    for(let i=0;i<=28;i++){
      const x=-8.72+i*17.44/28;
      stamp(square,bronze,x,Y.roof+.263-x*.035,-1.20,.036,.032,12.33,0,"#fff",0,-.035);
    }
    for(const z of [-7.37,4.97]){
      stamp(square,bronze,0,Y.roof+.116,z,17.93,.155,.125,0,"#fff",0,-.035);
      stamp(square,soffit,0,Y.roof-.006,z+.011,17.76,.079,.105,0,"#fff",0,-.035);
    }
    for(let i=0;i<32;i++){
      const x=-8.60+i*.552;
      thin(x,Y.roof-.077-.035*x,-5.76,.094,.125,3.03,cypress);
    }
    for(const side of [-1,1]) {
      thin(side*8.86,Y.roof+.11-side*.31,-1.21,.097,.19,12.42,bronze);
      for(let j=0;j<17;j++) thin(side*8.35,Y.roof-.085-side*.29,-7.00+j*.72,.90,.078,.08,cypress);
    }
    for(const [i,y] of [Y.f1,Y.f2,Y.f3].entries()){
      // 平台铺板、梁底、楼层腰线和窗台
      thin(0,y-.141,-7.096,16.13,.185,.091,bronze);
      thin(0,y-.095,4.129,16.28,.086,.108,bronze);
      for(const side of [-1,1]) thin(side*8.121,y-.15,.08,.078,.12,8.12,cypress);
      for(let j=0;j<=14;j++) thin(0,y+.003,-6.99+j*.197,15.91,.005,.009,cypress);
      for(const x of [-7.61,-3.77,.0,3.78,7.61]){
        thin(x,y-.245,-5.45,.125,.126,3.24,bronze);
        if(Math.abs(x)<.1)continue;
        if(i<2) {
          thin(x,y+1.29,4.139,.115,2.61,.137,cypress);
          thin(x,y+1.29,-4.135,.115,2.61,.137,cypress);
        }
      }
      for(const z of [-4.13,4.13]){
        const arr=z<0?N_OPS[i+1]:S_OPS[i+1];
        for(const o of arr){
          if(o.door)continue;
          thin(o.c,y+o.sill-.031,z,o.w+.15,.061,.235,limestone);
          thin(o.c,y+o.head+.051,z,o.w+.15,.063,.263,cypress);
        }
      }
      for(const side of [-1,1]){
        for(const z of [-3.83,3.83]) thin(side*8.14,y+1.27,z,.138,2.57,.15,bronze);
        for(const o of (side<0?W_OPS:E_OPS)[i+1]){
          thin(side*8.14,y+o.sill-.025,o.c,.22,.065,o.w+.12,limestone);
          thin(side*8.14,y+o.head+.078,o.c,.30,.08,o.w+.23,cypress);
        }
        for(const z of [-3.42,3.42]){
          if(i===2)continue;
          for(let j=0;j<6;j++)thin(side*8.135,y+1.24,z+(j-2.5)*.12,.091,2.47,.053,soffit);
        }
      }
      for(const x of [-6.45,-2.8,2.85,6.61]){
        thin(x,y+2.44,-5.25,.50,.07,.14,bronze);
        thin(x,y+2.39,-5.25,.43,.025,.116,illuminated);
      }
      for(const x of [-6.8,-3.05,3.05,6.85]){
        thin(x,y+2.33,1.8,.035,.46,.035,bronze);
        stamp(tapered,fixtures,x,y+2.08,1.8,.192,.15,.192);
      }
      if(i>0){
        const plaque=textTex(i===1?"二层 · 共作":"三层 · 阳光房",{w:512,h:132,bg:"#314e48",color:"#f4e7cb",font:'600 56px "Microsoft YaHei",sans-serif'});
        const sign=mesh(new THREE2.PlaneGeometry(1.43,.336),new THREE2.MeshBasicMaterial({map:plaque}),0,y+2.34,-4.17);
        sign.rotation.y=Math.PI;ext.add(sign);
      }
    }
    for(const side of [-1,1]){
      const x=-5+side*.846;
      for(let i=0;i<=12;i++){
        const z=-34.5+i*2.295;
        thin(x,1.32,z,.126,.21,.12,bronze);
        thin(x,2.16,z,.124,.046,.128,bronze);
        if(i%3===0)thin(x,2.208,z,.091,.058,.096,illuminated);
      }
      for(const y of [1.40,1.53,1.86])thin(x,y,-20.81,.018,.015,27.7,bronze);
      thin(x,1.17,-20.78,.14,.122,27.81,bronze);
      for(let i=0;i<5;i++){
        const z=-30.8+i*5.36;
        thin(-5,.918,z,1.93,.193,.19,bronze);
      }
    }
    for(let j=0;j<99;j++){
      const z=-34.44+j*.276;
      thin(-5,1.207,z,1.76,.006,.010,cypress);
      for(const dx of [-.68,.68])thin(-5+dx,1.210,z+.105,.019,.007,.016,bronze);
    }
    for(const [x,z] of [[-12.5,3.21],[-6.57,7.55],[1.85,8.30],[9.55,5.54],[-11.38,-3.48]]){
      thin(x,.28,z,.085,.56,.085,bronze);
      thin(x,.55,z,.144,.12,.14,illuminated);
      thin(x,.631,z,.18,.035,.18,bronze);
    }
    W2.anim.push(()=>{
      illuminated.emissiveIntensity=.1+W2.nightK*2.8;
      fixtures.emissiveIntensity=.07+W2.nightK*1.23;
    });

    ambientSpot(-8.6,-37.4,2.7,1.14,1.229);
    finishLandscape();

    const ring = new THREE2.Mesh(new THREE2.RingGeometry(100, 460, 48, 1), ground.ring);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02;
    scene2.add(ring);
    // 连续的远岸地形让湖面在天际线前自然收拢。
    const ridgePositions=[],ridgeIndices=[];
    const layers=[0,.32,.64,1];
    for(let i=0;i<=144;i++){
      const angle=i*TAU/144;
      const shore=135+12*Math.sin(3*angle+.6)+8*Math.cos(5*angle);
      const height=10+5*Math.sin(3*angle+1.3)+3*Math.cos(7*angle)+1.8*Math.sin(11*angle);
      layers.forEach((layer,j)=>{
        const radius=shore+65*layer;
        ridgePositions.push(Math.cos(angle)*radius,-.8+height*Math.sin(layer*2.24),Math.sin(angle)*radius);
        if(i<144&&j<layers.length-1){
          const a=i*4+j,b=a+4;ridgeIndices.push(a,a+1,b,a+1,b+1,b);
        }
      });
    }
    const ridge=new THREE2.BufferGeometry();
    ridge.setAttribute("position",new THREE2.Float32BufferAttribute(ridgePositions,3));
    ridge.setIndex(ridgeIndices);ridge.computeVertexNormals();
    ground.hills[0].side=THREE2.DoubleSide;
    const horizon=mesh(ridge,ground.hills[0]);horizon.castShadow=false;scene2.add(horizon);
    const ducks = [];
    for (let i = 0; i < 3; i++) {
      const d = new THREE2.Group();
      const body = sph(0.22, "#fdf6e6", 0, 0.05, 0, 8, 6);
      body.scale.set(1, 0.75, 1.4);
      d.add(body);
      d.add(sph(0.13, "#fdf6e6", 0, 0.26, 0.24, 8, 6));
      d.add(cone(0.045, 0.12, "#f0a35c", 0, 0.25, 0.4, 5).rotateX(Math.PI / 2));
      d.add(sph(0.02, "#3a2f28", 0.07, 0.3, 0.32, 5, 5));
      d.add(sph(0.02, "#3a2f28", -0.07, 0.3, 0.32, 5, 5));
      scene2.add(d);
      ducks.push({ g: d, a: rand(0, TAU), r: rand(20, 30), sp: rand(0.03, 0.06) * (i % 2 ? 1 : -1), cx: rand(-6, 6), cz: rand(-4, 6) });
    }
    W2.anim.push((dt, t) => {
      ducks.forEach((d) => {
        d.a += d.sp * dt;
        const x = d.cx + Math.cos(d.a) * d.r, z = d.cz + Math.sin(d.a) * d.r * 0.7;
        d.g.position.set(x, -0.32 + Math.sin(t * 2 + d.a) * 0.015, z);
        d.g.rotation.y = Math.atan2(-Math.sin(d.a) * d.sp, Math.cos(d.a) * d.sp * 0.7);
      });
    });
    const RAIN = [
      { id: "r1", pos: [-0.2, Y.roof + 0.55, -1.2], label: "\u5C4B\u9876\u9AD8\u70B9" },
      { id: "r2", pos: [9, Y.roof - 0.1, -1.2], label: "\u4E1C\u6A90\u6C9F" },
      { id: "r3", pos: [9, 4.6, 4.6], label: "\u4E1C\u5357\u89D2\u7ACB\u7BA1" },
      { id: "r4", pos: [10.6, 0.35, 4.6], label: "\u690D\u8349\u6D45\u6C9F" },
      { id: "r5", pos: [15.2, 0, 5.4], label: "\u9A73\u5CB8\u6D45\u6C34\u533A" }
    ];
    RAIN.forEach((r) => {
      const g = new THREE2.Group();
      g.position.set(r.pos[0], r.pos[1], r.pos[2]);
      const m = new THREE2.MeshStandardMaterial({ color: "#7cc3ea", emissive: "#3f9fd8", emissiveIntensity: 0.9, flatShading: true });
      g.add(sph(0.26, m, 0, 0, 0, 10, 8));
      g.add(cone(0.24, 0.46, m, 0, 0.36, 0, 10));
      g.visible = false;
      scene2.add(g);
      W2.rain.push({ id: r.id, label: r.label, pos: r.pos, g, mat: m, done: false });
    });
    const shaftMat = new THREE2.MeshBasicMaterial({ color: "#ffe0a6", transparent: true, opacity: 0.07, blending: THREE2.AdditiveBlending, depthWrite: false, side: THREE2.DoubleSide, fog: false });
    const bayQuads = [];
    for (let i = 0; i < 4; i++) {
      const z0 = -3.7 + 7.4 / 4 * i + 0.06, z1 = -3.7 + 7.4 / 4 * (i + 1) - 0.06;
      bayQuads.push([[-BX, z0], [-BX, z1], 2.35], [[-BX, z0], [-BX, z1], 1.3]);
    }
    for (let i = 0; i < 8; i++) {
      const x0 = -7.6 + 15.2 / 8 * i + 0.06, x1 = -7.6 + 15.2 / 8 * (i + 1) - 0.06;
      bayQuads.push([[x0, BZ], [x1, BZ], 2.35], [[x0, BZ], [x1, BZ], 1.3]);
    }
    const shaftGeo = new THREE2.BufferGeometry();
    const shaftPos = new Float32Array(bayQuads.length * 12);
    shaftGeo.setAttribute("position", new THREE2.BufferAttribute(shaftPos, 3));
    const sidx = [];
    for (let i = 0; i < bayQuads.length; i++) {
      const k = i * 4;
      sidx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
    shaftGeo.setIndex(sidx);
    const shafts = new THREE2.Mesh(shaftGeo, shaftMat);
    shafts.frustumCulled = false;
    shafts.renderOrder = 5;
    scene2.add(shafts);
    const tmpV = new THREE2.Vector3();
    W2.shafts = {
      mesh: shafts,
      mat: shaftMat,
      update(sunDir2) {
        const L = tmpV.copy(sunDir2).multiplyScalar(-1);
        const ly = Math.min(-0.05, L.y);
        for (let i = 0; i < bayQuads.length; i++) {
          const [a, b, h] = bayQuads[i];
          const y0 = Y.f3 + h;
          const k = i * 12;
          shaftPos[k] = a[0];
          shaftPos[k + 1] = y0;
          shaftPos[k + 2] = a[1];
          shaftPos[k + 3] = b[0];
          shaftPos[k + 4] = y0;
          shaftPos[k + 5] = b[1];
          for (let e = 0; e < 2; e++) {
            const p = e ? b : a;
            let t = (h - 0.02) / -ly;
            if (L.x > 0) t = Math.min(t, (BX - 0.1 - p[0]) / L.x);
            else if (L.x < 0) t = Math.min(t, (-BX + 0.1 - p[0]) / L.x);
            if (L.z > 0) t = Math.min(t, (BZ - 0.1 - p[1]) / L.z);
            else if (L.z < 0) t = Math.min(t, (-BZ + 0.1 - p[1]) / L.z);
            const o = k + 6 + e * 3;
            shaftPos[o] = p[0] + L.x * t;
            shaftPos[o + 1] = y0 + L.y * t;
            shaftPos[o + 2] = p[1] + L.z * t;
          }
        }
        shaftGeo.attributes.position.needsUpdate = true;
      }
    };
    const dustN = 90, dustPos = new Float32Array(dustN * 3), dustSeed = [];
    for (let i = 0; i < dustN; i++) {
      dustPos[i * 3] = rand(-7.6, 1.5);
      dustPos[i * 3 + 1] = Y.f3 + rand(0.15, 2.3);
      dustPos[i * 3 + 2] = rand(-3.6, 3.6);
      dustSeed.push(rand(0, 10));
    }
    const dustGeo = new THREE2.BufferGeometry();
    dustGeo.setAttribute("position", new THREE2.BufferAttribute(dustPos, 3));
    const dustCanvas = document.createElement("canvas");
    dustCanvas.width = dustCanvas.height = 32;
    {
      const dg = dustCanvas.getContext("2d");
      const dr = dg.createRadialGradient(16, 16, 0, 16, 16, 16);
      dr.addColorStop(0, "rgba(255,255,255,1)");
      dr.addColorStop(0.35, "rgba(255,255,255,0.6)");
      dr.addColorStop(1, "rgba(255,255,255,0)");
      dg.fillStyle = dr; dg.fillRect(0, 0, 32, 32);
    }
    const dustTex = new THREE2.CanvasTexture(dustCanvas);
    const dustMat = new THREE2.PointsMaterial({ color: "#fff3d2", size: 0.07, map: dustTex, transparent: true, opacity: 0, blending: THREE2.AdditiveBlending, depthWrite: false, fog: false });
    const dust = new THREE2.Points(dustGeo, dustMat);
    dust.frustumCulled = false;
    scene2.add(dust);
    W2.dust = { mat: dustMat, pos: dustPos, seed: dustSeed, geo: dustGeo };
    const C = (h) => new THREE2.Color(h);
    const K = (seg, u, o) => Object.assign({ seg, u }, o);
    const KEYS = [
      K("dawn", 0, { top: "#1a2249", hor: "#4a4670", sun: "#a9b4f5", si: 0.45, hs: "#4f5a8a", hg: "#3b3a4c", hi: 0.42, fog: "#36385e", deep: "#172648", shal: "#29406a", spark: 0.7, night: 0.9 }),
      K("dawn", 0.38, { top: "#5f86c4", hor: "#f7b58a", sun: "#ffb07a", si: 1, hs: "#c9b9c8", hg: "#8f8290", hi: 0.6, fog: "#e0b0a0", deep: "#3d5f86", shal: "#6d8aa8", spark: 1, night: 0.35 }),
      K("dawn", 1, { top: "#7fb2e0", hor: "#fbe3c0", sun: "#ffe6c0", si: 1.9, hs: "#dfeaf2", hg: "#c4b79c", hi: 0.85, fog: "#f0e2cc", deep: "#5890a8", shal: "#8cc0c6", spark: 1, night: 0 }),
      K("day", 0.5, { top: "#76b2e2", hor: "#f8ecd4", sun: "#fff2d8", si: 2.55, hs: "#f8f1e2", hg: "#d9c7a3", hi: 1.06, fog: "#f7ebd7", deep: "#5795b2", shal: "#9ad0cf", spark: 1.15, night: 0 }),
      K("day", 1, { top: "#80b6e0", hor: "#fae5c2", sun: "#ffecc4", si: 2.45, hs: "#f7eddc", hg: "#d7c199", hi: 1.0, fog: "#f8e3c4", deep: "#5c98ae", shal: "#98c9c8", spark: 1.15, night: 0 }),
      K("dusk", 0, { top: "#8abfe2", hor: "#fde2b2", sun: "#ffe8c0", si: 2.35, hs: "#f6ead6", hg: "#d3b98f", hi: 0.97, fog: "#f9e0ba", deep: "#5f9bb0", shal: "#93c6c8", spark: 1.1, night: 0 }),
      K("dusk", 0.42, { top: "#7fa6d4", hor: "#fdcb8c", sun: "#ffce8a", si: 2.15, hs: "#f7e1c6", hg: "#d0aa82", hi: 0.88, fog: "#fad2a0", deep: "#5a8fa8", shal: "#96bcbc", spark: 1.3, night: 0 }),
      K("dusk", 0.69, { top: "#6a82bc", hor: "#faa268", sun: "#ff9550", si: 1.78, hs: "#efcbb0", hg: "#c09878", hi: 0.75, fog: "#f6b588", deep: "#4f7c9c", shal: "#8ea8b0", spark: 1.5, night: 0.12 }),
      K("dusk", 0.85, { top: "#3d4f8a", hor: "#d38484", sun: "#ff8450", si: 1.12, hs: "#ab9cb6", hg: "#8f7c76", hi: 0.6, fog: "#c08a8a", deep: "#3c5f86", shal: "#6d86a0", spark: 1.35, night: 0.55 }),
      K("dusk", 1, { top: "#1f2a55", hor: "#5b5685", sun: "#9fb2ff", si: 0.5, hs: "#5d6a9c", hg: "#4a4658", hi: 0.46, fog: "#4b4a78", deep: "#1f3358", shal: "#38527a", spark: 0.9, night: 1 }),
      K("night", 0.1, { top: "#141c40", hor: "#3b3a66", sun: "#9fb2ff", si: 0.45, hs: "#4a5688", hg: "#3a3848", hi: 0.42, fog: "#35365e", deep: "#16264a", shal: "#2a3f66", spark: 0.8, night: 1 }),
      K("night", 0.55, { top: "#0e1534", hor: "#272b55", sun: "#9fb2ff", si: 0.42, hs: "#414c7c", hg: "#302f42", hi: 0.4, fog: "#24274c", deep: "#111d3c", shal: "#1e3050", spark: 0.6, night: 1 }),
      K("night", 0.92, { top: "#1a2249", hor: "#4a4670", sun: "#a9b4f5", si: 0.45, hs: "#4f5a8a", hg: "#3b3a4c", hi: 0.42, fog: "#36385e", deep: "#172648", shal: "#29406a", spark: 0.7, night: 0.9 })
    ].map((k) => Object.assign({}, k, { top: C(k.top), hor: C(k.hor), sun: C(k.sun), hs: C(k.hs), hg: C(k.hg), fog: C(k.fog), deep: C(k.deep), shal: C(k.shal) }));
    const sunDir = new THREE2.Vector3(), moonDir = new THREE2.Vector3(), lightDir = new THREE2.Vector3();
    const tmpC = new THREE2.Color();
    const GREY = C("#aeb4bd");
    W2.sunDir = sunDir;
    W2.lightDir = lightDir;
    W2.moonDir = moonDir;
    W2.segTimes = (season) => {
      const sr = season.sunrise * 60, ss = season.sunset * 60;
      return { dawn: [sr - 50, sr + 80], day: [sr + 80, ss - 100], dusk: [ss - 100, ss + 30], night: [ss + 30, sr + 1440 - 50] };
    };
    W2.applySky = (t, env2) => {
      const season = env2 && env2.season || { sunrise: 5.6, sunset: 19.1, maxEl: 72 };
      const weather = env2 && env2.weather || { cloud: 0.12, dim: 0, fog: 1, wind: 0.4 };
      const segs = W2.segTimes(season);
      const at = (k2) => segs[k2.seg][0] + k2.u * (segs[k2.seg][1] - segs[k2.seg][0]);
      const tt0 = (t % 1440 + 1440) % 1440;
      const tt = tt0 < segs.dawn[0] ? tt0 + 1440 : tt0;
      let i = 0;
      while (i < KEYS.length - 2 && tt > at(KEYS[i + 1])) i++;
      const a = KEYS[i], b = KEYS[i + 1];
      const k = smooth(clamp((tt - at(a)) / Math.max(1, at(b) - at(a)), 0, 1));
      const mx = (x, y) => x + (y - x) * k;
      const night = mx(a.night, b.night);
      const dim = weather.dim;
      const u = (t / 60 - season.sunrise) / (season.sunset - season.sunrise);
      const el = Math.sin(Math.PI * u) * season.maxEl * Math.PI / 180;
      const az = Math.PI * u;
      sunDir.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)).normalize();
      const mh = ((t / 60 - season.sunset) % 24 + 24) % 24;
      const mel = 38 * Math.PI / 180, maz = Math.PI * (0.2 + 0.55 * clamp(mh / 12, 0, 1));
      moonDir.set(Math.cos(mel) * Math.cos(maz), Math.sin(mel), Math.cos(mel) * Math.sin(maz)).normalize();
      const dayness = smooth(clamp((Math.sin(el) + 0.08) / 0.14, 0, 1));
      lightDir.copy(moonDir).lerp(sunDir, dayness).normalize();
      skyU.uTop.value.copy(a.top).lerp(b.top, k);
      skyU.uHor.value.copy(a.hor).lerp(b.hor, k);
      skyU.uSunCol.value.copy(a.sun).lerp(b.sun, k).multiplyScalar(1 - dim * 0.75);
      skyU.uSunDir.value.copy(sunDir);
      skyU.uMoonDir.value.copy(moonDir);
      skyU.uStar.value = night * (1 - weather.cloud * 0.9);
      skyU.uCloud.value=.23+weather.cloud*.69;
      skyU.uWind.value = weather.wind;
      skyU.uCloudCol.value.set("#ffffff").lerp(skyU.uHor.value, 0.35).lerp(a.sun, 0.12).multiplyScalar((1 - night * 0.7) * (1 - dim * 0.28));
      skyU.uCloudShade.value.copy(skyU.uTop.value).lerp(GREY, 0.55).multiplyScalar((1 - night * 0.55) * (1 - dim * 0.4));
      sun.position.copy(sun.target.position).addScaledVector(lightDir, 70);
      sun.color.copy(a.sun).lerp(b.sun, k).lerp(GREY, dim * 0.55);
      sun.intensity = mx(a.si, b.si) * (1 - dim * 0.85);
      hemi.color.copy(a.hs).lerp(b.hs, k).lerp(GREY, dim * 0.4);
      hemi.groundColor.copy(a.hg).lerp(b.hg, k).lerp(GREY, dim * 0.4);
      hemi.intensity=(mx(a.hi,b.hi)*1.43+.46)*(1-dim*.19);
      hemi.groundColor.lerp(tmpC.set("#d1baa5"),.22);
      scene2.fog.color.copy(a.fog).lerp(b.fog, k).lerp(GREY, dim * 0.3);
      scene2.fog.near=24/weather.fog;
      scene2.fog.far=152/weather.fog;
      waterU.uSunDir.value.copy(lightDir);
      waterU.uSunCol.value.copy(a.sun).lerp(b.sun, k).multiplyScalar(1 - dim * 0.8);
      waterU.uSkyTop.value.copy(skyU.uTop.value);
      waterU.uSkyHor.value.copy(skyU.uHor.value);
      waterU.uDeep.value.copy(a.deep).lerp(b.deep, k);
      waterU.uShal.value.copy(a.shal).lerp(b.shal, k);
      waterU.uFog.value.copy(scene2.fog.color);
      waterU.uRain.value=weather.rain;
      waterU.uSpark.value = mx(a.spark, b.spark) * (W2.sparkBoost || 1) * (1 - dim * 0.85);
      if (env2 && env2.season && env2.season.water) {
        waterU.uDeep.value.lerp(tmpC.set(env2.season.water[0]), 0.35);
        waterU.uShal.value.lerp(tmpC.set(env2.season.water[1]), 0.35);
      }
      if (env2 && env2.season && env2.season.tint) {
        tmpC.set(env2.season.tint);
        skyU.uTop.value.lerp(tmpC, 0.12);
        skyU.uHor.value.lerp(tmpC, 0.12);
      }
      W2.nightK = night;
      W2.dayness = dayness;
      glass.emissiveIntensity=night*1.18;
      if (W2.sunGlass) W2.sunGlass.emissiveIntensity = night * 0.35;
      W2.bankLights.forEach((l) => {
        l.intensity = night * 45;
      });
      (W2.lampHeads || []).forEach((h) => {
        h.material.emissiveIntensity = night * 1.4;
      });
      for(const lv in W2.intLights)W2.intLights[lv].intensity=(W2.night.inside===+lv?Math.max(night,.25)*28:2+night*17)+dim*14;
      W2.lamp.light.intensity = W2.night.lamp ? 60 : 0;
      W2.lamp.mat.emissiveIntensity = W2.night.lamp ? 1.7 : 0;
      shaftMat.opacity = 0.075 * (1 - night) * (1 - dim);
      dustMat.opacity = 0.75 * (1 - night) * (1 - dim * 0.6);
      W2.shafts.update(lightDir);
    };
    W2.update = (dt, t, camera2) => {
      waterU.uTime.value = t;
      sky.position.copy(camera2.position);
      for (let i = 0; i < W2.anim.length; i++) W2.anim[i](dt, t);
      for (let i = 0; i < dustN; i++) {
        dustPos[i * 3 + 1] += dt * 0.035;
        dustPos[i * 3] += Math.sin(t * 0.4 + dustSeed[i]) * dt * 0.02;
        if (dustPos[i * 3 + 1] > Y.f3 + 2.35) dustPos[i * 3 + 1] = Y.f3 + 0.15;
      }
      dustGeo.attributes.position.needsUpdate = true;

    };
    return W2;
  }

  // ../栖页_湖心岛的一天/src/interiors.js
  var THREE5 = __toESM(require_three());

  // ../栖页_湖心岛的一天/src/figure.js
  var THREE3 = __toESM(require_three());
  // 将同一块骨骼上的静态零件合并，保留各部件的颜色与法线。
  function combineRigidParts(parent){
    const parts=parent.children.filter(p=>p.isMesh&&!p.isInstancedMesh&&p.material.isMeshStandardMaterial&&!p.material.map&&!p.material.transparent&&!p.userData.dynamic);
    if(parts.length<2)return;
    const positions=[],normals=[],colors=[],indices=[];
    for(const part of parts){
      part.updateMatrix();
      const g=part.geometry;
      const p=g.attributes.position,n=g.attributes.normal;
      const start=positions.length/3;
      const color=part.material.color;
      const p3=new THREE.Vector3(),n3=new THREE.Vector3();
      const transform=new THREE.Matrix3().getNormalMatrix(part.matrix);
      for(let i=0;i<p.count;i++){
        p3.fromBufferAttribute(p,i).applyMatrix4(part.matrix);
        n3.fromBufferAttribute(n,i).applyNormalMatrix(transform);
        positions.push(p3.x,p3.y,p3.z);
        normals.push(n3.x,n3.y,n3.z);
        colors.push(color.r,color.g,color.b);
      }
      if(g.index) for(const index of g.index.array)indices.push(start+index);
      else for(let i=0;i<p.count;i++)indices.push(start+i);
      parent.remove(part);
    }
    const geometry=new THREE.BufferGeometry();
    for(const [name,buffer] of [["position",positions],["normal",normals],["color",colors]])
      geometry.setAttribute(name,new THREE.Float32BufferAttribute(buffer,3));
    geometry.setIndex(indices);
    const piece=mesh(geometry,mat("#ffffff",{vertexColors:true,flatShading:false,roughness:.80}));
    parent.add(piece);
  }
  function roundedPart(parent,color,width,height,depth,r,x,y,z){
    const geo=new THREE.BoxGeometry(width,height,depth,6,6,5);
    const points=geo.getAttribute("position"),normals=geo.getAttribute("normal");
    const half=new THREE.Vector3(width/2-r,height/2-r,depth/2-r);
    const lower=half.clone().negate();
    const point=new THREE.Vector3(),inner=new THREE.Vector3();
    for(let i=0;i<points.count;i++){
      point.fromBufferAttribute(points,i);
      inner.copy(point).clamp(lower,half);
      const dir=point.sub(inner).normalize();
      normals.setXYZ(i,dir.x,dir.y,dir.z);
      inner.addScaledVector(dir,r);
      points.setXYZ(i,inner.x,inner.y,inner.z);
    }
    const m=mesh(geo,mat(color,{flatShading:false}),x,y,z);
    parent.add(m);return m;
  }
  function cord(parent,points,r,color,segments=9){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    const shape=new THREE.TubeGeometry(curve,segments,r,6,false);
    const line=mesh(shape,mat(color,{flatShading:false}));parent.add(line);
    return line;
  }
  // 围绕每层截面放样，宽度与前后深度分别控制下颌、颧骨、衣领和面料褶皱。
  function loft(parent,profile,color,sides=24,wrinkle=0){
    const coords=[],idx=[],uv=[];
    for(let row=0;row<profile.length;row++){
      const [y,w,d,offset=0]=profile[row];
      for(let j=0;j<=sides;j++){
        const a=j*TAU/sides,detail=wrinkle*(Math.sin(6*a+2*y)+.56*Math.sin(9*a-4*y));
        coords.push((w+detail)*Math.sin(a),y,offset+(d+detail)*Math.cos(a));
        uv.push(j/sides,row/(profile.length-1));
        if(row&&j){
          const k=row*(sides+1)+j;
          idx.push(k-sides-2,k-sides-1,k,k-sides-2,k,k-1);
        }
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute("position",new THREE.Float32BufferAttribute(coords,3));
    geo.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
    geo.setIndex(idx);geo.computeVertexNormals();
    const ns=geo.getAttribute("normal"),smoothJoin=new THREE.Vector3(),edge=new THREE.Vector3();
    for(let i=0;i<profile.length;i++){
      const a=i*(sides+1),b=a+sides;
      smoothJoin.fromBufferAttribute(ns,a).add(edge.fromBufferAttribute(ns,b)).normalize();
      for(const v of [a,b])ns.setXYZ(v,smoothJoin.x,smoothJoin.y,smoothJoin.z);
    }
    const model=mesh(geo,mat(color,{flatShading:false}));
    parent.add(model);return model;
  }
  const figures=[];
  function makeFigure(o={}){
    const coat=o.coat||"#ba7056",pants=o.pants||"#425667",hair=o.hair||"#332725";
    const skin=o.skin||"#ebb38b",knit=o.scarf||"#d7c69f";
    const tone=(c,s)=>"#"+new THREE.Color(c).multiplyScalar(s).getHexString();
    const cuff=tone(coat,.69),piping=tone(coat,1.13);
    const trim="#d8bf93",canvas="#e8e1d0",dark="#352f27";
    const g=new THREE.Group(),hip=new THREE.Group(),torso=new THREE.Group();
    g.add(hip);
    hip.add(torso);
    // 胸廓以骨盆为支点扭转，脚底仍由腿部关节控制。
    const chestPivot=new THREE.Group();
    hip.add(chestPivot);chestPivot.position.y=.75;
    chestPivot.add(torso);torso.position.y=-.75;
    const soft=(parent,color,x,y,z,w,h,d,turn=0)=>{
      const shape=sph(1,color,x,y,z,12,9,{flatShading:false});
      shape.scale.set(w,h,d);shape.rotation.z=turn;parent.add(shape);return shape;
    };
    const cloth=(parent,color,profile,x,y,z,depth)=>{
      const geo=new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),16);
      const part=mesh(geo,mat(color,{flatShading:false}),x,y,z);
      part.scale.z=depth;parent.add(part);return part;
    };
    soft(hip,pants,0,.751,-.006,.151,.100,.101);
    loft(torso,[[.726,.154,.100],[.748,.17,.114],[.777,.181,.123],[.849,.173,.118],[.922,.165,.113],[1.014,.169,.118],[1.104,.190,.130],[1.17,.203,.126],[1.202,.19,.117],[1.24,.139,.101],[1.282,.076,.071]],coat,28,.0028);
    loft(torso,[[.728,.152,.101],[.740,.173,.112],[.765,.178,.119],[.770,.177,.118]],cuff,24,.002);
    loft(torso,[[1.238,.069,.073],[1.306,.061,.059],[1.379,.064,.065]],skin);
    loft(torso,[[1.242,.115,.101],[1.28,.106,.104],[1.31,.091,.08]],knit);
    for(const s of [-1,1]){
      cord(torso,[[s*.075,1.29,-.088],[s*.126,1.26,-.015],[s*.113,1.234,.089],[s*.040,1.181,.131]],.024,piping);
      cord(torso,[[s*.069,1.225,.114],[s*.073,1.170,.137],[s*.065,1.103,.13]],.0038,"#eadbbe");
      soft(torso,dark,s*.065,1.094,.13,.0055,.014,.006);
      cord(torso,[[s*.141,.933,.071],[s*.118,.876,.091],[s*.064,.820,.116]],.009,cuff);
      cord(torso,[[s*.143,.931,.077],[s*.123,.875,.096],[s*.068,.820,.121]],.0033,piping);
    }
    cord(torso,[[0,.743,.115],[0,.80,.125],[0,.933,.114],[0,1.10,.134],[0,1.185,.126]],.0053,cuff);
    roundedPart(torso,"#c6aa75",.012,.032,.008,.003,0,1.154,.138);
    soft(torso,cuff,0,1.222,-.089,.155,.085,.097);
    soft(torso,piping,0,1.244,-.093,.147,.070,.093);
    if(o.pack){
      const pack=new THREE.Group();torso.add(pack);
      const base=o.pack,edge=tone(base,.69),lid=tone(base,1.20);
      roundedPart(pack,base,.322,.389,.161,.061,0,1.01,-.179);
      roundedPart(pack,edge,.318,.079,.166,.026,0,.855,-.186);
      roundedPart(pack,lid,.265,.143,.068,.024,0,.950,-.258);
      roundedPart(pack,base,.259,.032,.015,.007,0,1.005,-.293);
      roundedPart(pack,"#b99763",.071,.041,.009,.004,0,1.095,-.266);
      roundedPart(pack,tone(base,.48),.098,.019,.012,.004,0,.885,-.29);
      cord(pack,[[-.051,1.18,-.18],[-.048,1.234,-.183],[0,1.248,-.185],[.046,1.234,-.18],[.051,1.18,-.18]],.009,edge);
      for(const s of [-1,1]){
        const x=s*.094;
        roundedPart(pack,edge,.020,.217,.019,.008,x,1.077,-.265);
        roundedPart(pack,trim,.027,.028,.012,.004,x,1.043,-.282);
        cord(torso,[[s*.12,1.14,-.16],[s*.15,1.227,-.059],[s*.141,1.22,.079],[s*.129,1.116,.115],[s*.145,1.007,.081],[s*.15,.91,-.098]],.018,base,17);
        roundedPart(torso,trim,.034,.027,.014,.005,s*.135,1.069,.114);
        cord(pack,[[s*.124,.909,-.291],[s*.119,.896,-.291],[s*.097,.893,-.291]],.0025,trim);
      }
      torso.pack=pack;
    }else if(o.tote){
      roundedPart(torso,o.tote,.175,.215,.075,.024,-.188,.882,-.060);
      cord(torso,[[-.19,.93,-.049],[-.147,1.03,.083],[0,1.134,.138],[.145,1.211,.066],[.133,1.22,-.082],[-.17,.99,-.105]],.012,canvas,18);
    }
    const head=new THREE.Group();
    head.position.set(0,1.478,.021);torso.add(head);
    loft(head,[[-.159,.024,.032,.048],[-.146,.060,.060,.043],[-.122,.089,.082,.029],[-.095,.111,.100,.016],[-.063,.127,.113,.010],[-.030,.136,.123,.002],[.012,.139,.125],[.048,.137,.124],[.09,.132,.125,-.011],[.123,.111,.101,-.016],[.148,.082,.082,-.021],[.158,.018,.021,-.019]],skin,32);
    const lip=tone(skin,.55);
    soft(head,skin,0,-.029,.122,.014,.026,.012);
    soft(head,skin,0,-.042,.134,.019,.012,.013);
    cord(head,[[-.030,-.078,.119],[-.013,-.082,.121],[.003,-.082,.121],[.017,-.081,.121],[.030,-.077,.117]],.0031,"#9e6053");
    soft(head,"#d08c74",0,-.087,.118,.019,.0034,.0028);
    const eyes=[];
    for(const s of [-1,1]){
      soft(head,skin,s*.136,-.033,-.006,.021,.037,.024);
      soft(head,lip,s*.145,-.035,.006,.010,.019,.012);
      const eye=new THREE.Group();
      eye.position.set(s*.050,-.004,.118);
      eye.rotation.y=s*.29;
      head.add(eye);eyes.push(eye);
      soft(eye,"#fff6e8",0,0,0,.024,.011,.0075);
      soft(eye,"#543c2c",0,.0006,.006,.0108,.011,.0044);
      soft(eye,"#251e1b",0,.001,.009,.0066,.0071,.0027);
      soft(eye,"#fffdf6",-.003,.005,.012,.0024,.0024,.001);
      cord(eye,[[-.024,0,0],[-.014,.009,.005],[.001,.012,.006],[.015,.009,.005],[.024,.003,0]],.0023,hair);
      cord(head,[[s*.022,.026,.125],[s*.041,.033,.120],[s*.065,.035,.112],[s*.079,.029,.103]],.004,hair);
      if(o.glasses){
        const rim=mesh(new THREE.TorusGeometry(.034,.003,6,24),mat("#625248"),s*.052,-.002,.139);
        rim.scale.set(1,.81,1);head.add(rim);
        cord(head,[[s*.083,.007,.135],[s*.128,.011,.077],[s*.144,.004,-.009]],.003,dark);
      }
    }
    if(o.glasses)cord(head,[[-.019,.006,.142],[0,.009,.149],[.019,.006,.142]],.003,dark);
    const hairMesh=new THREE.SphereGeometry(1,32,15,0,TAU,0,Math.PI*.76);
    const vertex=hairMesh.attributes.position;
    for(let i=0;i<vertex.count;i++){
      const a=Math.atan2(vertex.getX(i),vertex.getZ(i)),v=1-hairMesh.attributes.uv.getY(i);
      const front=Math.max(0,Math.cos(a));
      const end=2.37-1.29*Math.pow(front,.6)-.14*Math.cos(a-.7)*front;
      const t=v*end;
      vertex.setXYZ(i,.15*Math.sin(t)*Math.sin(a),.014+.174*Math.cos(t),-.019+.159*Math.sin(t)*Math.cos(a));
    }
    hairMesh.computeVertexNormals();head.add(mesh(hairMesh,mat(hair,{flatShading:false})));
    for(let i=0;i<8;i++){
      const s=(i-3.5)/4,highlight=tone(hair,1.02+i%3*.14);
      const tuft=soft(head,highlight,s*.109,.113-.028*s*s+.01*s,.084-.013*s*s,.032,.059-.012*Math.abs(s),.030,-.90+.07*s);
      tuft.rotation.x=-.54;
    }
    for(const s of [-1,1]){
      soft(head,hair,s*.129,.035,.036,.015,.063,.026,s*.07);
      for(let j=0;j<3;j++){
        const x=s*(.095+j*.009);
        cord(head,[[x,.134,-.05],[x*1.23,.081,-.065],[x*1.18,.008,-.091],[x*.92,-.071,-.099]],.007,tone(hair,1.18));
      }
    }
    if(o.longHair){
      soft(head,hair,0,-.066,-.128,.106,.152,.059,.023);
      soft(head,hair,.033,-.185,-.161,.051,.103,.053,.25);
      soft(head,knit,.012,-.139,-.159,.055,.012,.056);
    }
    if(o.hat){
      soft(head,o.hat,0,.121,-.014,.160,.085,.157);
      soft(head,o.hat,0,.088,.154,.125,.013,.093);
      soft(head,canvas,0,.137,.132,.029,.020,.009);
    }
    const mkLeg=x=>{
      const thigh=new THREE.Group(),knee=new THREE.Group(),ankle=new THREE.Group();
      thigh.position.set(x,.748,0);hip.add(thigh);
      knee.position.y=-.341;thigh.add(knee);
      ankle.position.y=-.342;knee.add(ankle);
      thigh.joint=knee;thigh.ankle=ankle;
      cloth(thigh,pants,[[.005,-.382],[.053,-.365],[.066,-.34],[.067,-.30],[.067,-.257],[.078,-.16],[.084,-.081],[.084,-.02],[.072,.038],[0,.074]],0,0,0,1.03);
      soft(knee,pants,0,0,.002,.066,.067,.065);
      loft(knee,[[-.307,.050,.050],[-.291,.054,.053],[-.275,.052,.053],[-.256,.056,.054],[-.204,.058,.062,-.006],[-.125,.066,.071,-.009],[-.078,.066,.068],[-.03,.063,.062],[.017,.064,.063]],pants,16,.0012);
      cloth(knee,tone(pants,.77),[[.049,-.311],[.056,-.310],[.056,-.282],[.053,-.277]],0,0,0,.97);
      const shoe="#e1daca";
      soft(ankle,shoe,0,-.014,.044,.061,.046,.119);
      roundedPart(ankle,"#d6cbb4",.119,.025,.216,.011,0,-.049,.041);
      soft(ankle,"#56645c",0,-.008,-.036,.060,.050,.038);
      soft(ankle,"#baad97",0,.016,.027,.045,.032,.057);
      for(const z of [.012,.035,.054,.071])ankle.add(box(.065,.006,.008,"#fff9ec",0,.047-.22*z,z));
      for(const s of [-1,1])cord(ankle,[[s*.057,-.012,-.024],[s*.059,-.004,.025],[s*.056,-.014,.080]],.005,"#906956");
      return thigh;
    };
    const mkArm=side=>{
      const upper=new THREE.Group(),lower=new THREE.Group();
      upper.position.set(.187*side,1.169,0);torso.add(upper);
      lower.position.y=-.243;upper.add(lower);upper.joint=lower;
      cloth(upper,coat,[[0,-.274],[.047,-.26],[.053,-.24],[.057,-.222],[.055,-.208],[.060,-.181],[.060,-.148],[.066,-.079],[.072,-.025],[.069,.008],[.051,.037],[.028,.05],[0,.057]],0,0,0,1.08);
      soft(lower,coat,0,0,0,.056,.059,.059);
      cloth(lower,coat,[[0,-.202],[.041,-.196],[.053,-.175],[.053,-.153],[.049,-.14],[.057,-.13],[.056,-.114],[.06,-.064],[.054,-.01],[.048,.012],[0,.026]],0,0,0,1);
      cloth(lower,cuff,[[.039,-.206],[.045,-.201],[.046,-.169],[.049,-.166]],0,0,0,.93);
      soft(lower,skin,0,-.233,0,.029,.042,.034,-side*.08);
      soft(lower,skin,-side*.022,-.232,.025,.014,.024,.017,-side*.16);
      for(let i=0;i<4;i++)soft(lower,skin,-side*.009,-.26,.023-i*.015,.016,.021-.002*Math.abs(1-i),.009);
      return upper;
    };
    const legL=mkLeg(.081),legR=mkLeg(-.081),armL=mkArm(1),armR=mkArm(-1);
    if(o.pin)soft(torso,knit,.088,1.124,.117,.012,.012,.006);
    if (o.cute) {
      head.scale.setScalar(1.14);
      for (const e of eyes) e.userData.sy = 1.22;
      for (const s of [-1, 1]) soft(head, "#f0a396", s * 0.088, -0.058, 0.094, 0.027, 0.017, 0.012);
    }
    const bones=[];
    g.traverse(n=>{if(n.isGroup)bones.push(n);});
    bones.forEach(combineRigidParts);
    g.traverse(n=>{ if(n.isMesh) n.userData.noSnow = true; });
    const f={group:g,hip,head,legL,legR,kneeL:legL.joint,kneeR:legR.joint,armL,armR,chestPivot,torso,eyes,offset:figures.length*1.931};
    figures.push(f);
    return f;
  }

  function gaitPose(f,phase,weight,running,stairs=false){
    const travel=lerp(1.36,2.48,running);
    const stance=lerp(.583,.33,running);
    const stride=travel*stance;
    const wave=Math.cos(phase);
    const tilt=.047*wave*weight;
    const stepHeight=lerp(.030,.052,running);
    const hipDrop=.065+stepHeight*Math.cos(2*phase-.42);
    f.hip.position.y-=weight*hipDrop;
    f.hip.position.x=.018*Math.sin(phase)*weight;
    f.hip.rotation.z=tilt*.42;
    f.chestPivot.rotation.y=-wave*weight*lerp(.105,.21,running);
    f.chestPivot.rotation.z=-tilt*.66;
    f.chestPivot.rotation.x+=lerp(.075,.235,running)*weight;
    for(const [i,leg] of [f.legL,f.legR].entries()){
      const cycle=(phase/TAU+i*.5)%1;
      const side=i===0?1:-1;
      const arm=i===0?f.armL:f.armR;
      let forward,lift,pitch;
      if(cycle<stance){
        const t=cycle/stance;
        forward=stride*(.5-t);
        const heel=clamp(1-t*4.6,0,1),toe=clamp((t-.71)/.29,0,1);
        lift=.015*heel+.070*toe*toe;
        pitch=-.16*heel+.52*toe*toe;
      }else{
        const t=(cycle-stance)/(1-stance);
        const swing=Math.sin(Math.PI*t);
        forward=stride*(smooth(t)-.5)-.14*Math.sin(TAU*t)*(.4+.6*running);
        lift=.061*(1-t)+lerp(.102,.256,running)*swing*swing*(1.22-.55*t)+(stairs?.095*swing:0);
        pitch=.53*(1-t)-.12*t+.28*Math.sin(TAU*t);
      }
      const drop=.685-hipDrop-lift;
      const l=clamp(Math.hypot(drop,forward),.06,.682);
      const bend=Math.acos(clamp((l*l-.341*.341-.342*.342)/(2*.341*.342),-1,1));
      const thigh=-Math.atan2(forward,drop)-Math.atan2(.342*Math.sin(bend),.341+.342*Math.cos(bend));
      leg.rotation.x=lerp(leg.rotation.x,thigh,weight);
      leg.rotation.z=side*.008*weight;
      leg.joint.rotation.x=lerp(leg.joint.rotation.x,bend,weight);
      leg.ankle.rotation.x=(pitch-thigh-bend)*weight;
      leg.ankle.rotation.y=side*.06;
      if(!f.holding){
        arm.rotation.x+=weight*(side*wave*lerp(.35,.68,running)+.12);
        arm.rotation.z+=weight*side*(.052+.07*running);
        arm.joint.rotation.x-=weight*lerp(.14,.97,running);
      }
    }
    if(f.torso.pack){
      f.torso.pack.position.y=.012*weight*Math.sin(phase*2+.16);
      f.torso.pack.rotation.z=-tilt*.66;
    }
  }
  function jumpPose(f,jump){
    const {elapsed,load,duration,settle,lead}=jump;
    const end=elapsed-load-duration;
    const t=clamp((elapsed-load)/duration,0,1);
    const leaving=elapsed<load;
    const strain=leaving?Math.sin(Math.PI*elapsed/load):end<0?0:Math.pow(Math.sin(Math.PI*Math.pow(clamp(end/settle,0,1),.68)),1.5);
    const airborne=Math.sin(Math.PI*t);
    const reach=smooth(clamp((elapsed-load*.42)/(load*.61),0,1))*(1-smooth(clamp((t-.6)/.4,0,1)));
    const mix=leaving?smooth(clamp(elapsed/(load*.42),0,1)):end<=0?1:1-smooth(clamp(end/settle,0,1));
    f.hip.position.y=lerp(f.hip.position.y,-.145*strain+.012*airborne,mix);
    f.chestPivot.rotation.x=lerp(f.chestPivot.rotation.x,.36*strain+.12*airborne,mix);
    f.chestPivot.rotation.y*=1-mix;
    f.hip.rotation.z*=1-mix;
    f.head.rotation.x=lerp(f.head.rotation.x,-.19*strain-.105*airborne,mix);
    const crouchBend=2*Math.acos(clamp((.683-.145*strain)/.683,0,1));
    for(const [i,leg] of [f.legL,f.legR].entries()){
      const side=i===0?1:-1;
      const leading=side===lead;
      const arm=i===0?f.armL:f.armR;
      const thigh=-crouchBend*.5+airborne*(leading?-1.02:-.26);
      const knee=crouchBend+airborne*(leading?1.17:1.02);
      leg.rotation.x=lerp(leg.rotation.x,thigh,mix);
      leg.joint.rotation.x=lerp(leg.joint.rotation.x,knee,mix);
      leg.ankle.rotation.x=lerp(leg.ankle.rotation.x,-thigh-knee+.39*airborne,mix);
      arm.rotation.x=lerp(arm.rotation.x,.64*strain-(leading?.28:1.38)*reach-.18*airborne,mix);
      arm.rotation.z=lerp(arm.rotation.z,side*(.11+.40*airborne+.13*strain),mix);
      arm.joint.rotation.x=lerp(arm.joint.rotation.x,-.23-.52*airborne,mix);
    }
  }

  var POSES = {
    stand: { hipY: 0, hipRX: 0, legL: 0, legR: 0, kneeL: 0, kneeR: 0, armL: 0, armR: 0, armLZ: 0.06, armRZ: -0.06, headRX: 0 },
    sit: { hipY: -0.27, hipRX: 0, legL: -1.5708, legR: -1.5708, kneeL: 1.38, kneeR: 1.38, armL: -0.55, armR: -0.55, armLZ: 0.05, armRZ: -0.05, headRX: 0 },
    slide: { hipY: -.26, hipRX: -.08, legL: -1.61, legR: -1.61, kneeL: .13, kneeR: .13, armL: -0.5, armR: -0.5, armLZ: 0.25, armRZ: -0.25, headRX: 0.12 },
    crouch: { hipY: -0.4, hipRX: 0.42, legL: -1.85, legR: -1.85, kneeL: 2.25, kneeR: 2.25, armL: -0.7, armR: -0.7, armLZ: 0.1, armRZ: -0.1, headRX: -0.25 },
    lie: { hipY: 0.17, hipRX: -1.5708, legL: 0.06, legR: -0.06, kneeL: 0.12, kneeR: 0.05, armL: -0.25, armR: -0.25, armLZ: 1.15, armRZ: -1.15, headRX: 0.1 },
    recline: { hipY: -0.27, hipRX: -0.62, legL: -1.25, legR: -1.2, kneeL: 0.55, kneeR: 0.5, armL: 0.35, armR: 0.35, armLZ: 0.55, armRZ: -0.55, headRX: 0.28 },
    hold: { hipY: 0, hipRX: -0.05, legL: 0, legR: 0, kneeL: 0, kneeR: 0, armL: -1.15, armR: -1.15, armLZ: -0.32, armRZ: 0.32, headRX: 0.22 },
    lean: { hipY: 0, hipRX: 0.2, legL: 0.05, legR: -0.05, kneeL: 0, kneeR: 0, armL: -1, armR: -1, armLZ: -0.1, armRZ: 0.1, headRX: -0.05 },
    read: { hipY: -0.27, hipRX: 0.1, legL: -1.5708, legR: -1.5708, kneeL: 1.35, kneeR: 1.35, armL: -1.1, armR: -1.1, armLZ: -0.25, armRZ: 0.25, headRX: 0.38 }
  };
  var POSE_KEYS = Object.keys(POSES.stand);
  function applyJoints(f, J) {
    f.hip.position.y = J.hipY;
    const lying=J.hipRX<-.75;
    f.hip.rotation.x=lying?J.hipRX:0;
    f.chestPivot.rotation.x=lying?0:J.hipRX;
    f.chestPivot.rotation.y=0;
    f.chestPivot.rotation.z=0;
    f.legL.rotation.x = J.legL;
    f.legR.rotation.x = J.legR;
    f.kneeL.rotation.x = J.kneeL;
    f.kneeR.rotation.x = J.kneeR;
    f.armL.rotation.set(0,0,0);
    f.armR.rotation.set(0,0,0);
    f.armL.joint.rotation.set(0,0,0);
    f.armR.joint.rotation.set(0,0,0);
    f.armL.rotation.x = J.armL;
    f.armR.rotation.x = J.armR;
    f.armL.rotation.z = J.armLZ;
    f.armR.rotation.z = J.armRZ;
    f.armL.joint.rotation.x=-.15-.23*Math.max(0,-J.armL);
    f.armR.joint.rotation.x=-.15-.23*Math.max(0,-J.armR);
    f.head.rotation.x=J.headRX;
  }
  var ACTIONS = {
    wave: { dur: 1.8, armR: -2.75, armRZ: -0.45, wob: 0.35, wobF: 9 },
    stretch: { dur: 2.2, armL: -2.95, armR: -2.95, armLZ: 0.28, armRZ: -0.28, hipRX: -0.16, headRX: -0.32 },
    cheer: { dur: 1.6, armL: -2.8, armR: -2.8, armLZ: 0.4, armRZ: -0.4, hop: 0.1 },
    bow: { dur: 1.6, hipRX: 0.5, headRX: 0.35, armL: -0.3, armR: -0.3 },
    pet: { dur: 1.8, armR: -1.3, armRZ: 0.1, wob: 0.2, wobF: 8, headRX: 0.3 },
    clap: { dur: 1.5, armL: -1.3, armR: -1.3, armLZ: -0.35, armRZ: 0.35, wob: 0.3, wobF: 11 },
    grill: {dur:.9,armR:-1.26,armRZ:-.17,hipRX:.12,headRX:.22},
    feed: { dur: 1.6, armR: -1.05, armRZ: 0.15, headRX: 0.35 }
  };
  function sitPose(f, on) {
    f.hip.position.y = on ? -0.27 : 0;
    if (on) {
      for(const leg of [f.legL,f.legR]){
        leg.rotation.x=-1.41;
        leg.joint.rotation.x=1.42;
        leg.ankle.rotation.x=-.01;
      }
      f.armL.rotation.x = -0.5;
      f.armR.rotation.x = -0.5;
    }
  }

  // ../栖页_湖心岛的一天/src/paper.js
  var THREE4 = __toESM(require_three());
  var NET = [
    [[-1, -1], [0, -1], [-0.5, -0.5]],
    [[-1, -1], [-0.5, -0.5], [0, 0]],
    [[0, -1], [1, -1], [0, 0]],
    [[1, -1], [1, 0], [0, 0]],
    [[1, 0], [1, 1], [0, 0]],
    [[1, 1], [0, 1], [0, 0]],
    [[0, 1], [-1, 1], [0, 0]],
    [[-1, 1], [-1, 0], [0, 0]],
    [[-1, 0], [-1, -1], [0, 0]]
  ];
  var CRANE = [
    [[0.1, 0.02, 0], [0.2, 0.12, 0], [0.36, 0.34, 0]],
    [[0.36, 0.34, 0], [0.46, 0.28, 0], [0.33, 0.27, 0]],
    [[-0.1, 0.02, 0], [-0.2, 0.12, 0], [-0.4, 0.32, 0]],
    [[0.1, 0.02, 0], [0.2, 0.12, 0], [0, 0.16, 0]],
    [[-0.1, 0.02, 0], [-0.2, 0.12, 0], [0, 0.16, 0]],
    [[0.18, 0.1, 0], [0, 0.16, 0], [0, 0.24, 0.36]],
    [[-0.18, 0.1, 0], [0, 0.16, 0], [0, 0.24, 0.36]],
    [[0.18, 0.1, 0], [0, 0.16, 0], [0, 0.24, -0.36]],
    [[-0.18, 0.1, 0], [0, 0.16, 0], [0, 0.24, -0.36]]
  ];
  var CRANE3 = CRANE.map((t, i) => t.map((p) => {
    if (i === 0) return [0.1, 0.02, 0];
    if (i === 1) return p[0] === 0.36 ? [0.4, 0.06, 0] : p[0] === 0.46 ? [0.48, 0.02, 0] : [0.38, 0, 0];
    if (i === 2) return [p[0] * 1.05, 0.02 + Math.abs(p[0]) * 0.1, 0];
    if (i === 5 || i === 6) return [p[0], p[1], 0.04];
    if (i === 7 || i === 8) return [p[0], p[1], -0.04];
    return p;
  }));
  var CRANE3_FIX = CRANE3.map((t, i) => {
    if (i === 0) return [[0.1, 0.02, 0], [0.24, 0.04, 0], [0.4, 0.06, 0]];
    if (i === 2) return [[-0.1, 0.02, 0], [-0.24, 0.04, 0], [-0.42, 0.06, 0]];
    if (i === 5 || i === 6) return [[t[0][0], t[0][1], 0.04], [0, 0.16, 0.04], [0, 0.46, 0.06]];
    if (i === 7 || i === 8) return [[t[0][0], t[0][1], -0.04], [0, 0.16, -0.04], [0, 0.46, -0.06]];
    return t;
  });
  function stageArrays(scale) {
    const flat = (pts) => pts.map(([x, y]) => [x * scale, 0, y * scale]);
    const s0 = [];
    NET.forEach((t) => t.forEach((p) => s0.push([p[0], p[1]])));
    const s1 = s0.map(([x, y]) => y > x + 1e-6 ? [y, x] : [x, y]);
    const s2 = s1.map(([x, y]) => x + y < -1e-6 ? [-y, -x] : [x, y]);
    const to3 = (tris) => {
      const a = [];
      tris.forEach((t) => t.forEach((p) => a.push([p[0] * scale, p[1] * scale, p[2] * scale])));
      return a;
    };
    return [flat(s0), flat(s1), flat(s2), to3(CRANE3_FIX), to3(CRANE)];
  }
  var CRANE_STAGES = ["\u4E00\u5F20\u6B63\u65B9\u5F62\u7684\u7EB8", "\u5BF9\u89D2\u5BF9\u6298", "\u518D\u5BF9\u6298\u4E00\u6B21", "\u628A\u8116\u5B50\u548C\u5C3E\u5DF4\u62C9\u51FA\u6765", "\u7FC5\u8180\u538B\u5E73\uFF0C\u9E64\u5C31\u7ACB\u8D77\u6765\u4E86"];
  function makeCrane(color = "#f7c6c0", scale = 0.28) {
    const stages = stageArrays(scale);
    const n = stages[0].length;
    const pos = new Float32Array(n * 3);
    const geo = new THREE4.BufferGeometry();
    geo.setAttribute("position", new THREE4.BufferAttribute(pos, 3));
    const m = new THREE4.Mesh(geo, new THREE4.MeshStandardMaterial({ color, roughness: 0.8, side: THREE4.DoubleSide, flatShading: true }));
    m.castShadow = true;
    m.receiveShadow = true;
    m.frustumCulled = false;
    const write2 = (arr, lift) => {
      for (let i = 0; i < n; i++) {
        pos[i * 3] = arr[i][0];
        pos[i * 3 + 1] = arr[i][1] + lift;
        pos[i * 3 + 2] = arr[i][2];
      }
      geo.attributes.position.needsUpdate = true;
      geo.computeVertexNormals();
    };
    write2(stages[0], 4e-3);
    return {
      mesh: m,
      stages,
      level: 0,
      /* 在两级之间插值，k ∈ [0,1] */
      set(k) {
        const i = Math.min(stages.length - 2, Math.floor(k));
        const t = k - i, a = stages[i], b = stages[i + 1];
        const out = [];
        for (let v = 0; v < n; v++) out.push([a[v][0] + (b[v][0] - a[v][0]) * t, a[v][1] + (b[v][1] - a[v][1]) * t, a[v][2] + (b[v][2] - a[v][2]) * t]);
        write2(out, Math.sin(Math.PI * t) * 0.05 * (i < 2 ? 1 : 0.6));
        this.level = k;
      }
    };
  }
  var STAR_STAGES = ["\u4E00\u6761\u957F\u7EB8\u6761", "\u5BF9\u6298\u6210\u7EC6\u6761", "\u6253\u4E00\u4E2A\u4E94\u89D2\u7ED3", "\u628A\u4E94\u4E2A\u89D2\u634F\u9F13\uFF0C\u661F\u661F\u5C31\u51FA\u6765\u4E86"];
  function makeStar(color = "#fbe3a8", scale = 1) {
    const g = new THREE4.Group();
    const inner = new THREE4.Group();
    inner.scale.setScalar(scale);
    g.add(inner);
    const mat2 = new THREE4.MeshStandardMaterial({ color, roughness: 0.8, side: THREE4.DoubleSide, flatShading: true });
    const s0 = new THREE4.Mesh(new THREE4.BoxGeometry(0.56, 4e-3, 0.085), mat2);
    const s1 = new THREE4.Mesh(new THREE4.BoxGeometry(0.56, 8e-3, 0.042), mat2);
    const s2 = new THREE4.Mesh(new THREE4.CylinderGeometry(0.062, 0.062, 0.03, 5), mat2);
    const sh = new THREE4.Shape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 0.036 : 0.078, a = i / 10 * Math.PI * 2 + Math.PI / 2;
      if (i) sh.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      else sh.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    sh.closePath();
    const sg = new THREE4.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.022, bevelSegments: 2 });
    sg.translate(0, 0, -0.015);
    const s3 = new THREE4.Mesh(sg, mat2);
    s3.position.y = 0.08;
    [s0, s1, s2, s3].forEach((m) => {
      m.castShadow = true;
      m.receiveShadow = true;
      m.visible = false;
      inner.add(m);
    });
    const parts = [s0, s1, s2, s3];
    return {
      mesh: g,
      parts,
      level: 0,
      set(k) {
        const i = Math.min(parts.length - 1, Math.round(k));
        parts.forEach((m, j) => {
          m.visible = j === i;
        });
        this.level = k;
      }
    };
  }
  function smallCrane(color) {
    const c = makeCrane(color, 0.11);
    c.set(4);
    return c.mesh;
  }
  function smallStar(color) {
    const s = makeStar(color);
    s.set(3);
    return s.mesh;
  }

  // ../栖页_湖心岛的一天/src/interiors.js
  var PALETTE = ["#e07a5f", "#f2c14e", "#8fbf8a", "#6f9fb5", "#c98bb0", "#e8a87c", "#7fae8b", "#b08968", "#5b7fa6"];
  function buildInteriors(scene2) {
    const I2 = { groups: {}, marks: {}, npc: {} };
    [1, 2, 3].forEach((lv) => {
      const g = new THREE5.Group();
      g.visible = false;
      scene2.add(g);
      I2.groups[lv] = g;
    });
    const table = (g, x, z, w, d, y, top = "#d9a56c", h = 0.75) => {
      g.add(box(w, 0.06, d, top, x, y + h - 0.03, z));
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => g.add(box(0.08, h - 0.06, 0.08, "#b98349", x + a * (w / 2 - 0.1), y + (h - 0.06) / 2, z + b * (d / 2 - 0.1))));
    };
    const stool = (g, x, z, y, c = "#c9a26b") => {
      g.add(cyl(0.2, 0.2, 0.05, c, x, y + 0.45, z, 10));
      g.add(cyl(0.05, 0.08, 0.43, "#a9805a", x, y + 0.215, z, 6));
    };
    const chair=(g,x,z,y,rotY,c="#c9a26b")=>{
      const ch=new THREE.Group();ch.position.set(x,y,z);ch.rotation.y=rotY;g.add(ch);
      roundedPart(ch,"#9b714a",.46,.054,.46,.018,0,.427,0);
      roundedPart(ch,"#7d8568",.435,.056,.396,.026,0,.464,.018);
      for(const a of [-1,1]){
        for(const b of [-1,1])cord(ch,[[.195*a,0,b*.213],[.178*a,.225,b*.171],[.174*a,.446,b*.168]],.022,"#70533d",5);
        cord(ch,[[a*.178,.431,-.201],[a*.183,.74,-.251],[a*.193,.899,-.273]],.022,"#855a39",5);
        ch.add(box(.035,.032,.39,"#87613f",a*.178,.21,0));
      }
      for(const y of [.733,.84]){
        const rest=roundedPart(ch,c,.466,.095,.037,.015,0,y,-.247-(y-.733)*.16);rest.rotation.x=-.155;
      }
      combineRigidParts(ch);
    };
    const notebook=(g,x,y,z,index)=>{
      const set=new THREE.Group();g.add(set);
      set.position.set(x,y+.751,z);set.rotation.y=.08*(index%3-1);
      const cover=["#9f6b54","#5e816f","#636f81","#96744c","#7b9984"][index];
      for(const h of [.003,.033])roundedPart(set,cover,.26,.005,.297,.002,0,h,0);
      set.add(box(.246,.026,.285,"#ebe0c7",.002,.018,0));
      set.add(box(.012,.036,.297,cover,-.125,.018,0));
      set.add(box(.071,.002,.039,"#eee3ce",.044,.036,.081));
      set.add(box(.026,.002,.056,"#bc6949",.058,.013,-.152));
      const pencil=cyl(.005,.005,.174,"#b98246",.177,.007,0,8);
      pencil.rotation.x=Math.PI/2;set.add(pencil);
      const tip=cone(.005,.023,"#6d4a32",.177,.007,.098,8);tip.rotation.x=Math.PI/2;set.add(tip);
      combineRigidParts(set);
    };
    const deskLamp=(g,x,y,z)=>{
      const lamp=new THREE.Group();lamp.position.set(x,y+.75,z);g.add(lamp);
      const stem="#665140",brass="#c39b60";
      lamp.add(cyl(.093,.11,.021,stem,0,.012,0,24));
      lamp.add(cyl(.049,.068,.012,brass,0,.027,0,20));
      cord(lamp,[[0,.031,0],[0,.258,0],[-.024,.353,-.012],[-.095,.393,-.06],[-.143,.371,-.088]],.009,stem);
      lamp.add(cyl(.032,.041,.052,brass,-.143,.348,-.088,16));
      loft(lamp,[[.231,.126,.126,-.088],[.237,.127,.127,-.088],[.316,.061,.061,-.088],[.325,.029,.029,-.088],[.325,0,0,-.088]],"#526958",28).position.x=-.143;
      lamp.add(cyl(.128,.128,.006,brass,-.143,.233,-.088,32));
      combineRigidParts(lamp);
      lamp.add(cyl(.121,.121,.004,mat("#fbefcf",{emissive:"#ffce7d",emissiveIntensity:.36}),-.143,.229,-.088,32));
    };

    const plant = (g, x, z, y, s = 1) => {
      g.add(cyl(0.24 * s, 0.18 * s, 0.36 * s, "#d98f6a", x, y + 0.18 * s, z, 8));
      for (let i = 0; i < 7; i++) {
        const a = i / 7 * TAU;
        const l = cone(0.09 * s, rand(0.5, 0.85) * s, i % 2 ? "#8fbf8a" : "#a5cc97", x + Math.cos(a) * 0.1 * s, y + 0.62 * s, z + Math.sin(a) * 0.1 * s, 5);
        l.rotation.z = Math.cos(a) * 0.35;
        l.rotation.x = -Math.sin(a) * 0.35;
        g.add(l);
      }
    };
    const shelf = (g, x, z, y, o) => {
      const s = new THREE5.Group();
      s.position.set(x, y, z);
      s.rotation.y = o.rotY || 0;
      const { w, d, h } = o, n = o.n || 3, c = o.color || "#d9b07a";
      s.add(box(w, h, 0.04, c, 0, h / 2, -d / 2 + 0.02));
      s.add(box(0.04, h, d, c, -w / 2 + 0.02, h / 2, 0));
      s.add(box(0.04, h, d, c, w / 2 - 0.02, h / 2, 0));
      s.add(box(w, 0.04, d, c, 0, h - 0.02, 0));
      s.add(box(w, 0.04, d, c, 0, 0.02, 0));
      const levels = [];
      for (let k = 1; k <= n; k++) {
        const ly = h * k / (n + 1);
        s.add(box(w - 0.06, 0.035, d - 0.03, c, 0, ly, 0.01));
        levels.push(ly);
      }
      g.add(s);
      return { group: s, levels };
    };
    const bookRow = (parent, w, y, z, n, depth = 0.2) => {
      let x = -w / 2 + 0.08;
      while (x < w / 2 - 0.12 && n-- > 0) {
        const bw = rand(0.05, 0.09), bh = rand(0.22, 0.31);
        const b = box(bw, bh, depth, pick(PALETTE), x + bw / 2, y + bh / 2, z);
        if (Math.random() < 0.12) b.rotation.z = 0.25;
        parent.add(b);
        x += bw + 8e-3;
      }
    };
    {
      const g = I2.groups[1], y = Y.f1;
      g.add(box(15.7, 0.02, 7.7, "#e7cba0", 0, y + 0.011, 0));
      g.add(box(4.8, 0.02, 2.8, "#e9b89a", -0.2, y + 0.03, -1.3));
      table(g, -0.2, -1.3, 3.6, 1.4, y);
      I2.books = {};
      BOOKS.forEach((b, i) => {
        const bg = new THREE5.Group();
        bg.position.set(-1.2 + i * 1, y + 0.785, -1.3);
        bg.rotation.y = [0.12, -0.08, 0.2][i];
        bg.add(box(0.36, 0.05, 0.26, b.color, 0, 0, 0));
        bg.add(box(0.33, 0.036, 0.24, "#fdf8ec", 0.014, 0, 0));
        bg.add(box(0.05, 0.052, 0.26, b.color, -0.165, 0, 0));
        const mk = new THREE5.Group();
        bg.add(mk);
        g.add(bg);
        I2.books[b.id] = bg;
        I2.marks[b.id] = mk;
      });
      [[-1.3, -2.35], [0.9, -2.35], [-1.3, -0.25], [0.9, -0.25]].forEach((p) => stool(g, p[0], p[1], y));
      for (const x of [-6, -3, 0, 3, 6]) {
        table(g, x, 3.25, 1.7, 0.7, y);
        chair(g, x, 2.55, y, 0);
        deskLamp(g,x+.574,y,3.379);
        notebook(g,x-.07,y,3.157,(x+6)/3);
      }
      const s1 = shelf(g, 4.4, -3.62, y, { w: 6.4, d: 0.36, h: 0.86, n: 1, rotY: 0 });
      bookRow(s1.group, 6.2, 0.04, 0.02, 60);
      bookRow(s1.group, 6.2, 0.86, 0, 40, 0.18);
      const s2 = shelf(g, -7.58, -2.85, y, { w: 1.7, d: 0.4, h: 2.1, n: 4, rotY: Math.PI / 2 });
      s2.levels.forEach((ly) => bookRow(s2.group, 1.5, ly + 0.02, 0.02, 16));
      bookRow(s2.group, 1.5, 0.04, 0.02, 16);
      plant(g, -7.3, 2, y, 1.1);
      const lin = makeFigure({ coat:"#668fa6",pants:"#5b6267",hair:"#3d322c",longHair:true,scarf:"#e8c88e",glasses:true,tote:"#c9ad85" });
      lin.group.position.set(3.2, y, -2.4);
      lin.group.rotation.y = -Math.PI / 4;
      g.add(lin.group);
      I2.npc.lin = lin;
    }
    {
      const g = I2.groups[2], y = Y.f2;
      g.add(box(15.7, 0.02, 7.7, "#ecd3a8", 0, y + 0.011, 0));
      g.add(box(3.4, 0.02, 3, "#bcd6c2", -3.6, y + 0.03, 0.4));
      table(g, -3.6, 0.4, 2, 1.6, y);
      stool(g, -3.6, 1.55, y);
      stool(g, -3.6, -0.75, y);
      const board = new THREE5.Group();
      board.position.set(-3.6, y + 0.765, 0.4);
      board.add(box(0.66, 0.03, 0.66, "#e2b877", 0, 0, 0));
      const gridTex = canvasTex(512, 512, (c, w, h) => {
        c.fillStyle = "#f0cf93";
        c.fillRect(0, 0, w, h);
        c.strokeStyle = "#6b4f35";
        c.lineWidth = 2.2;
        const pad = 34, st = (w - pad * 2) / 14;
        for (let i = 0; i < 15; i++) {
          c.beginPath();
          c.moveTo(pad + i * st, pad);
          c.lineTo(pad + i * st, h - pad);
          c.stroke();
          c.beginPath();
          c.moveTo(pad, pad + i * st);
          c.lineTo(w - pad, pad + i * st);
          c.stroke();
        }
        c.fillStyle = "#6b4f35";
        [[3, 3], [3, 11], [7, 7], [11, 3], [11, 11]].forEach(([a, b]) => {
          c.beginPath();
          c.arc(pad + a * st, pad + b * st, 5, 0, TAU);
          c.fill();
        });
      });
      const grid = new THREE5.Mesh(new THREE5.PlaneGeometry(0.58, 0.58), new THREE5.MeshBasicMaterial({ map: gridTex }));
      grid.rotation.x = -Math.PI / 2;
      grid.position.y = 0.0165;
      board.add(grid);
      const stones = new THREE5.Group();
      board.add(stones);
      g.add(board);
      const step = 0.58 / 14;
      I2.board = {
        group: board,
        stones,
        step,
        pos: (i, j) => [(i - 7) * step, 0.026, (j - 7) * step],
        clear() {
          while (stones.children.length) stones.remove(stones.children[0]);
        },
        put(i, j, black) {
          const s = sph(0.0175, black ? "#2f2a26" : "#fbf8f0", 0, 0, 0, 10, 8);
          s.scale.y = 0.55;
          const p = I2.board.pos(i, j);
          s.position.set(p[0], p[1], p[2]);
          stones.add(s);
          return s;
        }
      };
      const he = makeFigure({ coat:"#c59357",pants:"#555665",hair:"#5b4235",skin:"#dab18d",scarf:"#ded7ac",pin:true });
      he.group.position.set(-3.6, y, -0.75);
      sitPose(he, true);
      g.add(he.group);
      I2.npc.he = he;
      (function (I2, g, y, box, cyl, stool, makeFigure, sitPose, applyJoints, POSES, TAU, THREE5) {
  /* ---- \u72fc\u4eba\u6740\u5706\u684c\uff08\u4e1c\u5317\u89d2\uff09 ---- */
  const wx = 4.3, wz = -2.1;
  g.add(cyl(0.62, 0.62, 0.05, "#d9a56c", wx, y + 0.72, wz, 28));
  g.add(cyl(0.1, 0.17, 0.68, "#b98349", wx, y + 0.34, wz, 12));
  g.add(cyl(0.32, 0.34, 0.03, "#a9805a", wx, y + 0.015, wz, 18));
  const wolfSeats = [];
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + i * TAU / 5;
    const sx = wx + Math.sin(a) * 1.02, sz = wz + Math.cos(a) * 1.02;
    stool(g, sx, sz, y);
    wolfSeats.push([sx, sz, Math.atan2(wx - sx, wz - sz)]);
  }
  wolfSeats.forEach(([sx, sz]) => {
    const card = box(0.09, 0.004, 0.13, "#fdf8ec", wx + (sx - wx) * 0.55, y + 0.75, wz + (sz - wz) * 0.55);
    card.rotation.y = Math.atan2(wx - sx, wz - sz);
    g.add(card);
  });
  g.add(box(0.17, 0.035, 0.12, "#7b6a58", wx, y + 0.765, wz));
  g.add(box(0.15, 0.004, 0.1, "#fdf8ec", wx, y + 0.785, wz));
  const wolfLooks = [
    { coat: "#c98bb0", pants: "#5f6f86", hair: "#2f2823", longHair: true, scarf: "#fbe3a8" },
    { coat: "#7fae8b", pants: "#5f6f86", hair: "#3d322c", scarf: "#f2c14e" },
    { coat: "#e07a5f", pants: "#425667", hair: "#5b4636", glasses: true, scarf: "#ded7ac" },
    { coat: "#8fb8c9", pants: "#6b5b4a", hair: "#4a3b32", scarf: "#c98bb0" },
    { coat: "#f2c14e", pants: "#6b7a8f", hair: "#2f2823", hat: "#986355", scarf: "#7fae8b" }
  ];
  const wolfNames = ["\u963f\u5c9a", "\u5c0f\u821f", "\u51ac\u51ac", "\u963f\u5c7f", "\u9ea6\u5b50"];
  I2.wolves = wolfLooks.map((lk, i) => {
    const f = makeFigure(lk);
    const s = wolfSeats[i];
    f.group.position.set(s[0], y, s[1]);
    f.group.rotation.y = s[2];
    sitPose(f, true);
    g.add(f.group);
    return { f, name: wolfNames[i], seat: s };
  });

  /* ---- \u4f60\u753b\u6211\u731c\uff08\u897f\u5357\u89d2\uff09 ---- */
  const ex = -5.9, ez = 2.5;
  const easel = new THREE5.Group();
  easel.position.set(ex, y, ez);
  easel.rotation.y = Math.PI / 2;
  g.add(easel);
  for (const s of [-1, 1]) easel.add(box(0.045, 1.55, 0.045, "#b98349", s * 0.3, 0.775, -0.07));
  easel.add(box(0.045, 1.5, 0.045, "#b98349", 0, 0.75, -0.42));
  easel.add(box(0.72, 0.045, 0.09, "#a9805a", 0, 0.52, 0.02));
  easel.add(box(0.72, 0.9, 0.03, "#8a7460", 0, 1.0, -0.02));
  const dc = document.createElement("canvas");
  dc.width = 360;
  dc.height = 460;
  const dtex = new THREE5.CanvasTexture(dc);
  dtex.colorSpace = THREE5.SRGBColorSpace;
  const board = new THREE5.Mesh(new THREE5.PlaneGeometry(0.66, 0.84), new THREE5.MeshBasicMaterial({ map: dtex }));
  board.position.set(0, 1.0, 0.0);
  easel.add(board);
  I2.easel = { canvas: dc, ctx: dc.getContext("2d"), tex: dtex };
  const drawer = makeFigure({ coat: "#f2a65a", pants: "#5f6f86", hair: "#3d322c", longHair: true, scarf: "#bcd6ee" });
  drawer.group.position.set(-5.25, y, ez);
  drawer.group.rotation.y = -Math.PI / 2;
  applyJoints(drawer, Object.assign({}, POSES.stand, { armR: -1.5, armRZ: -0.12 }));
  g.add(drawer.group);
  stool(g, -4.0, ez, y);
  const guesser = makeFigure({ coat: "#8fb8c9", pants: "#6b7a8f", hair: "#5b4636", scarf: "#f2c14e" });
  guesser.group.position.set(-4.0, y, ez);
  guesser.group.rotation.y = -Math.PI / 2;
  sitPose(guesser, true);
  g.add(guesser.group);
  I2.drawTeam = { drawer, guesser, names: ["\u963f\u68a8", "\u5c0f\u661f"] };

  /* ---- \u7b80\u7b14\u753b\u5e93 ---- */
  const ring = (cx, cy, r, n) => {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = -Math.PI / 2 + i * TAU / n;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  };
  const petals = [];
  for (let k = 0; k < 5; k++) {
    const a = -Math.PI / 2 + k * TAU / 5;
    petals.push(ring(50 + Math.cos(a) * 15, 38 + Math.sin(a) * 15, 9, 10));
  }
  const D = {
    cat: { name: "\u732b", strokes: [
      [[30, 45], [25, 20], [42, 32]], [[70, 45], [75, 20], [58, 32]], [[42, 32], [50, 30], [58, 32]],
      [[30, 45], [26, 60], [34, 74], [50, 80], [66, 74], [74, 60], [70, 45]],
      [[40, 52], [41, 53]], [[60, 52], [61, 53]], [[50, 60], [47, 64], [53, 64], [50, 60]],
      [[36, 66], [44, 68]], [[64, 66], [56, 68]], [[34, 80], [30, 92], [70, 92], [66, 80]]
    ] },
    umbrella: { name: "\u4f1e", strokes: [
      [[15, 50], [25, 30], [50, 20], [75, 30], [85, 50]],
      [[15, 50], [32, 46], [50, 50], [68, 46], [85, 50]],
      [[50, 20], [50, 85]], [[50, 85], [44, 90], [38, 86]]
    ] },
    fish: { name: "\u9c7c", strokes: [
      [[25, 50], [40, 35], [62, 36], [75, 50], [62, 64], [40, 65], [25, 50]],
      [[75, 50], [88, 38], [88, 62], [75, 50]], [[38, 46], [39, 47]], [[50, 40], [55, 50], [50, 60]]
    ] },
    apple: { name: "\u82f9\u679c", strokes: [
      [[50, 32], [38, 28], [26, 36], [24, 52], [32, 70], [44, 78], [50, 74], [56, 78], [68, 70], [76, 52], [74, 36], [62, 28], [50, 32]],
      [[50, 32], [52, 20], [58, 16]], [[56, 22], [66, 18], [70, 24], [60, 28], [56, 22]]
    ] },
    house: { name: "\u623f\u5b50", strokes: [
      [[25, 48], [25, 85], [75, 85], [75, 48]], [[18, 48], [50, 20], [82, 48]],
      [[42, 85], [42, 62], [58, 62], [58, 85]], [[62, 56], [70, 56], [70, 64], [62, 64], [62, 56]]
    ] },
    sun: { name: "\u592a\u9633", strokes: [
      ring(50, 50, 20, 18),
      [[50, 12], [50, 22]], [[50, 78], [50, 88]], [[12, 50], [22, 50]], [[78, 50], [88, 50]],
      [[22, 22], [29, 29]], [[78, 78], [71, 71]], [[22, 78], [29, 71]], [[78, 22], [71, 29]]
    ] },
    flower: { name: "\u82b1", strokes: petals.concat([
      ring(50, 38, 6, 10), [[50, 46], [50, 86]], [[50, 66], [62, 58], [68, 62], [58, 70], [50, 66]], [[50, 74], [38, 68], [32, 72], [42, 78], [50, 74]]
    ]) },
    key: { name: "\u94a5\u5319", strokes: [
      ring(34, 50, 14, 14), [[48, 44], [84, 44]], [[70, 44], [70, 55]], [[79, 44], [79, 52]]
    ] },
    clock: { name: "\u949f", strokes: [
      ring(50, 50, 28, 20), [[50, 50], [50, 30]], [[50, 50], [66, 56]], [[42, 14], [58, 14]]
    ] },
    boat: { name: "\u8239", strokes: [
      [[18, 62], [82, 62], [70, 78], [30, 78], [18, 62]], [[50, 62], [50, 22]],
      [[50, 24], [74, 56], [50, 56]], [[50, 30], [30, 56], [50, 56]]
    ] }
  };
  I2.doodles = D;
  I2.drawDoodle = (ctx, W, H, key, p, color) => {
    const d = D[key];
    ctx.fillStyle = "#fffdf6";
    ctx.fillRect(0, 0, W, H);
    if (!d) return;
    const k = Math.min(W, H) / 100;
    const ox = (W - 100 * k) / 2, oy = (H - 100 * k) / 2;
    const lens = d.strokes.map((st) => {
      let L = 0;
      for (let i = 1; i < st.length; i++) L += Math.hypot(st[i][0] - st[i - 1][0], st[i][1] - st[i - 1][1]);
      return L;
    });
    const total = lens.reduce((a, b) => a + b, 0) || 1;
    let remain = total * Math.max(0, Math.min(1, p));
    ctx.strokeStyle = color || "#4a3b32";
    ctx.lineWidth = Math.max(2.2, W / 85);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (let s = 0; s < d.strokes.length && remain > 0; s++) {
      const st = d.strokes[s];
      ctx.beginPath();
      ctx.moveTo(ox + st[0][0] * k, oy + st[0][1] * k);
      let used = 0;
      for (let i = 1; i < st.length; i++) {
        const seg = Math.hypot(st[i][0] - st[i - 1][0], st[i][1] - st[i - 1][1]);
        if (used + seg <= remain) {
          ctx.lineTo(ox + st[i][0] * k, oy + st[i][1] * k);
          used += seg;
        } else {
          const t = (remain - used) / seg;
          ctx.lineTo(ox + (st[i - 1][0] + (st[i][0] - st[i - 1][0]) * t) * k, oy + (st[i - 1][1] + (st[i][1] - st[i - 1][1]) * t) * k);
          used = remain;
          break;
        }
      }
      ctx.stroke();
      remain -= lens[s];
    }
  };
  I2.drawEasel = (p, key) => {
    I2.drawDoodle(I2.easel.ctx, 360, 460, key, p);
    I2.easel.tex.needsUpdate = true;
  };
  I2.easelIdle = () => {
    const c = I2.easel.ctx;
    c.fillStyle = "#fffdf6";
    c.fillRect(0, 0, 360, 460);
    c.fillStyle = "#5b4636";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = 'bold 54px "Microsoft YaHei","PingFang SC",sans-serif';
    c.fillText("\u4f60\u753b\u6211\u731c", 180, 200);
    c.font = '24px "Microsoft YaHei","PingFang SC",sans-serif';
    c.fillStyle = "#8a7460";
    c.fillText("\u963f\u68a8\u753b \u00b7 \u5c0f\u661f\u731c", 180, 262);
    I2.easel.tex.needsUpdate = true;
  };
  I2.easelIdle();
})(I2, g, y, box, cyl, stool, makeFigure, sitPose, applyJoints, POSES, TAU, THREE5);
      table(g, 3.6, 0.4, 2.4, 1.4, y);
      stool(g, 3.6, 1.5, y);
      stool(g, 3.6, -0.7, y);
      [["#f7c6c0", 2.75], ["#fbe3a8", 3.1], ["#bfe0c8", 2.75], ["#bcd6ee", 3.1]].forEach(([c, x], i) => {
        g.add(box(0.28, 0.03 + i % 2 * 0.02, 0.2, c, x, y + 0.78, i < 2 ? 0.05 : 0.75));
      });
      g.add(cyl(0.03, 0.03, 0.14, "#fdf8ec", 4.4, y + 0.83, 0, 8));
      g.add(box(0.2, 0.02, 0.04, "#8a7460", 4.4, y + 0.775, 0.8));
      const craft = new THREE5.Group();
      craft.position.set(3.6, y + 0.782, 0.4);
      g.add(craft);
      I2.craft = { group: craft };
      const ds = shelf(g, 7.55, 2.7, y, { w: 1.8, d: 0.4, h: 1.6, n: 3, rotY: -Math.PI / 2, color: "#d9b07a" });
      I2.craftSlots = [];
      ds.levels.forEach((ly) => {
        for (let k = 0; k < 4; k++) I2.craftSlots.push([7.52, y + ly + 0.03, 2.1 + k * 0.4]);
      });
      I2.craftShelf = new THREE5.Group();
      g.add(I2.craftShelf);
      [-2.8, 2.8].forEach((z) => {
        const s = shelf(g, -7.55, z, y, { w: 1.8, d: 0.4, h: 1.8, n: 3, rotY: Math.PI / 2 });
        [0.04].concat(s.levels).forEach((ly) => {
          for (let k = 0; k < 3; k++) {
            const bw = rand(0.34, 0.46);
            s.group.add(box(bw, rand(0.08, 0.16), 0.26, pick(PALETTE), -0.55 + k * 0.55, ly + 0.08, 0.02));
          }
        });
      });
      plant(g, 7.2, -3, y, 1);
    }
    {
      const g = I2.groups[3], y = Y.f3;
      g.add(box(15.7, 0.02, 7.7, "#f0dcb8", 0, y + 0.011, 0));
      g.add(box(4.6, 0.02, 3.4, "#f1d9b5", -3, y + 0.03, 0.9));
      g.add(box(0.95, 0.4, 2.2, "#e9b89a", -4.4, y + 0.2, 0.3));
      g.add(box(0.24, 0.95, 2.2, "#e2a98a", -3.98, y + 0.475, 0.3));
      g.add(box(0.95, 0.62, 0.2, "#e2a98a", -4.4, y + 0.31, -0.8));
      g.add(box(0.95, 0.62, 0.2, "#e2a98a", -4.4, y + 0.31, 1.4));
      g.add(box(0.7, 0.12, 0.95, "#f5d6bd", -4.5, y + 0.46, -0.2));
      g.add(box(0.7, 0.12, 0.95, "#f5d6bd", -4.5, y + 0.46, 0.8));
      g.add(box(2.2, 0.4, 0.95, "#a9c7a4", -1.6, y + 0.2, 2.7));
      g.add(box(2.2, 0.95, 0.24, "#9cbd97", -1.6, y + 0.475, 2.28));
      g.add(box(0.2, 0.62, 0.95, "#9cbd97", -2.7, y + 0.31, 2.7));
      g.add(box(0.2, 0.62, 0.95, "#9cbd97", -0.5, y + 0.31, 2.7));
      g.add(box(0.95, 0.12, 0.7, "#c3dcc0", -2.1, y + 0.46, 2.8));
      g.add(box(0.95, 0.12, 0.7, "#c3dcc0", -1.1, y + 0.46, 2.8));
      g.add(box(0.8, 0.06, 1.6, "#d9a56c", -7.3, y + 0.72, -2.4));
      [[-7.6, -3.1], [-7, -3.1], [-7.6, -1.7], [-7, -1.7]].forEach(([a, b]) => g.add(box(0.07, 0.7, 0.07, "#b98349", a, y + 0.35, b)));
      chair(g, -6.55, -2.4, y, -Math.PI / 2);
      g.add(box(0.3, 0.01, 0.42, "#fdf8ec", -7.3, y + 0.76, -2.4));
      g.add(cyl(0.05, 0.07, 0.28, "#8a7460", -7.45, y + 0.88, -3, 6));
      g.add(cone(0.13, 0.14, "#fbf0d6", -7.45, y + 1.05, -3, 8));
      g.add(cyl(0.03, 0.03, 1.5, "#8a7460", -3.3, y + 0.75, -1.7, 6));
      g.add(cyl(0.16, 0.16, 0.04, "#8a7460", -3.3, y + 0.02, -1.7, 10));
      const shade = cyl(0.2, 0.3, 0.32, new THREE5.MeshStandardMaterial({ color: "#fbf0d6", emissive: "#ffcf7a", emissiveIntensity: 0.25, flatShading: true }), -3.3, y + 1.6, -1.7, 10);
      g.add(shade);
      const fc = document.createElement("canvas");
      fc.width = 640;
      fc.height = 360;
      const ftex = new THREE5.CanvasTexture(fc);
      ftex.colorSpace = THREE5.SRGBColorSpace;
      const scr = new THREE5.Mesh(new THREE5.PlaneGeometry(4.2, 2.36), new THREE5.MeshBasicMaterial({ map: ftex }));
      scr.position.set(7.86, y + 1.4, 0);
      scr.rotation.y = -Math.PI / 2;
      g.add(scr);
      g.add(box(0.06, 2.56, 4.4, "#8a7460", 7.9, y + 1.4, 0));
      I2.film = { canvas: fc, ctx: fc.getContext("2d"), tex: ftex };
      plant(g, 7.1, 3.2, y, 1.15);
      plant(g, -7.2, 3.2, y, 1);
      const yuan = makeFigure({ coat:"#78967d",pants:"#6a5b4c",hair:"#2f2823",scarf:"#dad2a8",hat:"#986355",tote:"#b2a181" });
      yuan.group.position.set(6.2, y, -1.6);
      yuan.group.rotation.y = -Math.PI / 2;
      g.add(yuan.group);
      I2.npc.yuan = yuan;
      (function (I2, y, box, cyl, sph) {
  const SEATS = [[5.5, -1.0], [5.5, 0], [5.5, 1.0], [4.3, -0.5], [4.3, 0.5]];
  const cols = ["#e9b89a", "#f4d6a8", "#b9d3b0", "#f2c9a0", "#d9b8c8"];
  const g = I2.groups[3];
  g.add(box(3.4, 0.02, 3.8, "#ecd9b8", 4.9, y + 0.028, 0));
  SEATS.forEach(([x, z], i) => {
    g.add(cyl(0.31, 0.35, 0.16, cols[i], x, y + 0.08, z, 18));
    g.add(sph(0.05, "#fdf8ec", x, y + 0.165, z, 10, 8));
  });
  I2.seats = SEATS;
})(I2, y, box, cyl, sph);
    }
    I2.drawScreenIdle = () => {
      const c = I2.film.ctx;
      c.fillStyle = "#fbf3e4";
      c.fillRect(0, 0, 640, 360);
      c.fillStyle = "#5b4636";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = 'bold 54px "Microsoft YaHei","PingFang SC",sans-serif';
      c.fillText("\u9875\u95F4\u653E\u6620", 320, 150);
      c.font = '26px "Microsoft YaHei","PingFang SC",sans-serif';
      c.fillStyle = "#8a7460";
      c.fillText("\u4ECA\u665A\u653E\u6620\uFF1A\u300A\u6E56\u5FC3\u5C9B\u7684\u56DB\u5B63\u300B", 320, 216);
      I2.film.tex.needsUpdate = true;
    };
    I2.drawFilm = (function (I2) {
  const SE = [
    { name: "\u6625", sub: "\u5c71\u9752\u6c34\u79c0\uff0c\u82b1\u5f00\u6ee1\u5c9b", sky0: "#bfe4f3", sky1: "#fdecd9", sun: [505, 92], sunC: "#fff4cc", sunR: 22,
      hill0: "#c6dfba", hill1: "#a6cc9f", water0: "#7db8c9", water1: "#cbe8e2", isle: "#b9d894", isle2: "#9cc57e",
      leaf: "#f8c8d4", leaf2: "#fde3ea", pine: "#8fbf8a", trunk: "#8a6a4f", glass: "#9fd0dd", glow: 0.12, snow: 0 },
    { name: "\u590f", sub: "\u8749\u9e23\u5f88\u957f\uff0c\u4e91\u8d70\u5f97\u5f88\u6162", sky0: "#86c8ee", sky1: "#e6f5ee", sun: [548, 58], sunC: "#fffbe2", sunR: 26,
      hill0: "#a9d49a", hill1: "#86bd85", water0: "#4f9db8", water1: "#9ad3d6", isle: "#9ccf78", isle2: "#7db862",
      leaf: "#6fae62", leaf2: "#93c97c", pine: "#5f9c62", trunk: "#7d5f47", glass: "#8cc7de", glow: 0.05, snow: 0 },
    { name: "\u79cb", sub: "\u5915\u7167\u628a\u5c4b\u6a90\u67d3\u6210\u871c\u8272", sky0: "#f6c078", sky1: "#fde6c0", sun: [118, 118], sunC: "#ffd98a", sunR: 28,
      hill0: "#e0b877", hill1: "#cf9a5e", water0: "#c98f6b", water1: "#f0cfa0", isle: "#d9b56a", isle2: "#c2964f",
      leaf: "#e8853a", leaf2: "#f2b24a", pine: "#7f9a5a", trunk: "#7a5740", glass: "#f0b76a", glow: 0.5, snow: 0 },
    { name: "\u51ac", sub: "\u96ea\u843d\u6ee1\u5c4b\u6a90\uff0c\u4e16\u754c\u5b89\u9759", sky0: "#c9dcec", sky1: "#f3eff2", sun: [470, 96], sunC: "#fff7ea", sunR: 20,
      hill0: "#dfe6ee", hill1: "#c9d5e2", water0: "#8fa9bd", water1: "#d6e2ea", isle: "#eef3f8", isle2: "#d5dfe8",
      leaf: "#eef2f6", leaf2: "#ffffff", pine: "#7f9d8b", trunk: "#6f5a4a", glass: "#f7d59a", glow: 0.75, snow: 1 }
  ];
  const hex2 = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, t) => {
    const A = hex2(a), B = hex2(b);
    return "rgb(" + Math.round(A[0] + (B[0] - A[0]) * t) + "," + Math.round(A[1] + (B[1] - A[1]) * t) + "," + Math.round(A[2] + (B[2] - A[2]) * t) + ")";
  };
  const ss = (x) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
  const HILL_FAR = [[-40, 186], [60, 168], [130, 180], [210, 158], [300, 176], [390, 160], [470, 178], [560, 164], [700, 182]];
  const HILL_NEAR = [[-40, 198], [70, 186], [160, 196], [250, 182], [340, 194], [430, 184], [520, 196], [700, 188]];
  const TREES = [[112, 264, 0.9, 1], [84, 262, 0.75, 0], [58, 266, 0.62, 1], [512, 264, 0.9, 1], [545, 262, 1.0, 0], [580, 266, 0.8, 0]];
  const FONT = '"Microsoft YaHei","PingFang SC",sans-serif';

  return function (p) {
    const c = I2.film.ctx;
    const seg = Math.max(0, Math.min(0.9999, (p - 0.06) / 0.88)) * 4;
    const i = Math.floor(seg), f = seg - i;
    const a = SE[i], b = SE[Math.min(3, i + 1)];
    const t = i >= 3 ? 0 : ss((f - 0.45) / 0.55);
    const C = (k) => mix(a[k], b[k], t);
    const N = (k) => a[k] + (b[k] - a[k]) * t;
    const sun = [a.sun[0] + (b.sun[0] - a.sun[0]) * t, a.sun[1] + (b.sun[1] - a.sun[1]) * t];
    const snowK = N("snow");
    const tt = p * 10;
    const w = [0, 0, 0, 0];
    w[i] = 1 - t;
    if (i < 3) w[i + 1] = t; else w[3] = 1;

    c.save();
    const sc = 1 + 0.06 * p;
    c.translate(320, 200); c.scale(sc, sc); c.translate(-320 - 8 * p, -200);

    /* \u5929\u7a7a */
    const g = c.createLinearGradient(0, 0, 0, 215);
    g.addColorStop(0, C("sky0")); g.addColorStop(1, C("sky1"));
    c.fillStyle = g; c.fillRect(-60, -60, 780, 320);

    /* \u592a\u9633 */
    const sr = N("sunR");
    const rg = c.createRadialGradient(sun[0], sun[1], 0, sun[0], sun[1], sr * 4.5);
    rg.addColorStop(0, C("sunC")); rg.addColorStop(0.22, C("sunC")); rg.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = rg; c.beginPath(); c.arc(sun[0], sun[1], sr * 4.5, 0, 6.2832); c.fill();
    c.fillStyle = C("sunC"); c.beginPath(); c.arc(sun[0], sun[1], sr * 0.62, 0, 6.2832); c.fill();

    /* \u4e91 */
    for (let k = 0; k < 4; k++) {
      const cx = ((k * 190 + 40 + tt * (7 + k * 3)) % 780) - 70, cy = 52 + k * 26;
      c.fillStyle = "rgba(255,255,255," + (0.5 + 0.35 * (1 - snowK)) + ")";
      c.beginPath(); c.ellipse(cx, cy, 34, 11, 0, 0, 6.2832); c.fill();
      c.beginPath(); c.ellipse(cx - 20, cy + 4, 20, 8, 0, 0, 6.2832); c.fill();
      c.beginPath(); c.ellipse(cx + 22, cy + 3, 22, 9, 0, 0, 6.2832); c.fill();
    }

    /* \u8fdc\u5c71 */
    const ridge = (pts, base, col) => {
      c.fillStyle = col; c.beginPath(); c.moveTo(-60, base);
      c.lineTo(pts[0][0], pts[0][1]);
      for (let k = 1; k < pts.length - 1; k++) {
        const mx = (pts[k][0] + pts[k + 1][0]) / 2, my = (pts[k][1] + pts[k + 1][1]) / 2;
        c.quadraticCurveTo(pts[k][0], pts[k][1], mx, my);
      }
      c.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
      c.lineTo(720, base); c.closePath(); c.fill();
    };
    ridge(HILL_FAR, 210, C("hill0"));
    ridge(HILL_NEAR, 212, C("hill1"));
    if (snowK > 0.02) { c.globalAlpha = 0.5 * snowK; ridge(HILL_FAR, 210, "#ffffff"); c.globalAlpha = 1; }

    /* \u6e56 */
    const wg = c.createLinearGradient(0, 205, 0, 360);
    wg.addColorStop(0, C("water0")); wg.addColorStop(1, C("water1"));
    c.fillStyle = wg; c.fillRect(-60, 205, 780, 220);
    for (let k = 0; k < 18; k++) {
      const y = 212 + k * 8.4, ww = 24 + (k * 37) % 44;
      const x = ((k * 97 + tt * (9 + (k % 5) * 4)) % 740) - 60;
      c.fillStyle = "rgba(255,255,255," + (0.16 + 0.2 * ((k * 7) % 3) / 3) + ")";
      c.fillRect(x, y, ww, 2);
    }
    c.fillStyle = "rgba(255,255,255,0.32)";
    for (let k = 0; k < 6; k++) c.fillRect(sun[0] - 14 + (k % 2) * 6, 214 + k * 9, 22 - k * 2, 2);

    /* \u5c0f\u8239 */
    const wB = Math.max(w[0], w[1], w[2]);
    if (wB > 0.02) {
      const bx = 60 + tt * 6, by = 232 + Math.sin(tt * 1.5) * 1.5;
      c.globalAlpha = Math.min(1, wB);
      c.fillStyle = "#b98349"; c.beginPath(); c.moveTo(bx - 14, by); c.lineTo(bx + 14, by); c.lineTo(bx + 9, by + 6); c.lineTo(bx - 9, by + 6); c.closePath(); c.fill();
      c.fillStyle = "#fdf8ec"; c.beginPath(); c.moveTo(bx, by - 20); c.lineTo(bx + 12, by - 2); c.lineTo(bx, by - 2); c.closePath(); c.fill();
      c.globalAlpha = 1;
    }

    /* \u5c9b */
    c.fillStyle = C("isle2");
    c.beginPath(); c.ellipse(320, 276, 286, 28, 0, 0, 6.2832); c.fill();
    c.fillStyle = C("isle");
    c.beginPath(); c.ellipse(320, 270, 278, 24, 0, 0, 6.2832); c.fill();
    if (snowK > 0.02) {
      c.fillStyle = "rgba(255,255,255," + Math.min(1, 0.95 * snowK) + ")";
      c.beginPath(); c.ellipse(320, 269, 276, 22, 0, 0, 6.2832); c.fill();
    }

    /* \u6811 */
    for (let k = 0; k < TREES.length; k++) {
      const T = TREES[k], s = T[2], x = T[0] + Math.sin(tt * 0.9 + k) * 1.2, base = T[1];
      const h = 26 * s;
      c.fillStyle = C("trunk"); c.fillRect(x - 2 * s, base - h, 4 * s, h);
      if (T[3]) {
        c.fillStyle = C("pine");
        for (let j = 0; j < 3; j++) {
          const ww = (15 - j * 3.4) * s, y0 = base - h + j * 8 * s;
          c.beginPath(); c.moveTo(x - ww, y0); c.lineTo(x, y0 - 16 * s); c.lineTo(x + ww, y0); c.closePath(); c.fill();
        }
        if (snowK > 0.02) {
          c.fillStyle = "rgba(255,255,255," + Math.min(1, snowK) + ")";
          for (let j = 0; j < 3; j++) {
            const ww = (15 - j * 3.4) * s * 0.55, y0 = base - h + j * 8 * s - 7 * s;
            c.beginPath(); c.moveTo(x - ww, y0); c.lineTo(x, y0 - 9 * s); c.lineTo(x + ww, y0); c.closePath(); c.fill();
          }
        }
      } else {
        c.fillStyle = C("leaf");
        c.beginPath(); c.arc(x, base - h - 9 * s, 13 * s, 0, 6.2832); c.fill();
        c.beginPath(); c.arc(x - 9 * s, base - h - 1 * s, 9.5 * s, 0, 6.2832); c.fill();
        c.beginPath(); c.arc(x + 9 * s, base - h - 2 * s, 10 * s, 0, 6.2832); c.fill();
        c.fillStyle = C("leaf2");
        c.beginPath(); c.arc(x + 4 * s, base - h - 13 * s, 6.5 * s, 0, 6.2832); c.fill();
        if (snowK > 0.02) {
          c.fillStyle = "rgba(255,255,255," + Math.min(1, snowK) + ")";
          c.beginPath(); c.ellipse(x, base - h - 15 * s, 11 * s, 6 * s, 0, 0, 6.2832); c.fill();
        }
      }
    }

    /* \u5efa\u7b51\uff1a\u4e09\u5c42\u6c34\u5e73\u6311\u6a90 + \u8fde\u7eed\u957f\u7a97 + \u5e95\u5c42\u67f1\u5217 */
    const wall = "#fbf5e6", eave = "#f3e9d4", stone = "#dfd0b2";
    const bx0 = 196, bx1 = 470, gy = 262, fh = 36;
    const glass = C("glass"), glow = N("glow");
    c.fillStyle = "#d9a56c"; c.fillRect(112, gy - 3, 400, 6);
    c.fillStyle = "#c08e57"; c.fillRect(112, gy + 2, 400, 2);
    c.fillStyle = stone; c.fillRect(bx1, gy - fh * 3 - 9, 22, fh * 3 + 9);
    c.fillStyle = "rgba(120,100,70,0.25)";
    for (let k = 1; k < 9; k++) c.fillRect(bx1, gy - fh * 3 - 9 + k * 13, 22, 1);
    for (let k = 0; k < 3; k++) {
      const y = gy - fh * (k + 1);
      c.fillStyle = wall; c.fillRect(bx0, y, bx1 - bx0, fh);
      const wy = y + 10, wh = 17;
      c.fillStyle = glass; c.fillRect(bx0 + 8, wy, bx1 - bx0 - 16, wh);
      if (glow > 0.02) { c.fillStyle = "rgba(255,190,105," + (0.6 * glow) + ")"; c.fillRect(bx0 + 8, wy, bx1 - bx0 - 16, wh); }
      c.fillStyle = wall;
      for (let x = bx0 + 26; x < bx1 - 12; x += 21) c.fillRect(x, wy, 2, wh);
      c.fillStyle = eave; c.fillRect(bx0 + 4, wy + wh, bx1 - bx0 - 8, 2);
      c.fillStyle = "rgba(90,70,50,0.14)"; c.fillRect(bx0, y, bx1 - bx0, 4);
      if (k < 2) { c.fillStyle = eave; c.fillRect(bx0 - 12, y - 3, bx1 - bx0 + 24, 4); }
    }
    for (let k = 0; k <= 8; k++) {
      const x = bx0 + 5 + k * ((bx1 - bx0 - 10) / 8);
      c.fillStyle = wall; c.fillRect(x - 2.5, gy - fh + 5, 5, fh - 5);
      c.fillStyle = eave; c.fillRect(x - 4, gy - fh + 4, 8, 3); c.fillRect(x - 4, gy - 3, 8, 3);
    }
    c.fillStyle = eave; c.fillRect(bx0 - 18, gy - fh * 3 - 9, bx1 - bx0 + 34, 9);
    c.fillStyle = wall; c.fillRect(232, gy - fh * 3 - 25, 32, 16);
    c.beginPath(); c.ellipse(248, gy - fh * 3 - 25, 16, 5, 0, 0, 6.2832); c.fill();
    c.fillStyle = "#c9b99e"; c.fillRect(404, gy - fh * 3 - 21, 12, 12);
    /* \u6ed1\u68af */
    c.lineCap = "round";
    c.strokeStyle = "#b98349"; c.lineWidth = 3;
    c.beginPath(); c.moveTo(176, 232); c.lineTo(176, gy); c.moveTo(152, 244); c.lineTo(152, gy); c.stroke();
    c.strokeStyle = "#f2c14e"; c.lineWidth = 8;
    c.beginPath(); c.moveTo(bx0 + 4, 229); c.bezierCurveTo(bx0 - 26, 229, 162, 236, 136, gy - 4); c.stroke();
    c.strokeStyle = "#d99a3a"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(bx0 + 4, 225); c.bezierCurveTo(bx0 - 26, 225, 162, 232, 136, gy - 8); c.stroke();
    /* \u79ef\u96ea */
    if (snowK > 0.02) {
      c.fillStyle = "rgba(255,255,255," + Math.min(1, snowK * 1.05) + ")";
      c.fillRect(bx0 - 18, gy - fh * 3 - 12, bx1 - bx0 + 34, 4);
      c.fillRect(bx0 - 12, gy - fh - 4, bx1 - bx0 + 24, 3);
      c.fillRect(bx0 - 12, gy - fh * 2 - 4, bx1 - bx0 + 24, 3);
      c.fillRect(232, gy - fh * 3 - 29, 32, 4);
      c.fillRect(404, gy - fh * 3 - 23, 12, 3);
      c.fillRect(bx1, gy - fh * 3 - 12, 22, 3);
      c.fillRect(112, gy - 5, 400, 3);
    }
    /* \u5e73\u53f0\u4e0a\u7684\u4eba\u4e0e\u732b */
    const person = (x, y, col) => {
      c.fillStyle = col; c.fillRect(x - 2, y - 9, 4, 9);
      c.fillStyle = "#f2c9a0"; c.beginPath(); c.arc(x, y - 11, 2.6, 0, 6.2832); c.fill();
    };
    person(300, gy - 3, "#78967d"); person(312, gy - 3, "#c98bb0");
    c.fillStyle = "#2f2823"; c.beginPath(); c.ellipse(330, gy - 6, 4.2, 2.6, 0, 0, 6.2832); c.fill();
    c.beginPath(); c.arc(334, gy - 8.5, 2, 0, 6.2832); c.fill();
    /* \u96ea\u4eba */
    if (w[3] > 0.02) {
      c.globalAlpha = Math.min(1, w[3]);
      c.fillStyle = "#ffffff";
      c.beginPath(); c.arc(250, 274, 9, 0, 6.2832); c.fill();
      c.beginPath(); c.arc(250, 261, 6.5, 0, 6.2832); c.fill();
      c.fillStyle = "#e8853a"; c.beginPath(); c.moveTo(250, 261); c.lineTo(257, 262); c.lineTo(250, 263); c.closePath(); c.fill();
      c.fillStyle = "#2f2823"; c.fillRect(248, 258, 1.6, 1.6); c.fillRect(252, 258, 1.6, 1.6);
      c.strokeStyle = "#8a6a4f"; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(242, 270); c.lineTo(235, 265); c.moveTo(258, 270); c.lineTo(265, 265); c.stroke();
      c.globalAlpha = 1;
    }
    /* \u5012\u5f71 */
    c.globalAlpha = 0.2;
    c.fillStyle = wall;
    for (let k = 0; k < 6; k++) {
      const y = 306 + k * 8, ww = 250 - k * 26;
      c.fillRect(320 - ww / 2 + Math.sin(tt * 1.3 + k) * 4, y, ww, 3);
    }
    c.globalAlpha = 1;

    /* \u98de\u9e1f */
    const wBird = w[0] + w[1];
    if (wBird > 0.02) {
      c.strokeStyle = "rgba(60,50,45," + Math.min(1, wBird) * 0.8 + ")"; c.lineWidth = 1.6;
      for (let k = 0; k < 3; k++) {
        const x = 150 + k * 34 + tt * 9, y = 96 + k * 12 + Math.sin(tt * 2 + k) * 3, fl = Math.sin(tt * 9 + k) * 3;
        c.beginPath(); c.moveTo(x - 7, y - fl); c.lineTo(x, y); c.lineTo(x + 7, y - fl); c.stroke();
      }
    }

    /* \u5b63\u8282\u7c92\u5b50 */
    const parts = (idx, n, fn) => {
      const ww = w[idx];
      if (ww <= 0.02) return;
      c.globalAlpha = Math.min(1, ww);
      for (let k = 0; k < n; k++) fn(k);
      c.globalAlpha = 1;
    };
    parts(0, 26, (k) => {
      const x = ((k * 73 + tt * (16 + (k % 5) * 5)) % 720) - 40, y = ((k * 41 + tt * (26 + (k % 4) * 9)) % 400) - 20;
      c.save(); c.translate(x, y); c.rotate(tt * 1.5 + k);
      c.fillStyle = k % 3 ? "#fbd0dc" : "#ffffff";
      c.beginPath(); c.ellipse(0, 0, 4, 2.4, 0, 0, 6.2832); c.fill(); c.restore();
    });
    parts(1, 5, (k) => {
      const x = 180 + k * 82 + Math.sin(tt * 0.9 + k * 2) * 34, y = 250 - k * 9 + Math.cos(tt * 1.3 + k) * 12;
      const fl = 3 + 4 * Math.abs(Math.sin(tt * 10 + k));
      c.fillStyle = k % 2 ? "#fdf0c2" : "#f7b7c6";
      c.beginPath(); c.ellipse(x - fl, y, fl, 3.2, 0, 0, 6.2832); c.fill();
      c.beginPath(); c.ellipse(x + fl, y, fl, 3.2, 0, 0, 6.2832); c.fill();
      c.fillStyle = "#5b4636"; c.fillRect(x - 0.8, y - 3, 1.6, 6);
    });
    parts(2, 24, (k) => {
      const x = ((k * 67 + tt * (12 + (k % 5) * 4)) % 720) - 40, y = ((k * 37 + tt * (30 + (k % 4) * 10)) % 400) - 20;
      c.save(); c.translate(x, y); c.rotate(tt * 1.2 + k * 2);
      c.fillStyle = ["#e8853a", "#d9602b", "#f2b24a"][k % 3];
      c.beginPath(); c.ellipse(0, 0, 5, 2.8, 0, 0, 6.2832); c.fill(); c.restore();
    });
    parts(3, 64, (k) => {
      const x = ((k * 53 + Math.sin(tt * 0.7 + k) * 10) % 720) - 40, y = ((k * 31 + tt * (34 + (k % 5) * 9)) % 400) - 20;
      c.fillStyle = "#ffffff"; c.beginPath(); c.arc(x, y, 1.4 + (k % 3) * 0.8, 0, 6.2832); c.fill();
    });

    c.restore();

    /* \u5b57\u5e55\u4e0e\u7247\u5934\u7247\u5c3e */
    const rr = (x, y, w2, h2, r) => {
      c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w2, y, x + w2, y + h2, r); c.arcTo(x + w2, y + h2, x, y + h2, r);
      c.arcTo(x, y + h2, x, y, r); c.arcTo(x, y, x + w2, y, r); c.closePath();
    };
    c.textBaseline = "middle";
    for (let j = 0; j < 4; j++) {
      const ww = w[j];
      if (ww <= 0.03) continue;
      c.globalAlpha = Math.min(1, ww * 1.15);
      c.fillStyle = "rgba(255,255,255,0.8)";
      rr(24, 22, 222, 62, 14); c.fill();
      c.textAlign = "left";
      c.fillStyle = "#5b4636"; c.font = "bold 34px " + FONT;
      c.fillText(SE[j].name, 40, 54);
      c.fillStyle = "#8a7460"; c.font = "15px " + FONT;
      c.fillText(SE[j].sub, 86, 55);
      c.globalAlpha = 1;
    }
    for (let j = 0; j < 4; j++) {
      c.fillStyle = "rgba(255,255,255," + (0.42 + 0.58 * w[j]) + ")";
      c.beginPath(); c.arc(272 + j * 32, 342, 3 + 3 * w[j], 0, 6.2832); c.fill();
    }
    const tA = 1 - ss((p - 0.04) / 0.08);
    const eA = ss((p - 0.9) / 0.08);
    const title = (txt, al) => {
      if (al <= 0.02) return;
      c.globalAlpha = al;
      c.fillStyle = "rgba(255,255,255,0.72)";
      rr(170, 284, 300, 44, 22); c.fill();
      c.textAlign = "center"; c.fillStyle = "#5b4636"; c.font = "bold 24px " + FONT;
      c.fillText(txt, 320, 307);
      c.globalAlpha = 1;
    };
    title("\u6816\u9875 \u00b7 \u6e56\u5fc3\u5c9b\u7684\u56db\u5b63", tA);
    title("\u4e00\u5e74\u56db\u5b63\uff0c\u90fd\u662f\u8fd9\u4e00\u9875\u3002", eA);

    const vg = c.createRadialGradient(320, 180, 150, 320, 180, 390);
    vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(60,40,20,0.26)");
    c.fillStyle = vg; c.fillRect(0, 0, 640, 360);
    I2.film.tex.needsUpdate = true;
  };
})(I2);
    I2.drawScreenIdle();
    I2.setMarks = (all) => {
      BOOKS.forEach((b) => {
        const g = I2.marks[b.id];
        while (g.children.length) g.remove(g.children[0]);
        marksOf(all, b.id).slice(-8).forEach((m, i) => {
          const s = box(0.034, 4e-3, 0.1, m.color || "#e8a87c", -0.12 + i * 0.035, 0.03, 0.15 + i % 2 * 0.012);
          g.add(s);
        });
      });
    };
    I2.setCrafts = (counts) => {
      const g = I2.craftShelf;
      while (g.children.length) g.remove(g.children[0]);
      let k = 0;
      const cols = ["#f7c6c0", "#fbe3a8", "#bfe0c8", "#bcd6ee"];
      for (let i = 0; i < Math.min(counts.crane, 10); i++) {
        if (k >= I2.craftSlots.length) break;
        const p = I2.craftSlots[k++];
        const m = smallCrane(cols[i % 4]);
        m.position.set(p[0], p[1], p[2]);
        m.rotation.y = Math.PI / 2 + (i % 3 - 1) * 0.3;
        g.add(m);
      }
      for (let i = 0; i < Math.min(counts.star, 10); i++) {
        if (k >= I2.craftSlots.length) break;
        const p = I2.craftSlots[k++];
        const m = smallStar(cols[(i + 1) % 4]);
        m.position.set(p[0], p[1], p[2]);
        m.rotation.y = -Math.PI / 2;
        g.add(m);
      }
    };
    I2.show = (lv) => {
      for(const k of [1,2,3]) I2.groups[k].visible=lv===0||k===lv;
    };
    I2.show(0);
    return I2;
  }

  // ../栖页_湖心岛的一天/src/player.js
  var THREE6 = __toESM(require_three());
  function angLerp(a, b, t) {
    let d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    return a + d * t;
  }
  var Player = class {
    constructor(scene2) {
      this.f = makeFigure({ coat:"#b96f50",pants:"#405767",hair:"#46362e",scarf:"#f1d1a0",pack:"#596f55",pin:true,cute:true });
      this.lookKey = "boy";
      scene2.add(this.f.group);
      this.x = -5;
      this.z = -38;
      this.y = 1.2;
      this.yaw = 0;
      this.yawT = 0;
      this.region = "bank";
      this.jump=null;
      this.air=0;
      this.phase = 0;
      this.walkK = 0;
      this.moved = 0;
      this.sitK = 0;
      this.sitTarget = 0;
      this.sitLift = -0.38;
      this.armsUp = 0;
      this.armsTarget = 0;
      this.lean = 0;
      this.walk = null;
      this.ride = null;
      this.armed = {};
      this.groundSpeed=0;this.lastDX=0;this.lastDZ=0;
      this.locked = false;
      this.basePose = "stand";
      this.action = null;
      this.hopK = 0;
      this.j = Object.assign({}, POSES.stand);
      this._t = Object.assign({}, POSES.stand);
      this.carry = null;
      this.onRide = null;
      this.onRideEnd = null;
      this.onStep = null;
      this.onJump = null;
      this.onPose = null;
      this.sync();
    }
    place(region, x, z, yaw) {
      this.region = region;
      this.x = x;
      this.z = z;
      this.y = REGIONS[region].y;
      if (yaw !== void 0) {
        this.yaw = this.yawT = yaw;
      }
      this.cancelWalk();this.groundSpeed=0;
      const ride = this.ride;
      this.ride = null;
      if (ride && ride.resolve) ride.resolve(false);
      this.air=0;
      this.jump=null;
      this.sync();
    }
    sync() {
      const g = this.f.group;
      g.position.set(this.x, this.y + this.air + this.sitK * this.sitLift + this.hopK, this.z);
      g.rotation.y = this.yaw;
    }
    tryMove(nx,nz) {
      const x=this.x,z=this.z;
      const steps=Math.ceil(Math.hypot(nx-x,nz-z)/.085);
      let moved=false;
      for(let i=1;i<=steps;i++){
        if(!this.tryStep(lerp(x,nx,i/steps),lerp(z,nz,i/steps))) break;
        moved=true;
      }
      return moved;
    }
    tryStep(nx, nz) {
      if (nx === this.x && nz === this.z) return false;
      const r = regionAt(nx, nz, this.region);
      if (!r) return false;
      if (blocked(r, nx, nz)) return false;
      for(const n of npcs){
        if(n.region!==r) continue;
        const d=Math.hypot(nx-n.x,nz-n.z);
        if(d<.40 && d<Math.hypot(this.x-n.x,this.z-n.z)) return false;
      }
      for(const a of animals){
        if(a.held||a.region!==r) continue;
        const d=Math.hypot(nx-a.x,nz-a.z);
        if(d<.34 && d<Math.hypot(this.x-a.x,this.z-a.z)) return false;
      }
      this.x = nx;
      this.z = nz;
      if(r!==this.region){
        this.region=r;
        this.y=REGIONS[r].y;
        if(this.onRegion) this.onRegion(r);
      }
      return true;
    }
    walkTo(x, z) {
      if (FAST) {
        this.x = x;
        this.z = z;
        const r = regionAt(x, z, this.region);
        if (r) {
          this.region = r;
          this.y = REGIONS[r].y;
        }
        return Promise.resolve(true);
      }
      return new Promise((resolve) => {
        this.walk = { x, z, resolve, stuck: 0 };
      });
    }
    cancelWalk() {
      if (this.walk) {
        const w = this.walk;
        this.walk = null;
        w.resolve(false);
      }
    }
    /* 楼梯 / 踏步 / 滑梯。dir=+1 从 a 到 b，-1 反向 */
    startRail(id, dir, resolve) {
      this.air=0;this.jump=null;this.groundSpeed=0;
      const r = RAILS[id];
      this.cancelWalk();
      if (r.kind === "slide") {
        if (dir < 0) {
          if (resolve) resolve(false);
          return;
        }
        this.ride = { type: "slide", id, r, dir, phase: 0, t: 0, s: 0, v: 0.8, resolve, sx: this.x, sz: this.z, sy: this.y };
        this.sitTarget = 1;
        this.sitLift=-.33;
        this.yawT=Math.PI/2;
        if (this.onRide) this.onRide(r, dir);
        return;
      }
      this.armed[id] = false;
      const pts = dir > 0 ? r.pts : r.pts.slice().reverse();
      this.ride = { type: "stair", id, r, dir, pts, seg: 0, t: 0, resolve };
      if (this.onRide) this.onRide(r, dir);
    }
    rideRail(id, dir) {
      if (FAST) {
        const r = RAILS[id];
        const e = dir > 0 ? r.b : r.a;
        this.place(e.r, e.p[0], e.p[1]);
        return Promise.resolve(true);
      }
      return new Promise((resolve) => this.startRail(id, dir, resolve));
    }
    checkRails() {
      if(this.ride||this.carry||this.jump)return;
      for (const id in RAILS) {
        const r = RAILS[id];
        if (r.kind === "slide") continue;
        const da = this.region === r.a.r ? Math.hypot(this.x - r.a.p[0], this.z - r.a.p[1]) : 99;
        const db = this.region === r.b.r ? Math.hypot(this.x - r.b.p[0], this.z - r.b.p[1]) : 99;
        if (this.armed[id] === void 0) this.armed[id] = true;
        if (da > 1 && db > 1) this.armed[id] = true;
        if (!this.armed[id]) continue;
        if (da < (r.a.triggerRadius ?? 0.5)) {
          this.startRail(id, 1);
          return;
        }
        if (db < (r.b.triggerRadius ?? 0.5)) {
          this.startRail(id, -1);
          return;
        }
      }
    }
    updateRide(dt) {
      const R = this.ride;
      const r = R.r;
      if (R.type === "stair") {
        let distance=r.speed*dt;
        for(;;){
          const a=R.pts[R.seg],b=R.pts[R.seg+1];
          const length=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
          const left=(1-R.t)*length;
          if(distance<=left||R.seg===R.pts.length-2){
            R.t=Math.min(1,R.t+distance/length);
            this.x=lerp(a[0],b[0],R.t);
            this.z=lerp(a[1],b[1],R.t);
            this.y=lerp(a[2],b[2],R.t);
            if(Math.hypot(b[0]-a[0],b[1]-a[1])>.01) this.yawT=Math.atan2(b[0]-a[0],b[1]-a[1]);
            break;
          }
          distance-=left;
          R.seg++;
          R.t=0;
        }
        const k=R.t;
        this.moved = r.speed * dt;
        if (R.seg >= R.pts.length - 2 && k >= 1) this.endRide();
        return;
      }
      if (R.phase === 0) {
        R.t += dt / 0.45;
        const p = slidePoint(r.seg, 0);
        const k = Math.min(1, R.t);
        this.x = lerp(R.sx, p[0], k);
        this.z = lerp(R.sz, p[2], k);
        this.y=lerp(R.sy,p[1],smooth(k));
        if (k >= 1) {
          R.phase = 1;
          this.y = p[1];
        }
      } else if (R.phase === 1) {
        R.v = Math.min(4.6, R.v + (2.6 - 0.32 * R.v) * dt);
        R.s += R.v * dt;
        const u = Math.min(1, R.s / SLIDE_LEN);
        const p = slidePoint(r.seg, u);
        this.x = p[0];
        this.y = p[1];
        this.z = p[2];
        this.yawT=p[3];
        this.moved = R.v * dt;
        this.lean = 1;
        if (u >= 1) {
          R.phase = 2;
          R.t = 0;
        }
      } else {
        R.t += dt / 0.4;
        const p = slidePoint(r.seg, 1);
        const k = Math.min(1, R.t);
        this.x = lerp(p[0], r.b.p[0], k);
        this.z = lerp(p[2], r.b.p[1], k);
        this.y=lerp(p[1],REGIONS[r.b.r].y,k);
        this.sitTarget=0;
        this.lean = 1 - k;
        if (k >= 1) this.endRide();
      }
    }
    endRide() {
      const R = this.ride;
      const r = R.r;
      const e = R.dir > 0 ? r.b : r.a;
      this.ride = null;
      this.region = e.r;
      this.x = e.p[0];
      this.z = e.p[1];
      this.y = REGIONS[e.r].y;
      this.sitTarget = 0;
      this.sitLift = -0.38;
      this.lean = 0;
      if (this.basePose === "slide") this.basePose = "stand";
      if (this.onRideEnd) this.onRideEnd(r, R.dir);
      if (R.resolve) R.resolve(true);
    }
    /* ---------- 姿态 ---------- */
    currentPose() {
      if (this.ride && this.ride.type === "slide") return "slide";
      if (this.sitTarget > 0.5 && this.basePose === "stand") return "sit";
      return this.basePose;
    }
    /* 基础姿态：stand / sit / crouch / lie / recline / hold / lean / read */
    pose(name) {
      if (!POSES[name]) return;
      this.basePose = name;
      this.sitTarget = name === "sit" || name === "read" || name === "recline" ? 1 : 0;
      if (this.onPose) this.onPose(name);
    }
    sit(lift) {
      this.sitLift = lift === void 0 ? -0.38 : lift;
      this.pose("sit");
    }
    stand() {
      this.pose("stand");
    }
    /* 一次性动作：wave / stretch / cheer / bow / pet / clap / feed */
    act(name, dur) {
      const A = ACTIONS[name];
      if (!A) return 0;
      this.action = { name, t: 0, dur: dur || A.dur };
      return this.action.dur;
    }
    stopAct() {
      this.action = null;
    }
    get busyPose() {
      return this.basePose !== "stand" && this.basePose !== "hold";
    }
    /* 相机注视点离脚底的高度 */
    get focusY() {
      const n = this.currentPose();
      if (n === "lie") return 0.55;
      if (n === "crouch") return 0.85;
      if (n === "recline") return 0.95;
      if (n === "sit" || n === "read" || n === "slide") return 1;
      return 1.15;
    }
    /* 眼睛离脚底的高度（第一人称时用来判断是否藏起小人） */
    get eyeY() {
      const n = this.currentPose();
      if (n === "lie") return 0.3;
      if (n === "crouch") return 0.95;
      if (n === "recline") return 0.85;
      return 1.42 - 0.27 * this.sitK + this.sitK * this.sitLift;
    }
    beginJump(){
      if(this.jump||this.ride||this.busyPose||this.locked||this.carry||G.busy||G.locked)return;
      this.stopAct();
      const lowCeiling=REGIONS[this.region].indoor||this.region.startsWith("deck");
      const running=this.groundSpeed>2.4;
      const height=lowCeiling?.29:running?.53:.43;
      this.jump={elapsed:0,load:running?.11:.16,settle:running?.19:.25,
        height,duration:Math.sqrt(8*height/10.8),lead:Math.sin(this.phase)>0?1:-1};
    }
    tickJump(dt){
      const j=this.jump;
      if(!j)return;
      const before=j.elapsed;
      j.elapsed+=dt;
      const t=clamp((j.elapsed-j.load)/j.duration,0,1);
      this.air=4*j.height*t*(1-t);
      if(before<j.load&&j.elapsed>=j.load)this.onJump?.();
      if(before<j.load+j.duration&&t===1)this.onStep?.();
      if(j.elapsed>=j.load+j.duration+j.settle){this.jump=null;this.air=0;}
    }

    update(dt, inp, camYaw) {
      const px = this.x, pz = this.z;
      if (this.ride) {
        this.updateRide(dt);
      } else {
        let dx = 0, dz = 0, speed = 0;
        if (inp && inp.active && !this.locked) {
          const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw);
          const rx = -fz, rz = fx;
          dx = fx * inp.f + rx * inp.s;
          dz = fz * inp.f + rz * inp.s;
          const l = Math.hypot(dx, dz);
          if (l > 0.01) {
            dx /= l;
            dz /= l;
            speed=inp.run?4.55:1.82;
            this.lastDX=dx;this.lastDZ=dz;
          }
        }
        if(inp&&!this.walk&&!G.busy&&!G.auto){
          const rate=speed>this.groundSpeed?11:16;
          this.groundSpeed+=clamp(speed-this.groundSpeed,-rate*dt,rate*dt);
          speed=this.groundSpeed;
          if(!inp.active){dx=this.lastDX;dz=this.lastDZ;}
        }else this.groundSpeed=0;
        if ((speed > 0 || this.walk) && this.busyPose) this.pose("stand");
        if (speed > 0) {
          this.cancelWalk();
          const st = speed * dt;
          if (!this.tryMove(this.x + dx * st, this.z + dz * st)) {
            if (!this.tryMove(this.x + dx * st, this.z)) this.tryMove(this.x, this.z + dz * st);
          }
          this.yawT = Math.atan2(dx, dz);
          if (this.x !== px || this.z !== pz) this.checkRails();
        } else if (this.walk) {
          const w = this.walk;
          const target=w.detour?.[0]||[w.x,w.z];
          const ddx=target[0]-this.x,ddz=target[1]-this.z,d=Math.hypot(ddx,ddz);
          if (d < 0.045) {
            if(w.detour?.length) w.detour.shift();
            else{
              this.walk=null;
              w.resolve(true);
            }
          } else {
            const st=Math.min(d,(paceRun?4.55:1.82)*dt);
            const ux = ddx / d, uz = ddz / d;
            const ok = this.tryMove(this.x + ux * st, this.z + uz * st) || this.tryMove(this.x + ux * st, this.z) || this.tryMove(this.x, this.z + uz * st);
            if (ok && Math.hypot(this.x-px,this.z-pz)>.0003) {
              this.yawT = Math.atan2(ddx, ddz);
              w.stuck = 0;
            } else {
              w.stuck += dt;
              if(w.stuck>.18&&!w.detour?.length&&(w.retries||0)<2){
                const people=npcs.filter(n=>n.region===this.region && Math.hypot(n.x-this.x,n.z-this.z)<2.2)
                  .map(n=>({x:n.x,z:n.z,radius:Math.min(.45,Math.hypot(n.x-this.x,n.z-this.z)-.025)}));
                if(people.length){
                  w.retries=(w.retries||0)+1;
                  const route=localWalk(this.region,[this.x,this.z],[w.x,w.z],people);
                  if(route.length>1){w.stuck=0;w.detour=route;}
                }
              }
              if (w.stuck > 0.45) {
                this.walk = null;
                w.resolve(false);
              }
            }
          }
        }
        if(inp?.jump)this.beginJump();
      }
      this.moved=Math.hypot(this.x-px,this.z-pz);
      this.tickJump(dt);
      if (!this.ride) this.y = REGIONS[this.region].y;
      this.animate(dt);
    }
    animate(dt) {
      const f = this.f, g = f.group;
      const k=1-Math.exp(-12*dt);
      this.yaw=angLerp(this.yaw,this.yawT,1-Math.exp(-14*dt));
      this.sitK += (this.sitTarget - this.sitK) * k;
      this.armsUp += (this.armsTarget - this.armsUp) * k;
      const sp = this.moved / Math.max(dt, 1e-4);
      const stride=this.ride?.type==="slide"||this.busyPose||this.air>.12 ? 0 : clamp(sp/.90,0,1);
      this.walkK+=(stride-this.walkK)*k;
      const before = this.phase;
      const running=smooth(clamp((sp-2.15)/1.95,0,1));
      const cycleLength=lerp(1.36,2.48,running);
      this.phase+=this.moved*TAU/cycleLength;
      if (!this.jump && this.onStep && this.walkK > 0.5 && Math.floor(before / Math.PI) !== Math.floor(this.phase / Math.PI)) this.onStep();
      const name = this.currentPose();
      const P = POSES[name];
      const T = this._t;
      for (const key of POSE_KEYS) T[key] = P[key];
      const t = performance.now() * 1e-3;
      const br = Math.sin(t * 1.7) * 0.012 * (1 - this.walkK);
      T.hipY += br;
      if (name === "stand" || name === "hold") {
        T.armLZ += br * 1.5;
        T.armRZ -= br * 1.5;
      }
      if (name === "lie") {
        T.legL += Math.sin(t * 0.9) * 0.05;
        T.armLZ += Math.sin(t * 0.7) * 0.06;
      }
      this.hopK = 0;
      if (this.action) {
        const A = ACTIONS[this.action.name];
        this.action.t += dt;
        const u = this.action.t / this.action.dur;
        if (u >= 1 || !A) this.action = null;
        else {
          const w = Math.sin(Math.min(1, u * 4) * Math.PI / 2) * (u > 0.72 ? Math.cos((u - 0.72) / 0.28 * Math.PI / 2) : 1);
          for (const key in A) if (key in T) T[key] = lerp(T[key], A[key], w);
          if (A.wob) {
            const o = Math.sin(this.action.t * A.wobF) * A.wob * w;
            if (this.action.name === "wave") {
              T.armRZ += o;
              T.armR += o * 0.3;
            } else if (this.action.name === "pet" || this.action.name === "feed") {
              T.armR += o;
            } else {
              T.armLZ += o;
              T.armRZ -= o;
            }
          }
          if (A.hop) this.hopK = Math.abs(Math.sin(this.action.t * 9)) * A.hop * w;
        }
      }
      if (this.armsUp > 0.01) {
        T.armL = lerp(T.armL, -2.75, this.armsUp);
        T.armR = lerp(T.armR, -2.75, this.armsUp);
        T.armLZ = lerp(T.armLZ, 0.35, this.armsUp);
        T.armRZ = lerp(T.armRZ, -0.35, this.armsUp);
        T.headRX = lerp(T.headRX, -0.25, this.armsUp);
      }
      const J = this.j;
      const kk = 1 - Math.exp(-(this.action ? 14 : 9) * dt);
      for (const key of POSE_KEYS) J[key] += (T[key] - J[key]) * kk;
      applyJoints(f,J);
      f.holding=name==="hold"||!!this.action;
      gaitPose(f,this.phase,this.walkK,running,this.ride?.type==="stair");
      f.head.rotation.y = name === "stand" || name === "hold" ? Math.sin(t * 0.6) * 0.14 * (1 - this.walkK) : 0;
      g.position.set(this.x, this.y + this.air + this.sitK * this.sitLift + this.hopK, this.z);
      if(this.jump)jumpPose(f,this.jump);
      if(this.ride?.type==="slide"&&this.ride.phase===1){
        const u=clamp(this.ride.s/SLIDE_LEN,0,1);
        const sway=Math.sin(Math.PI*u);
        const steer=Math.sin(slidePoint(this.ride.r.seg,Math.min(u+.035,1))[3]-slidePoint(this.ride.r.seg,Math.max(u-.035,0))[3]);
        const turn=clamp(steer,-.57,.57)*sway;
        f.chestPivot.rotation.z-=turn*.27;
        f.head.rotation.y+=turn*.36;
        f.head.rotation.x-=.12*sway;
        f.armL.rotation.z+=sway*.23-.18*turn;
        f.armR.rotation.z-=sway*.23+.18*turn;
        f.legL.rotation.x+=sway*.10;
        f.legR.rotation.x+=sway*.12;
      }
      g.rotation.y = this.yaw;
    }
  };

  // ../栖页_湖心岛的一天/src/cat.js
  var THREE7 = __toESM(require_three());
  var Cat = class {
    constructor(scene2, style={}) {
      const W2=style.base||"#fdf6ea",O=style.patch||"#f0a35c",P=style.nose||"#df9a89";
      this.home=style.home||["bank",-3.4,-35.6];
      this.name=style.name||"八条";
      this.line=style.line||"它抬头看你，尾巴在地上扫了一下。";
      const g = new THREE7.Group();
      this.group = g;
      const body = new THREE7.Group();
      g.add(body);
      this.body = body;
      const oval=(parent,color,x,y,z,rx,ry,rz,quality=14)=>{
        const part=mesh(new THREE.SphereGeometry(1,quality,Math.round(quality*.72)),mat(color,{flatShading:false}),x,y,z);
        part.scale.set(rx,ry,rz);parent.add(part);return part;
      };
      const tabby=new THREE.Color(O),coat=new THREE.Color(W2),dark=tabby.clone().multiplyScalar(.54);
      const fur=(parent,profile,paint)=>{
        const model=loft(parent,profile,W2,40);
        const g=model.geometry,p=g.attributes.position,colors=[];
        for(let i=0;i<p.count;i++){
          const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
          const color=paint(x,y,z);
          colors.push(color.r,color.g,color.b);
        }
        g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
        model.material=mat('#ffffff',{flatShading:false,vertexColors:true});
        model.userData.dynamic=true;
        return model;
      };
      this.coat=fur(body,[
        [.023,.03,.079,-.080],[.047,.104,.159,-.08],[.118,.159,.222,-.057],
        [.19,.16,.238,-.036],[.24,.152,.226,-.019],[.281,.142,.197,.009],
        [.33,.134,.146,.05],[.36,.119,.11,.09],[.395,.096,.092,.113],[.43,0,0,.124]
      ],(x,y,z)=>{
        if(z>.015+.018*Math.sin(42*x)||y<.173+.052*Math.cos(z*31+5*x))return coat;
        return Math.sin(z*68+Math.abs(x)*18)>.79?dark:tabby;
      });
      this.chest=oval(body,W2,0,.274,.125,.112,.136,.103,18);
      this.chest.userData.dynamic=true;
      this.legs=[];this.walkPhase=0;this.walkBlend=0;
      for(const side of [-1,1])for(const back of [false,true]){
        const leg=new THREE.Group();body.add(leg);
        leg.position.set(side*(back?.122:.068),back?.183:.235,back?-.115:.148);
        if(back){
          oval(leg,W2,0,-.057,-.005,.077,.105,.119,16);
          oval(leg,W2,0,-.119,.015,.055,.049,.096,14);
        }else{
          loft(leg,[[-.221,0,0,.024],[-.207,.032,.038,.014],[-.153,.035,.037,.008],[-.085,.037,.041,.002],[-.03,.045,.055,0],[.026,.043,.043,-.002],[.054,0,0,-.003]],W2,14);
        }
        const py=back?-.155:-.208,pz=back?.078:.037;
        oval(leg,W2,0,py,pz,.043,.029,.062);
        for(const u of [-1,0,1])oval(leg,W2,u*.023,py-.004,pz+.037-.005*Math.abs(u),.018,.020,.023,10);
        combineRigidParts(leg);
        this.legs.push({leg,side,back});
      }
      const head=this.head=new THREE.Group();body.add(head);
      head.position.set(0,.47,.15);
      fur(head,[
        [-.129,0,.002,.032],[-.124,.065,.073,.025],[-.109,.099,.103,.021],
        [-.077,.136,.131,.008],[-.045,.159,.147,.002],[-.014,.17,.151,0],
        [.013,.17,.15,0],[.037,.166,.143,-.002],[.067,.155,.13,-.008],
        [.094,.132,.112,-.013],[.114,.101,.084,-.017],[.132,.061,.051,-.018],[.139,0,0,-.02]
      ],(x,y,z)=>{
        if(y<-.039+.015*Math.sin(48*x)||z>.012&&y<.022+.11*Math.exp(-Math.pow((x+.007)*22,2)))return coat;
        return Math.cos(x*108+5*y)*Math.sin(y*33)>.55?dark:tabby;
      });
      this.ears=[];this.eyes=[];
      for(const side of [-1,1]){
        const ear=new THREE.Group();ear.position.set(side*.105,.08,-.026);ear.rotation.z=-side*.33;head.add(ear);
        loft(ear,[[-.034,.078,.052,0],[.016,.066,.044,0],[.067,.043,.028,-.005],[.109,.015,.011,-.009],[.115,0,0,-.009]],O,18);
        loft(ear,[[.001,.046,.009,.04],[.027,.041,.009,.038],[.076,.015,.007,.017],[.089,0,0,.012]],P,14);
        combineRigidParts(ear);this.ears.push(ear);
        const eye=new THREE.Group();head.add(eye);
        eye.position.set(side*.069,.002,.135);eye.rotation.y=side*.43;
        oval(eye,"#47342b",0,.001,0,.032,.032,.013);
        oval(eye,style.name==="芝麻"?"#96b9a5":"#ad945c",0,0,.005,.029,.029,.012);
        oval(eye,"#29201c",0,0,.011,.017,.027,.009);
        oval(eye,"#fff9ed",-.007,.013,.020,.0065,.0065,.003,8);
        oval(eye,"#efd8af",.011,-.010,.018,.0027,.0027,.002,8);
        combineRigidParts(eye);this.eyes.push(eye);
        oval(head,W2,.033*side,-.053,.131,.05,.037,.045);
        cord(head,[[0,-.053,.176],[side*.018,-.066,.174],[side*.037,-.063,.17]],.002,"#795044",5);
        for(const i of [-1,0,1]){
          const h=-.043+i*.011;
          cord(head,[[side*.047,h,.17],[side*.135,h+.014*i,.163],[side*(.238+i*.012),h+.034*i-.012,.113]],.00112,"#d2bca0",7);
        }
      }
      loft(head,[[-.054,0,0,.176],[-.044,.017,.008,.176],[-.033,.019,.008,.175],[-.03,0,0,.174]],"#b6675d",12);
      combineRigidParts(head);
      const col=mesh(new THREE.TorusGeometry(.113,.012,8,32),mat(style.collar||"#ba5543",{flatShading:false}),0,.364,.102);
      col.rotation.x=Math.PI/2;body.add(col);
      oval(body,"#e6b963",0,.338,.229,.021,.023,.02);
      oval(body,"#876040",0,.334,.248,.009,.0025,.0015,8);
      combineRigidParts(body);
      const rings=24,sides=9,tailGeo=new THREE.BufferGeometry(),tailRGB=[],triangles=[];
      const pos=new THREE.BufferAttribute(new Float32Array((rings+1)*sides*3),3);
      const normals=new THREE.BufferAttribute(new Float32Array(pos.array.length),3);
      for(let a=0;a<=rings;a++)for(let b=0;b<sides;b++){
        const col=a>=21?coat:a%6<2?dark:tabby;
        tailRGB.push(col.r,col.g,col.b);
        if(a){
          const k=a*sides+b,l=a*sides+(b+1)%sides;
          triangles.push(k-sides,l,k,l,k-sides,l-sides);
        }
      }
      tailGeo.setAttribute("position",pos);tailGeo.setAttribute("normal",normals);
      tailGeo.setAttribute("color",new THREE.Float32BufferAttribute(tailRGB,3));tailGeo.setIndex(triangles);
      const tail=mesh(tailGeo,mat("#fff",{vertexColors:true,side:THREE.DoubleSide,flatShading:false}));
      tail.frustumCulled=false;body.add(tail);
      const p=new THREE.Vector3(),along=new THREE.Vector3(),left=new THREE.Vector3(),up=new THREE.Vector3();
      this.shapeTail=(time,walk,happy)=>{
        p.set(0,.122+.05*walk,-.226);
        for(let i=0;i<=rings;i++){
          const t=i/rings,swing=time*(happy?3.6:1.8)-t*2.1;
          const pitch=.41+1.59*Math.sin(t*2.14)+.28*walk-.44*Math.cos(t*5);
          along.set(.38*Math.sin(swing)+.28*(1-walk),Math.sin(pitch),-Math.cos(pitch)).normalize();
          left.set(1,0,0).cross(along).normalize();up.crossVectors(along,left);
          if(i)p.addScaledVector(along,.023);
          const r=(.039-.012*t)*(i===rings?.04:i===rings-1?.79:1);
          for(let j=0;j<sides;j++){
            const c=Math.cos(j*TAU/sides),s=Math.sin(j*TAU/sides);
            const x=left.x*c+up.x*s,y=left.y*c+up.y*s,z=left.z*c+up.z*s;
            const k=i*sides+j;normals.setXYZ(k,x,y,z);pos.setXYZ(k,p.x+x*r,p.y+y*r,p.z+z*r);
          }
        }
        pos.needsUpdate=normals.needsUpdate=true;
      };
      this.shapeTail(0,0,false);

      g.scale.setScalar(style.size||1.25);
      scene2.add(g);
      this.heartFx = [];
      const tex = heartTex();
      for (let i = 0; i < 8; i++) {
        const s = new THREE7.Sprite(new THREE7.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false }));
        s.scale.setScalar(0.22);
        s.visible = false;
        scene2.add(s);
        this.heartFx.push({ s, t: 1, vx: 0, vz: 0 });
      }
      [this.region,this.x,this.z]=this.home;
      this.y=REGIONS[this.region].y;
      this.yaw=-.6;
      this.follow = false;
      this.hop = null;
      this.blinkT = 2;
      this.twitchT = 3;
      this.petT = 0;
      this.happy = 0;
      this.sync();
    }
    reset() {
      [this.region,this.x,this.z]=this.home;
      this.y=REGIONS[this.region].y;
      this.yaw=-.6;
      this.follow = false;
      this.hop = null;
      this.happy = 0;
      this.sync();
    }
    sync() {
      this.group.position.set(this.x, this.y, this.z);
      this.group.rotation.y = this.yaw;
    }
    place(region, x, z) {
      this.region = region;
      this.x = x;
      this.z = z;
      this.y = REGIONS[region].y;
      this.hop = null;
      this.sync();
    }
    hearts(n = 5) {
      for (let i = 0; i < n; i++) {
        const h = this.heartFx[Math.floor(Math.random() * this.heartFx.length)];
        h.t = -i * 0.12;
        h.s.visible = true;
        h.vx = (Math.random() - 0.5) * 0.5;
        h.vz = (Math.random() - 0.5) * 0.5;
      }
      this.happy = 1.6;
    }
    update(dt, t, player2) {
      this.walking=false;
      if(this.follow && player2 && !player2.ride){
        /* 跟着主控：同区域或相邻区域照常走过去；隔得远或被挡住时，直接落到主控身后 */
        const sameR=this.region===player2.region||(WALK_ADJ[this.region]||[]).includes(player2.region);
        const far=Math.hypot(player2.x-this.x,player2.z-this.z)>7;
        if(!sameR||far){
          let spot=[player2.x,player2.z];
          for(const [back,side] of [[-0.9,0],[-0.75,0.55],[-0.75,-0.55],[0,0]]){
            const sx=player2.x+Math.sin(player2.yaw)*back+Math.cos(player2.yaw)*side;
            const sz=player2.z+Math.cos(player2.yaw)*back-Math.sin(player2.yaw)*side;
            if(REGIONS[player2.region].inside(sx,sz)&&!blocked(player2.region,sx,sz)){spot=[sx,sz];break;}
          }
          this.region=player2.region;this.x=spot[0];this.z=spot[1];this.y=REGIONS[this.region].y;
          this.sync();
        } else {
        const targetX=player2.x-Math.sin(player2.yaw)*.93,targetZ=player2.z-Math.cos(player2.yaw)*.93;
        const dx=targetX-this.x,dz=targetZ-this.z,d=Math.hypot(dx,dz);
        if(d>.32 && Math.hypot(this.x-player2.x,this.z-player2.z)>.94){
          const a=Math.atan2(dx,dz),s=Math.min(d,3.3*dt);
          for(const offset of [0,.63,-.63]){
            const x=this.x+Math.sin(a+offset)*s,z=this.z+Math.cos(a+offset)*s;
            const r=regionAt(x,z,this.region);
            if(!r||blocked(r,x,z)) continue;
            this.x=x;this.z=z;this.region=r;this.y=REGIONS[r].y;
            this.yaw=angLerp(this.yaw,a+offset,Math.min(1,dt*8));
            this.walking=true;
            break;
          }
        }
        }
      }
      const look = player2 ? Math.atan2(player2.x - this.x, player2.z - this.z) - this.yaw : 0;
      const near = player2 && Math.hypot(player2.x - this.x, player2.z - this.z) < 7;
      const la = clamp((look + Math.PI * 3) % (Math.PI * 2) - Math.PI, -0.9, 0.9);
      this.head.rotation.y += ((near ? la : 0) - this.head.rotation.y) * Math.min(1, dt * 5);
      this.head.rotation.x = Math.sin(t * 1.1) * 0.04 + (this.happy > 0 ? 0.12 : 0);
      const priorX=this.group.position.x,priorZ=this.group.position.z;
      this.walkBlend+=((this.walking?1:0)-this.walkBlend)*(1-Math.exp(-13*dt));
      const k=this.walkBlend;
      if(this.walking)this.walkPhase+=Math.min(.3,Math.hypot(priorX-this.x,priorZ-this.z))*TAU/.94;
      const puff=.002*Math.sin(t*2.22);
      this.chest.position.y=.274+puff;
      this.coat.rotation.x=.17*k;
      this.head.position.y=.47+puff-.052*k+.01*Math.cos(this.walkPhase*2)*k;
      this.head.position.z=.15+.093*k;
      this.head.rotation.x+=(near?-.18:0)+.12*k;
      this.legs.forEach(({leg,side,back})=>{
        const cycle=this.walkPhase+(side<0?Math.PI:0)+(back?2.71:0);
        const swing=Math.cos(cycle),raise=Math.pow(Math.max(0,Math.sin(cycle)),2);
        leg.rotation.x=swing*k*.55;
        leg.position.z=(back?-.115:.148)+k*((back?-.054:.026)-.047*swing);
        leg.position.y=(back?.183:.235)+k*(.04*raise-.020*swing*swing);
      });
      this.shapeTail(t,k,this.happy>0);

      this.blinkT -= dt;
      if (this.blinkT < 0) this.blinkT = 2.6 + Math.random() * 2.4;
      const bl=this.happy>.63?.105:1-.94*Math.sin(Math.PI*clamp(this.blinkT/.20,0,1));
      this.eyes.forEach((e) => {
        e.scale.y = bl;
      });
      this.twitchT -= dt;
      if (this.twitchT < 0) this.twitchT = 3 + Math.random() * 4;
      const tw = this.twitchT < 0.18 ? Math.sin(this.twitchT * 60) * 0.25 : 0;
      this.ears[0].rotation.x = tw;
      this.ears[1].rotation.x = -tw;
      if (this.happy > 0) this.happy -= dt;
      this.body.position.y=.007*k*Math.abs(Math.sin(this.walkPhase));
      this.heartFx.forEach((h) => {
        if (!h.s.visible) return;
        h.t += dt;
        if (h.t < 0) {
          h.s.material.opacity = 0;
          return;
        }
        const k = h.t / 1.3;
        h.s.position.set(this.x + h.vx * h.t, this.y + 0.85 + h.t * 0.75, this.z + h.vz * h.t);
        h.s.material.opacity = k < 0.2 ? k / 0.2 : Math.max(0, 1 - (k - 0.2) / 0.8);
        if (k >= 1) {
          h.s.visible = false;
          h.t = 1;
        }
      });
      this.sync();
    }
  };

  // ../栖页_湖心岛的一天/src/animals.js
  var THREE8 = __toESM(require_three());
  function heartPool(scene2, n = 8) {
    const tex = heartTex();
    const pool = [];
    for (let i = 0; i < n; i++) {
      const s = new THREE8.Sprite(new THREE8.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false }));
      s.scale.setScalar(0.22);
      s.visible = false;
      scene2.add(s);
      pool.push({ s, t: 1, vx: 0, vz: 0 });
    }
    return pool;
  }
  function angTo(a, b, t) {
    const d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    return a + d * t;
  }
  function buildDog() {
    const C = "#f6e3c2", P = "#c98f5e", D = "#3a2f28";
    const g = new THREE8.Group();
    const body = new THREE8.Group();
    g.add(body);
    const torso = sph(0.2, C, 0, 0.3, -0.02, 10, 8);
    torso.scale.set(0.92, 0.88, 1.55);
    body.add(torso);
    const patch = sph(0.15, P, 0.06, 0.36, -0.08, 8, 6);
    patch.scale.set(0.9, 0.7, 1.2);
    body.add(patch);
    const chest = sph(0.16, C, 0, 0.33, 0.2, 10, 8);
    chest.scale.set(0.95, 1.05, 0.9);
    body.add(chest);
    const head = new THREE8.Group();
    head.position.set(0, 0.5, 0.3);
    body.add(head);
    head.add(sph(0.165, C, 0, 0, 0, 12, 10));
    const snout = sph(0.09, "#fffaf0", 0, -0.04, 0.14, 10, 8);
    snout.scale.set(1, 0.85, 1.1);
    head.add(snout);
    head.add(sph(0.032, D, 0, -0.015, 0.235, 8, 6));
    const eyes = [];
    [-1, 1].forEach((s) => {
      const e = sph(0.028, D, s * 0.07, 0.035, 0.14, 8, 8);
      head.add(e);
      eyes.push(e);
      const hl = sph(9e-3, "#ffffff", s * 0.07 + 0.01, 0.047, 0.165, 5, 5);
      head.add(hl);
    });
    const ears = [];
    [-1, 1].forEach((s) => {
      const e = new THREE8.Group();
      e.position.set(s * 0.13, 0.09, -0.01);
      const flap = box(0.09, 0.17, 0.05, P, 0, -0.07, 0);
      e.add(flap);
      e.rotation.z = s * 0.45;
      head.add(e);
      ears.push(e);
    });
    const col = mesh(new THREE8.TorusGeometry(0.12, 0.022, 6, 14), mat("#e07a5f"));
    col.rotation.x = Math.PI / 2;
    col.position.set(0, 0.4, 0.2);
    body.add(col);
    body.add(sph(0.03, "#f2c14e", 0, 0.37, 0.31, 8, 6));
    const legs = [];
    [[0.1, 0.2], [-0.1, 0.2], [0.1, -0.2], [-0.1, -0.2]].forEach(([x, z]) => {
      const p = new THREE8.Group();
      p.position.set(x, 0.26, z);
      p.add(cyl(0.045, 0.04, 0.24, C, 0, -0.12, 0, 8));
      p.add(sph(0.05, "#fffaf0", 0, -0.23, 0.01, 8, 6));
      body.add(p);
      legs.push(p);
    });
    const tail = [];
    let parent = body;
    for (let i = 0; i < 4; i++) {
      const seg = new THREE8.Group();
      seg.position.set(0, i === 0 ? 0.4 : 0, i === 0 ? -0.28 : -0.09);
      const m = cyl(0.032, 0.028, 0.1, i > 1 ? P : C, 0, 0, -0.045, 6);
      m.rotation.x = Math.PI / 2;
      seg.add(m);
      parent.add(seg);
      parent = seg;
      tail.push(seg);
    }
    tail[0].rotation.x = 0.75;
    g.scale.setScalar(1.15);
    return { group: g, body, head, eyes, ears, legs, tail, snout };
  }
  function buildDuck() {
    const C = "#fff4c9", O = "#f0a35c", D = "#3a2f28";
    const g = new THREE8.Group();
    const body = new THREE8.Group();
    g.add(body);
    const torso = sph(0.2, C, 0, 0.22, -0.03, 10, 8);
    torso.scale.set(1, 0.82, 1.38);
    body.add(torso);
    const tail = cone(0.08, 0.16, C, 0, 0.3, -0.27, 6);
    tail.rotation.x = -0.9;
    body.add(tail);
    const wings = [];
    [-1, 1].forEach((s) => {
      const w = sph(0.13, "#fde9a8", s * 0.17, 0.25, -0.05, 8, 6);
      w.scale.set(0.35, 0.7, 1.25);
      body.add(w);
      wings.push(w);
    });
    const head = new THREE8.Group();
    head.position.set(0, 0.44, 0.17);
    body.add(head);
    head.add(cyl(0.06, 0.075, 0.12, C, 0, -0.07, -0.02, 8));
    head.add(sph(0.12, C, 0, 0.02, 0, 10, 8));
    const beak = cone(0.05, 0.13, O, 0, 0, 0.15, 5);
    beak.rotation.x = Math.PI / 2;
    head.add(beak);
    const eyes = [];
    [-1, 1].forEach((s) => {
      const e = sph(0.022, D, s * 0.065, 0.05, 0.095, 8, 8);
      head.add(e);
      eyes.push(e);
    });
    const feet = [];
    [-1, 1].forEach((s) => {
      const f = box(0.09, 0.02, 0.13, O, s * 0.07, 0.02, 0.03);
      body.add(f);
      feet.push(f);
    });
    g.scale.setScalar(1.2);
    return { group: g, body, head, eyes, wings, feet, tail };
  }
  var Animal = class {
    /* o: { kind:'dog'|'duck', name, region, x, z, yaw, points:[[x,z],...], speed } */
    constructor(scene2, o) {
      this.kind = o.kind;
      this.name = o.name;
      this.scene = scene2;
      const m = o.kind === "dog" ? buildDog() : buildDuck();
      Object.assign(this, m);
      this.baseScale = this.group.scale.x;
      this.scaleK = 1;
      scene2.add(this.group);
      this.points = o.points || [[o.x, o.z]];
      this.speed = o.speed || (o.kind === "dog" ? 1.5 : 0.9);
      this.x = o.x;
      this.z = o.z;
      this.y = REGIONS[o.region].y;
      this.yaw = o.yaw || 0;
      this.region = o.region;
      this.home = { x: o.x, z: o.z };
      this.walk = null;
      this.wait = 1.5 + Math.random() * 2;
      this.held = false;
      this.follow = false;
      this.followSpeed = o.followSpeed || (o.kind === "dog" ? 3.4 : 3.0);
      this.happy = 0;
      this.eatT = 0;
      this.blinkT = 2;
      this.walkK = 0;
      this.phase = 0;
      this.heartFx = heartPool(scene2);
      this.sync();
    }
    reset() {
      this.drop(this.home.x, this.home.z, this.region);
      this.wait = 2;
      this.walk = null;
      this.follow = false;
    }
    sync() {
      this.group.position.set(this.x, this.y, this.z);
      this.group.rotation.y = this.yaw;
      this.group.scale.setScalar(this.baseScale * this.scaleK);
    }
    place(region, x, z) {
      this.region = region;
      this.x = x;
      this.z = z;
      this.y = REGIONS[region].y;
      this.walk = null;
      this.sync();
    }
    /* 抱起来：之后每帧跟着玩家的胸口走 */
    hold() {
      this.held = true;
      this.walk = null;
    }
    drop(x, z, region) {
      this.held = false;
      this.region = region || this.region;
      this.x = x;
      this.z = z;
      this.y = REGIONS[this.region].y;
      this.happy = 1.2;
      this.sync();
    }
    /* 找主控身后一个能站的位置（跨区域或跟丢时用） */
    spotBehind(player2) {
      const cands = [[-0.9, 0], [-0.75, 0.55], [-0.75, -0.55], [0, 0]];
      for (const [back, side] of cands) {
        const x = player2.x + Math.sin(player2.yaw) * back + Math.cos(player2.yaw) * side;
        const z = player2.z + Math.cos(player2.yaw) * back - Math.sin(player2.yaw) * side;
        if (REGIONS[player2.region].inside(x, z) && !blocked(player2.region, x, z)) return [x, z];
      }
      return [player2.x, player2.z];
    }
    hearts(n = 5) {
      for (let i = 0; i < n; i++) {
        const h = this.heartFx[Math.floor(Math.random() * this.heartFx.length)];
        h.t = -i * 0.12;
        h.s.visible = true;
        h.vx = (Math.random() - 0.5) * 0.5;
        h.vz = (Math.random() - 0.5) * 0.5;
      }
      this.happy = 1.8;
    }
    eat() {
      this.eatT = 1.6;
      this.happy = 1.8;
    }
    /* 离某个 NPC 太近：朝远离它的方向挪开 */
    makeWay() {
      for (const n of npcs) {
        if (n.region !== this.region || n.hop) continue;
        const dx = this.x - n.x, dz = this.z - n.z, d = Math.hypot(dx, dz);
        if (d >= 0.78) continue;
        const ux = d > 0.02 ? dx / d : 1, uz = d > 0.02 ? dz / d : 0;
        for (const step of [1.0, 0.7, 1.4]) {
          const tx = this.x + ux * step, tz = this.z + uz * step;
          if (REGIONS[this.region].inside(tx, tz) && !blocked(this.region, tx, tz)) {
            this.walk = { x: tx, z: tz };
            return true;
          }
        }
      }
      return false;
    }
    /* 下一步会不会撞进 NPC 怀里（只有更靠近时才让路） */
    npcBlocks(x, z) {
      for (const n of npcs) {
        if (n.region !== this.region) continue;
        const dn = Math.hypot(n.x - x, n.z - z);
        if (dn < 0.62 && dn < Math.hypot(n.x - this.x, n.z - this.z)) return true;
      }
      return false;
    }
    /* 头顶标签的位置 */
    labelPos() {
      return [this.x, this.y + (this.kind === "dog" ? 0.95 : 0.85), this.z];
    }
    update(dt, t, player2) {
      if (this.held && player2) {
        const k = 1 - Math.exp(-18 * dt);
        const tx = player2.x + Math.sin(player2.yaw) * 0.42, tz = player2.z + Math.cos(player2.yaw) * 0.42;
        const ty = player2.y + player2.hopK + 0.74 + player2.sitK * player2.sitLift;
        this.x += (tx - this.x) * k;
        this.z += (tz - this.z) * k;
        this.y += (ty - this.y) * k;
        this.yaw = angTo(this.yaw, player2.yaw, 1 - Math.exp(-12 * dt));
        this.region = player2.region;
        this.walkK += (0 - this.walkK) * Math.min(1, dt * 8);
        this.scaleK += (0.74 - this.scaleK) * Math.min(1, dt * 10);
      } else {
        const near = player2 && Math.hypot(player2.x - this.x, player2.z - this.z) < 1.1;
        let moving = false;
        if (this.makeWay()) {
          // 正在给同学让路
        } else if (this.follow && player2) {
          // 跟着主控：跨区域时落到身后，同区域内保持一臂距离
          this.walk = null;
          if (!player2.ride) {
            if (this.region !== player2.region) {
              const spot = this.spotBehind(player2);
              this.region = player2.region;
              this.x = spot[0];
              this.z = spot[1];
              this.y = REGIONS[this.region].y;
              this.happy = 0.8;
            } else {
              const dx = player2.x - this.x, dz = player2.z - this.z, d = Math.hypot(dx, dz);
              if (d > 6) {
                const spot = this.spotBehind(player2);
                this.x = spot[0];
                this.z = spot[1];
              } else if (d > 1.7) {
                const step = Math.min(d - 1.25, this.followSpeed * dt);
                const nx = this.x + dx / d * step, nz = this.z + dz / d * step;
                if (this.npcBlocks(nx, nz)) { /* 等 NPC 先走开 */ }
                else if (!blocked(this.region, nx, nz)) { this.x = nx; this.z = nz; moving = true; }
                else if (!blocked(this.region, nx, this.z)) { this.x = nx; moving = true; }
                else if (!blocked(this.region, this.x, nz)) { this.z = nz; moving = true; }
                this.yaw = angTo(this.yaw, Math.atan2(dx, dz), 1 - Math.exp(-10 * dt));
              } else if (d > 0.05) {
                this.yaw = angTo(this.yaw, Math.atan2(dx, dz), 1 - Math.exp(-5 * dt));
              }
            }
          }
        }
        else if (this.walk) {
          const w = this.walk;
          const dx = w.x - this.x, dz = w.z - this.z, d = Math.hypot(dx, dz);
          if (d < 0.12 || near) {
            this.walk = null;
            this.wait = 2 + Math.random() * 4;
          } else {
            const st = Math.min(d, this.speed * dt);
            const nx = this.x + dx / d * st, nz = this.z + dz / d * st;
            if (this.npcBlocks(nx, nz)) {
              this.walk = null;
              this.wait = 0.8 + Math.random();
            } else if (blocked(this.region, nx, nz)) {
              this.walk = null;
              this.wait = 1;
            } else {
              this.x = nx;
              this.z = nz;
              this.yaw = angTo(this.yaw, Math.atan2(dx, dz), 1 - Math.exp(-8 * dt));
            }
          }
        } else {
          this.wait -= dt;
          if (this.wait <= 0 && !near) {
            const p = this.points[Math.floor(Math.random() * this.points.length)];
            if (!blocked(this.region, p[0], p[1]) && !this.npcBlocks(p[0], p[1])) this.walk = { x: p[0], z: p[1] };
            this.wait = 0.5;
          }
        }
        if (this.walk) moving = true;
        this.walkK += ((moving ? 1 : 0) - this.walkK) * Math.min(1, dt * 8);
        this.scaleK += (1 - this.scaleK) * Math.min(1, dt * 10);
        this.phase += dt * (this.kind === "dog" ? 11 : 8) * (moving ? 1 : 0);
        this.y = REGIONS[this.region].y;
      }
      const wk = this.walkK;
      const hp = this.happy > 0 ? 1 : 0;
      if (this.kind === "dog") {
        const sw = Math.sin(this.phase) * 0.6 * wk;
        this.legs[0].rotation.x = sw;
        this.legs[3].rotation.x = sw;
        this.legs[1].rotation.x = -sw;
        this.legs[2].rotation.x = -sw;
        this.body.position.y = Math.abs(Math.sin(this.phase)) * 0.025 * wk + (hp ? Math.abs(Math.sin(t * 9)) * 0.05 : 0);
        this.tail.forEach((s, i) => {
          s.rotation.y = Math.sin(t * (hp ? 16 : 7) + i * 0.5) * (0.22 + i * 0.05);
        });
        this.head.rotation.x = this.eatT > 0 ? 0.75 + Math.sin(t * 14) * 0.12 : Math.sin(t * 1.3) * 0.05;
        this.head.rotation.z = hp ? Math.sin(t * 5) * 0.14 : 0;
        this.ears.forEach((e, i) => {
          e.rotation.x = Math.sin(t * 2 + i) * 0.06 - wk * 0.15;
        });
      } else {
        const waddle = Math.sin(this.phase) * 0.22 * wk;
        this.body.rotation.z = waddle;
        this.body.position.y = Math.abs(Math.sin(this.phase)) * 0.02 * wk + (hp ? Math.abs(Math.sin(t * 8)) * 0.05 : 0);
        this.head.rotation.x = this.eatT > 0 ? 0.9 + Math.sin(t * 15) * 0.12 : Math.sin(t * 1.6) * 0.06;
        this.wings.forEach((w, i) => {
          w.rotation.z = (i ? -1 : 1) * (hp ? Math.abs(Math.sin(t * 14)) * 0.7 : Math.sin(t * 2 + i) * 0.05);
        });
        this.feet.forEach((f, i) => {
          f.position.z = 0.03 + (i ? -1 : 1) * Math.sin(this.phase) * 0.06 * wk;
        });
      }
      this.blinkT -= dt;
      if (this.blinkT < 0) this.blinkT = 2.4 + Math.random() * 2.6;
      const bl = this.blinkT < 0.12 ? 0.12 : 1;
      this.eyes.forEach((e) => {
        e.scale.y = bl;
      });
      if (this.happy > 0) this.happy -= dt;
      if (this.eatT > 0) this.eatT -= dt;
      this.heartFx.forEach((h) => {
        if (!h.s.visible) return;
        h.t += dt;
        if (h.t < 0) {
          h.s.material.opacity = 0;
          return;
        }
        const k = h.t / 1.3;
        h.s.position.set(this.x + h.vx * h.t, this.y + 0.8 + h.t * 0.75, this.z + h.vz * h.t);
        h.s.material.opacity = k < 0.2 ? k / 0.2 : Math.max(0, 1 - (k - 0.2) / 0.8);
        if (k >= 1) {
          h.s.visible = false;
          h.t = 1;
        }
      });
      this.sync();
    }
  };

  // ../栖页_湖心岛的一天/src/npc.js
  function angTo2(a, b, t) {
    const d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    return a + d * t;
  }
  var Npc = class {
    /* o: { id, name, look, region, x, z, yaw, speed, lines,
            points: [{ x, z, pose, yaw, wait, seat:[x,z,yaw] }] } */
    constructor(parent, o) {
      this.id = o.id;
      this.name = o.name;
      this.f = makeFigure(o.look);
      parent.add(this.f.group);
      this.region = o.region;
      this.homeRegion = o.region;
      this.home = { x: o.x, z: o.z, yaw: o.yaw || 0 };
      this.x = o.x;
      this.z = o.z;
      this.y = REGIONS[o.region].y;
      this.yaw = o.yaw || 0;
      this.yawT = this.yaw;
      this.points = o.points;
      this.lines = o.lines;
      this.speed = o.speed || 1.25;
      this.idx = 0;
      this.state = "idle";
      this.wait = 1 + Math.random() * 3;
      this.pose = "stand";
      this.seat = null;
      this.hop = null;
      this.stuck = 0;
      this.phase = Math.random() * 6;
      this.walkK = 0;
      this.moved = 0;
      this.lineIdx = 0;
      this.talkT = 0;
      this.action = null;
      this.j = Object.assign({}, POSES.stand);
      this.T = Object.assign({}, POSES.stand);
      this.standPt = { x: this.x, z: this.z };
      this.hopY = 0;
      this.sync();
    }
    reset() {
      this.x = this.home.x;
      this.z = this.home.z;
      this.yaw = this.yawT = this.home.yaw;
      this.region = this.homeRegion;
      this.state = "idle";
      this.wait = 1 + Math.random() * 3;
      this.pose = "stand";
      this.seat = null;
      this.hop = null;
      this.action = null;
      this.seatHold = null;
      this.film = null;
      this.hopY = 0;
      this.standPt = { x: this.x, z: this.z };
      this.idx = 0;
      this.sync();
    }
    sync() {
      const g = this.f.group;
      g.position.set(this.x, this.y, this.z);
      g.rotation.y = this.yaw;
    }
    labelPos() {
      return [this.x, this.y + (this.pose === "lie" ? 0.9 : this.pose === "sit" || this.pose === "read" ? 1.65 : 1.95), this.z];
    }
    /* 被人点了一下：正在走的话先原地停一会儿，等对方走过来 */
    hold(sec) {
      if (this.state === "walk" && !this.hop) {
        this.state = "idle";
        this.pose = "stand";
        this.wait = sec || 4;
      }
    }
    talk() {
      this.state = "talk";
      this.talkT = 3.2;
      if (this.pose === "stand" || this.pose === "lean") this.action = { name: "wave", t: 0, dur: 1.6 };
    }
    nextLine() {
      const s = this.lines[this.lineIdx % this.lines.length];
      this.lineIdx++;
      return s;
    }
    update(dt, t, player2) {
      const px = this.x, pz = this.z;
      const sameRegion = player2 && player2.region === this.region;
      const dist = player2 ? Math.hypot(player2.x - this.x, player2.z - this.z) : 99;
      const blockedByPlayer = sameRegion && dist < 1.05;
      if (this.film || this.seatHold) {
        const F = this.film || this.seatHold;
        const wp = F.path && F.path.length ? F.path[0] : null;
        if (wp) {
          const dx = wp[0] - this.x, dz = wp[1] - this.z, d = Math.hypot(dx, dz);
          if (d < 0.12) { F.path.shift(); }
          else {
            const st = Math.min(d, (F.speed || 2.3) * dt);
            this.x += dx / d * st; this.z += dz / d * st;
            this.yawT = Math.atan2(dx, dz);
            this.pose = "stand"; this.state = "walk"; this.hop = null; this.seat = null; this.hopY = 0;
          }
        } else if (F.release) {
          this.seatHold = null;
          this.pose = "stand"; this.state = "idle"; this.wait = 1.2; this.hopY = 0;
        } else {
          this.x = F.x; this.z = F.z; this.yaw = this.yawT = F.yaw;
          this.pose = F.pose || "sit"; this.state = "idle"; this.wait = 3; this.hop = null; this.seat = null;
          this.hopY = F.lift || 0;
        }
      } else if (this.hop) {
        const h2 = this.hop;
        h2.t += dt / 0.45;
        const k2 = Math.min(1, h2.t);
        this.x = h2.fx + (h2.tx - h2.fx) * k2;
        this.z = h2.fz + (h2.tz - h2.fz) * k2;
        this.hopY = Math.sin(Math.PI * k2) * (h2.h || 0.35);
        if (k2 >= 1) {
          this.hop = null;
          this.hopY = 0;
          if (h2.sit) this.pose = h2.pose;
          else this.seat = null;
        }
      } else if (this.state === "talk") {
        this.talkT -= dt;
        if (player2 && sameRegion) this.yawT = Math.atan2(player2.x - this.x, player2.z - this.z);
        if (this.talkT <= 0) {
          this.state = "idle";
          this.wait = 1.2;
        }
      } else if (this.state === "walk") {
        const w = this.points[this.idx];
        const dx = w.x - this.x, dz = w.z - this.z, d = Math.hypot(dx, dz);
        if (blockedByPlayer) {
          this.playerWait = (this.playerWait || 0) + dt;
          if (this.playerWait > 3) { this.state = "idle"; this.wait = 0.6; this.playerWait = 0; }
        } else if (d < 0.12) {
          this.state = "idle";
          if (w.yaw !== void 0) this.yawT = w.yaw;
          this.wait = w.wait || (w.pose ? 9 : 3);
          this.standPt = { x: w.x, z: w.z };
          if (w.seat) {
            this.seat = w;
            if (w.seat[2] !== void 0) this.yawT = w.seat[2];
            this.pose = "stand";
            this.hop = { t: 0, fx: this.x, fz: this.z, tx: w.seat[0], tz: w.seat[1], sit: true, pose: w.pose || "sit", h: 0.22 };
          } else {
            this.pose = w.pose || "stand";
          }
        } else {
          const st = Math.min(d, this.speed * dt);
          const nx = this.x + dx / d * st, nz = this.z + dz / d * st;
          const r = regionAt(nx, nz, this.region);
          let animalAhead = false;
          for (const a of animals) {
            if (a.held || a.region !== this.region) continue;
            const da = Math.hypot(a.x - nx, a.z - nz);
            if (da < 0.62 && da < Math.hypot(a.x - this.x, a.z - this.z)) { animalAhead = true; break; }
          }
          if (animalAhead) {
            // 等小动物先走开；一直不走就先去下一个航点，不硬穿
            this.animalWait = (this.animalWait || 0) + dt;
            if (this.animalWait > 2.5) {
              this.state = "idle";
              this.wait = 0.6;
              this.animalWait = 0;
            }
          } else if (!r || (!blocked(this.region, this.x, this.z) && blocked(r, nx, nz))) {
            this.stuck += dt;
            if (this.stuck > 0.8) {
              this.state = "idle";
              this.wait = 1;
              this.stuck = 0;
            }
          } else {
            this.x = nx;
            this.z = nz;
            this.region = r;
            this.yawT = Math.atan2(dx, dz);
            this.stuck = 0;
            this.animalWait = 0;
            this.playerWait = 0;
          }
        }
      } else {
        this.wait -= dt;
        if (this.wait <= 0) {
          this.idx = (this.idx + 1) % this.points.length;
          const w = this.points[this.idx];
          this.pose = "stand";
          if (this.seat) {
            this.hop = { t: 0, fx: this.x, fz: this.z, tx: this.seat.x, tz: this.seat.z };
            this.seat = null;
          }
          this.state = "walk";
          this.stuck = 0;
          if (w.region) this.region = w.region;
        }
      }
      this.moved = Math.hypot(this.x - px, this.z - pz);
      this.y = REGIONS[this.region].y;
      this.yaw = angTo2(this.yaw, this.yawT, 1 - Math.exp(-9 * dt));
      const k = 1 - Math.exp(-9 * dt);
      const moving = this.moved > 1e-3 && this.state === "walk";
      this.walkK += ((moving ? 1 : 0) - this.walkK) * k;
      this.phase+=this.moved*TAU/1.36;
      const P = POSES[this.pose] || POSES.stand;
      const T = this.T;
      for (const key of POSE_KEYS) T[key] = P[key];
      const br = Math.sin(t * 1.5 + this.home.x) * 0.012;
      T.hipY += br;
      if (this.pose === "read") T.headRX += Math.sin(t * 0.5) * 0.05;
      if (this.pose === "lie") {
        T.legL += Math.sin(t * 0.8 + 1) * 0.06;
        T.armLZ += Math.sin(t * 0.6) * 0.06;
      }
      if (this.action) {
        const A = ACTIONS[this.action.name];
        this.action.t += dt;
        const u = this.action.t / this.action.dur;
        if (u >= 1 || !A) this.action = null;
        else {
          const w = Math.sin(Math.min(1, u * 4) * Math.PI / 2) * (u > 0.72 ? Math.cos((u - 0.72) / 0.28 * Math.PI / 2) : 1);
          for (const key in A) if (key in T) T[key] = T[key] + (A[key] - T[key]) * w;
          if (A.wob) {
            const o = Math.sin(this.action.t * A.wobF) * A.wob * w;
            T.armRZ += o;
            T.armR += o * 0.3;
          }
        }
      }
      const J = this.j;
      const kk = 1 - Math.exp(-(this.action ? 13 : 8) * dt);
      for (const key of POSE_KEYS) J[key] += (T[key] - J[key]) * kk;
      applyJoints(this.f, J);
      if(this.pose==="stand"&&!this.hop)gaitPose(this.f,this.phase,this.walkK,0);
      let look = 0;
      if (sameRegion && dist < 6 && this.pose !== "lie" && !this.film) {
        const a = Math.atan2(player2.x - this.x, player2.z - this.z) - this.yaw;
        look = Math.max(-0.9, Math.min(0.9, (a + Math.PI * 3) % (Math.PI * 2) - Math.PI));
      }
      const h = this.f.head;
      h.rotation.y += (look - h.rotation.y) * Math.min(1, dt * 4);
      const g = this.f.group;
      g.position.set(this.x, this.y + (this.hopY || 0), this.z);
      g.rotation.y = this.yaw;
    }
  };
  function makeNpcs(scene2, I2) {
    const list = [];
    const add = (parent, o) => {
      const n = new Npc(parent, o);
      n.homeRegion = o.region;
      list.push(n);
      return n;
    };
    add(scene2, {
      id: "shu",
      name: "\u963F\u6811",
      region: "bank",
      x: -12,
      z: -36.6,
      yaw: 1.4,
      speed: 1.35,
      look: { coat: "#7fae8b", pants: "#5f6f86", hair: "#3d322c", scarf: "#f2c14e", pack: "#e07a5f" },
      points: [
        { x: -12, z: -36.6, wait: 3 },
        { x: -5.51, z: -33.8, wait: 1 },
        { x: -5.51, z: -20, pose: "lean", yaw: -Math.PI / 2, wait: 10 },
        { x: -5.51, z: -7.2, wait: 1 },
        { x: -5.51, z: -5.7, wait: 4 },
        { x: -5.51, z: -7.2, wait: 1 },
        { x: -5.51, z: -20, pose: "lean", yaw: -Math.PI / 2, wait: 8 },
        { x: -5.51, z: -33.8, wait: 1 }
      ],
      lines: ["\u6865\u9762\u53EA\u6709\u4E00\u7C73\u516D\u5BBD\uFF0C\u4E24\u4E2A\u4EBA\u5E76\u6392\u8D70\u521A\u521A\u597D\u3002", "\u4F60\u4E5F\u6765\u770B\u665A\u971E\uFF1F\u4E1C\u8FB9\u90A3\u6735\uFF0C\u50CF\u4E0D\u50CF\u4E00\u53EA\u8DB4\u7740\u7684\u732B\u3002", "\u6211\u6BCF\u5929\u8FD9\u4E2A\u65F6\u5019\u90FD\u6765\u8D70\u4E00\u8D9F\uFF0C\u5C31\u5F53\u6563\u6B65\u3002"]
    });
    add(scene2, {
      id: "man",
      name: "\u5C0F\u6EE1",
      region: "bank",
      x: -8.6,
      z: -36.4,
      yaw: 0,
      speed: 1.1,
      look: { coat: "#f2c14e", pants: "#6b7a8f", hair: "#5b4636", longHair: true, scarf: "#7fae8b" },
      points: [
        { x: -8.6, z: -36.4, seat: [-8.6, -37.32, 0], pose: "sit", wait: 16 },
        { x: -3.5, z: -36.9, wait: 4 },
        { x: -14, z: -36.4, wait: 3 }
      ],
      lines: ["\u957F\u6905\u6709\u70B9\u51C9\uFF0C\u53EF\u662F\u5750\u7740\u8212\u670D\u3002", "\u6C34\u4F4D\u6807\u5C3A\u4ECA\u5929\u6BD4\u6628\u5929\u9AD8\u4E86\u4E00\u70B9\u70B9\u3002", "\u6865\u5934\u90A3\u53EA\u732B\u53EB\u516B\u6761\uFF0C\u80E1\u987B\u4E00\u8FB9\u56DB\u6839\u3002"]
    });
    add(scene2, {
      id: "xia",
      name: "\u77E5\u590F",
      region: "isle",
      x: -9.5,
      z: 2,
      yaw: 1.2,
      speed: 1.2,
      look: { coat: "#c98bb0", pants: "#5f6f86", hair: "#2f2823", longHair: true, scarf: "#fbe3a8", hat: "#f2c14e" },
      points: [
        { x: -9.5, z: 2, wait: 3 },
        { x: -11, z: 3.2, wait: 2 },
        { x: -8.2, z: 6, pose: "crouch", yaw: 0.6, wait: 7 },
        { x: -1.8, z: 6.9, pose: "lie", yaw: 0.4, wait: 14 },
        { x: -9.9, z: 5.7, wait: 1 },
        { x: -10.4, z: -1.2, wait: 3 }
      ],
      lines: ["\u8349\u5730\u4E0A\u8EBA\u4E00\u4F1A\u513F\uFF0C\u4EC0\u4E48\u90FD\u4E0D\u7528\u60F3\u3002", "\u4F60\u770B\u90A3\u68F5\u6811\uFF0C\u98CE\u4E00\u5439\u5C31\u6389\u53F6\u5B50\u3002", "\u8FD9\u5C9B\u7ED5\u4E00\u5708\u53EA\u8981\u4E94\u5206\u949F\uFF0C\u6211\u4ECA\u5929\u5DF2\u7ECF\u7ED5\u4E86\u4E09\u5708\u3002"]
    });
    add(scene2, {
      id: "che",
      name: "\u963F\u6F88",
      region: "isle",
      x: 10.4,
      z: 5,
      yaw: -1.2,
      speed: 1.1,
      look: { coat: "#6f9fb5", pants: "#6b5b4a", hair: "#4a3b32", glasses: true, scarf: "#e07a5f" },
      points: [
        { x: 10.4, z: 5, wait: 3 },
        { x: 12.2, z: 3.9, pose: "crouch", yaw: 1.4, wait: 8 },
        { x: 9, z: 6, wait: 3 },
        { x: 11.6, z: 4.6, wait: 2 }
      ],
      lines: ["\u6D45\u6C9F\u91CC\u7684\u6C34\u5F88\u6D45\uFF0C\u80FD\u770B\u89C1\u6C9F\u5E95\u7684\u77F3\u5934\u3002", "\u9E22\u5C3E\u7684\u53F6\u5B50\u5728\u6C34\u8FB9\u6392\u6210\u4E00\u6392\uFF0C\u50CF\u6CA1\u6253\u5F00\u7684\u4F1E\u3002", "\u6211\u5728\u8FD9\u513F\u7B49\u9E2D\u5B50\u6E38\u8FC7\u6765\u3002"]
    });
    add(I2.groups[1], {
      id: "wen",
      name: "\u6587\u9759",
      region: "in1",
      x: 5.5,
      z: 0.5,
      yaw: -1.5,
      speed: 1,
      look: { coat: "#b08968", pants: "#7a6a8a", hair: "#3d322c", longHair: true, glasses: true, scarf: "#8fbf8a" },
      points: [
        { x: 5.5, z: 0.5, wait: 3 },
        { x: 4.5, z: -2.6, wait: 6 },
        { x: 3, z: 1.9, seat: [3, 2.55, 0], pose: "read", wait: 18 },
        { x: -5.5, z: 0.8, wait: 4 }
      ],
      lines: ["\u8FD9\u4E00\u6392\u7684\u4E66\u6211\u90FD\u7FFB\u8FC7\u4E00\u904D\u4E86\u3002", "\u7A97\u8FB9\u7684\u4F4D\u7F6E\u6700\u62A2\u624B\uFF0C\u6765\u665A\u4E86\u5C31\u53EA\u5269\u7AD9\u7740\u7684\u4EFD\u3002", "\u5618\u2014\u2014\u6797\u5B66\u59D0\u5728\u90A3\u8FB9\u6574\u7406\u4E66\u67B6\u3002"]
    });
    add(I2.groups[2], {
      id: "cola",
      name: "\u53EF\u4E50",
      region: "in2",
      x: 0.5,
      z: -1.5,
      yaw: 0.8,
      speed: 1.05,
      look: { coat: "#e07a5f", pants: "#5b7fa6", hair: "#2f2823", hat: "#7fae8b", scarf: "#f2c14e" },
      points: [
        { x: 0.5, z: -1.5, wait: 3 },
        { x: 1.5, z: 2.3, wait: 4 },
        { x: 5.7, z: 2.2, wait: 3 },
        { x: 5.7, z: 0.4, seat: [5.35, 0.4, -Math.PI / 2], pose: "sit", wait: 15 },
        { x: 5.7, z: 2.2, wait: 1 },
        { x: 1.5, z: 2.3, wait: 1 }
      ],
      lines: ["\u6211\u6298\u7684\u7EB8\u9E64\u603B\u662F\u6B6A\u6B6A\u626D\u626D\u7684\u3002", "\u5C0F\u79BE\u4E0B\u68CB\u5F88\u5389\u5BB3\uFF0C\u4F60\u5C0F\u5FC3\u70B9\u3002", "\u5C55\u793A\u67B6\u4E0A\u6446\u6EE1\u4E86\uFF0C\u5927\u5BB6\u90FD\u5F88\u52AA\u529B\u3002"]
    });
    add(I2.groups[3], {
      id: "feng",
      name: "\u5357\u98CE",
      region: "in3",
      x: 2.5,
      z: 0.5,
      yaw: -1.4,
      speed: 1,
      look: { coat: "#8fb8c9", pants: "#6b7a8f", hair: "#5b4636", scarf: "#c98bb0", pack: "#f2c14e" },
      points: [
        { x: 2.5, z: 0.5, wait: 3 },
        { x: -2.2, z: -2.6, pose: "lean", yaw: Math.PI, wait: 12 },
        { x: 2, z: -2.4, wait: 4 },
        { x: 4.6, z: 2.4, wait: 6 }
      ],
      lines: ["\u5317\u7A97\u7684\u98CE\u6700\u8212\u670D\uFF0C\u7AD9\u4E00\u4F1A\u513F\u5C31\u4E0D\u60F3\u52A8\u4E86\u3002", "\u963F\u8FDC\u4ECA\u665A\u8981\u653E\u77ED\u7247\uFF0C\u4F60\u62FF\u5230\u7968\u6839\u4E86\u5417\uFF1F", "\u6211\u5728\u8FD9\u513F\u7AD9\u4E86\u4E00\u4E0B\u5348\uFF0C\u4EC0\u4E48\u4E5F\u6CA1\u5199\u3002"]
    });
    return list;
  }

  // ../栖页_湖心岛的一天/src/env.js
  var THREE9 = __toESM(require_three());
  var SEASONS = {
    spring: {
      id: "spring",
      name: "\u6625",
      sunrise: 6.1,
      sunset: 18.5,
      maxEl: 60,
      fall: "petal",
      leaf: { pine0: "#8fbf8a", pine1: "#9ccb94", pine2: "#aad6a0", round: "#b9dba2", warm: "#f6c3d0", rose: "#f2a9bb" },
      ground: { isle: "#b5d290", bank: "#bdd599", ring: "#cbe0b6", hills: ["#bcd6a8", "#cbdcae"], reeds: "#9fd08f" },
      water: ["#5f9bb0", "#8fc2c9"],
      tint: "#fff4ea"
    },
    summer: {
      id: "summer",
      name: "\u590F",
      sunrise: 5.6,
      sunset: 19.1,
      maxEl: 72,
      fall: "firefly",
      leaf: { pine0: "#7fb884", pine1: "#8fc690", pine2: "#9fd09c", round: "#9fca8e", warm: "#8fbf8a", rose: "#eaa08a" },
      ground: { isle: "#a0c97d", bank: "#a7c885", ring: "#c2dba8", hills: ["#aecb9a", "#bfd4a6"], reeds: "#86c27e" },
      water: ["#4f97b4", "#86ccd2"],
      tint: "#fffaf0"
    },
    autumn: {
      id: "autumn",
      name: "\u79CB",
      sunrise: 6.5,
      sunset: 18,
      maxEl: 50,
      fall: "leaf",
      leaf: { pine0: "#8aa878", pine1: "#98b486", pine2: "#a6c094", round: "#e3ad52", warm: "#e07a3c", rose: "#c9583e" },
      ground: { isle: "#dcd09a", bank: "#e0d6aa", ring: "#d6c896", hills: ["#cdbb8a", "#d8c99c"], reeds: "#d9c070" },
      water: ["#5a8fa0", "#a8c2b8"],
      tint: "#ffeed8"
    },
    winter: {
      id: "winter",
      name: "\u51AC",
      sunrise: 7,
      sunset: 17.4,
      maxEl: 36,
      fall: "snow",
      leaf: { pine0: "#7c9a8a", pine1: "#8aa898", pine2: "#c9d8d4", round: "#e8eef0", warm: "#dfe6ea", rose: "#e6dfe0" },
      ground: { isle: "#eef2f2", bank: "#f0f2f0", ring: "#e6ebec", hills: ["#dfe6e8", "#e9eef0"], reeds: "#d8d2bc" },
      water: ["#4d7f96", "#a9cbd6"],
      tint: "#eaf2ff"
    }
  };
  var WEATHERS = {
    clear: { id: "clear", name: "\u6674", cloud: 0.12, dim: 0, fog: 1, wind: 0.4, rain: 0, snow: 0 },
    cloudy: { id: "cloudy", name: "\u591A\u4E91", cloud: 0.5, dim: 0.18, fog: 1, wind: 0.7, rain: 0, snow: 0 },
    overcast: { id: "overcast", name: "\u9634", cloud: 0.92, dim: 0.5, fog: 1.15, wind: 0.8, rain: 0, snow: 0 },
    drizzle: { id: "drizzle", name: "\u5C0F\u96E8", cloud: 0.85, dim: 0.45, fog: 1.3, wind: 1, rain: 1, snow: 0 },
    mist: { id: "mist", name: "\u8584\u96FE", cloud: 0.6, dim: 0.25, fog: 2.6, wind: 0.2, rain: 0, snow: 0 },
    snow: { id: "snow", name: "\u4E0B\u96EA", cloud: 0.8, dim: 0.35, fog: 1.5, wind: 0.6, rain: 0, snow: 1 }
  };
  var SEASON_IDS = Object.keys(SEASONS);
  var WEATHER_IDS = Object.keys(WEATHERS);
  function rollWeather(seasonId) {
    const w = { clear: 5, cloudy: 3, overcast: 2, drizzle: 2, mist: 1.5, snow: 1 };
    if (seasonId === "winter") {
      w.snow = 5;
      w.drizzle = 0.6;
      w.clear = 3;
    }
    if (seasonId === "summer") {
      w.snow = 0;
      w.clear = 6;
    }
    if (seasonId === "spring") {
      w.drizzle = 3;
      w.mist = 2;
    }
    if (seasonId === "autumn") {
      w.mist = 2.4;
      w.overcast = 2.6;
    }
    let total = 0;
    for (const k in w) total += w[k];
    let r = Math.random() * total;
    for (const k in w) {
      r -= w[k];
      if (r <= 0) return k;
    }
    return "clear";
  }
  function dotTex(draw) {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    const g = c.getContext("2d");
    g.fillStyle = "#fff";
    g.beginPath();
    draw(g);
    const t = new THREE9.CanvasTexture(c);
    t.colorSpace = THREE9.SRGBColorSpace;
    return t;
  }
  function makeFall(scene2, o) {
    const pos = new Float32Array(o.n * 3), seed = new Float32Array(o.n);
    for (let i = 0; i < o.n; i++) {
      pos[i * 3] = rand(-o.spread, o.spread);
      pos[i * 3 + 1] = rand(o.yMin, o.yMax);
      pos[i * 3 + 2] = rand(-o.spread, o.spread);
      seed[i] = rand(0, 20);
    }
    const geo = new THREE9.BufferGeometry();
    geo.setAttribute("position", new THREE9.BufferAttribute(pos, 3));
    const mat2 = new THREE9.PointsMaterial({
      size: o.size,
      map: o.tex,
      color: o.color,
      transparent: true,
      opacity: o.opacity === void 0 ? 0.9 : o.opacity,
      depthWrite: false,
      fog: false,
      sizeAttenuation: true
    });
    const pts = new THREE9.Points(geo, mat2);
    pts.frustumCulled = false;
    pts.visible = false;
    pts.renderOrder = 6;
    scene2.add(pts);
    return { pts, pos, seed, geo, mat: mat2, o, k: 1 };
  }
  function stepFall(f, dt, t, cx, cz) {
    const { pos, seed, o } = f;
    const sp = o.spread, sp2 = sp * 2;
    for (let i = 0; i < o.n; i++) {
      const k = i * 3;
      pos[k + 1] -= o.vy * dt * (0.7 + 0.6 * (seed[i] * 7.13 % 1)) * f.k;
      pos[k] += Math.sin(t * o.swayF + seed[i]) * o.sway * dt;
      pos[k + 2] += Math.cos(t * o.swayF * 0.8 + seed[i] * 1.7) * o.sway * dt;
      if (pos[k + 1] < o.yMin) {
        pos[k + 1] = o.yMax;
        pos[k] = cx + rand(-sp, sp);
        pos[k + 2] = cz + rand(-sp, sp);
      }
      const dx = pos[k] - cx, dz = pos[k + 2] - cz;
      if (dx > sp) pos[k] -= sp2;
      else if (dx < -sp) pos[k] += sp2;
      if (dz > sp) pos[k + 2] -= sp2;
      else if (dz < -sp) pos[k + 2] += sp2;
    }
    f.geo.attributes.position.needsUpdate = true;
  }
  var Env = class {
    constructor(W2, scene2) {
      this.W = W2;
      this.scene = scene2;
      this.seasonId = "summer";
      this.weatherId = "clear";
      this.season = SEASONS.summer;
      this.weather = WEATHERS.clear;
      this.indoor = false;
      this.targets = [];
      this._build();
      this.apply(true);
    }
    _build() {
      const scene2 = this.scene;
      const round = dotTex((g) => {
        g.arc(32, 32, 26, 0, TAU);
        g.fill();
      });
      const petal = dotTex((g) => {
        g.ellipse(32, 32, 24, 13, 0.6, 0, TAU);
        g.fill();
      });
      const leaf = dotTex((g) => {
        g.moveTo(32, 5);
        g.quadraticCurveTo(60, 32, 32, 59);
        g.quadraticCurveTo(4, 32, 32, 5);
        g.fill();
      });
      const soft = dotTex((g) => {
        const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
        gr.addColorStop(0, "rgba(255,255,255,1)");
        gr.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = gr;
        g.arc(32, 32, 30, 0, TAU);
        g.fill();
      });
      this.tex = { round, petal, leaf, soft };
      const rn = 1300, rpos = new Float32Array(rn * 6), rseed = new Float32Array(rn);
      for (let i = 0; i < rn; i++) {
        const x = rand(-22, 22), y = rand(-1, 26), z = rand(-22, 22);
        rpos.set([x, y, z, x, y - 0.5, z], i * 6);
        rseed[i] = rand(0.8, 1.3);
      }
      const rgeo = new THREE9.BufferGeometry();
      rgeo.setAttribute("position", new THREE9.BufferAttribute(rpos, 3));
      const rmat = new THREE9.LineBasicMaterial({ color: "#d6e6f2", transparent: true, opacity: 0.5, fog: false, depthWrite: false });
      const rain = new THREE9.LineSegments(rgeo, rmat);
      rain.frustumCulled = false;
      rain.visible = false;
      rain.renderOrder = 6;
      scene2.add(rain);
      this.rain = { pts: rain, pos: rpos, seed: rseed, geo: rgeo, n: rn };
      this.snow = makeFall(scene2, { n: 1100, size: 0.09, tex: soft, color: "#ffffff", vy: 1.5, sway: 0.5, swayF: 0.9, spread: 22, yMin: -0.5, yMax: 24, opacity: 0.95 });
      this.petal = makeFall(scene2, { n: 380, size: 0.11, tex: petal, color: "#f9c6d6", vy: 0.75, sway: 0.9, swayF: 1.1, spread: 22, yMin: -0.2, yMax: 20, opacity: 0.92 });
      this.leaf = makeFall(scene2, { n: 300, size: 0.14, tex: leaf, color: "#e2913f", vy: 0.95, sway: 1.1, swayF: 1.3, spread: 22, yMin: -0.2, yMax: 18, opacity: 0.95 });
      const fn = 70, fpos = new Float32Array(fn * 3), fcol = new Float32Array(fn * 3), fseed = [];
      for (let i = 0; i < fn; i++) {
        const a = rand(0, TAU), r = rand(3, 13);
        fpos[i * 3] = Math.cos(a) * r;
        fpos[i * 3 + 1] = rand(0.35, 2.4);
        fpos[i * 3 + 2] = Math.sin(a) * r * 0.8;
        fseed.push({ x: fpos[i * 3], y: fpos[i * 3 + 1], z: fpos[i * 3 + 2], p: rand(0, 20), s: rand(0.4, 1.1) });
      }
      const fgeo = new THREE9.BufferGeometry();
      fgeo.setAttribute("position", new THREE9.BufferAttribute(fpos, 3));
      fgeo.setAttribute("color", new THREE9.BufferAttribute(fcol, 3));
      const fmat = new THREE9.PointsMaterial({ size: 0.2, map: soft, vertexColors: true, transparent: true, opacity: 1, depthWrite: false, fog: false, blending: THREE9.AdditiveBlending });
      const flies = new THREE9.Points(fgeo, fmat);
      flies.frustumCulled = false;
      flies.visible = false;
      flies.renderOrder = 7;
      scene2.add(flies);
      this.flies = { pts: flies, pos: fpos, col: fcol, seed: fseed, geo: fgeo, n: fn };
    }
    /* 换季节 / 换天气。snap 为 true 时颜色立刻到位，否则慢慢过渡 */
    set(seasonId, weatherId, snap) {
      if (seasonId && SEASONS[seasonId]) {
        this.seasonId = seasonId;
        this.season = SEASONS[seasonId];
      }
      if (weatherId && WEATHERS[weatherId]) {
        this.weatherId = weatherId;
        this.weather = WEATHERS[weatherId];
      }
      this.apply(snap);
    }
    setSeason(id, snap) {
      this.set(id, null, snap);
    }
    setWeather(id, snap) {
      this.set(null, id, snap);
    }
    /* 随机抽一天：季节 + 天气 */
    randomize() {
      const sid = SEASON_IDS[Math.floor(Math.random() * SEASON_IDS.length)];
      const wid = rollWeather(sid);
      this.set(sid, wid, true);
      return { season: sid, weather: wid };
    }
    get label() {
      return this.season.name + " \xB7 " + this.weather.name;
    }
    apply(snap) {
      const W2 = this.W, s = this.season, w = this.weather;
      const snowK = w.snow ? 0.72 : s.id === "winter" ? 0.92 : 0;
      const mixWhite = (hex, k) => "#" + new THREE9.Color(hex).lerp(new THREE9.Color("#f4f7f8"), k).getHexString();
      const g = s.ground;
      this.targets = [
        [W2.ground.isle, mixWhite(g.isle, snowK)],
        [W2.ground.bank, mixWhite(g.bank, snowK)],
        [W2.ground.ring, mixWhite(g.ring, snowK)],
        [W2.ground.hills[0], mixWhite(g.hills[0], snowK * 0.8)],
        [W2.ground.hills[1], mixWhite(g.hills[1], snowK * 0.8)],
        [W2.ground.reeds, g.reeds]
      ];
      for (const k in W2.foliage) this.targets.push([W2.foliage[k], mixWhite(s.leaf[k] || "#a5cc97", snowK * 0.88)]);
      this.tcolors = this.targets.map(([, hex]) => new THREE9.Color(hex));
      if (snap) this.targets.forEach(([m], i) => m.color.copy(this.tcolors[i]));
      const wet2 = w.rain > 0 || w.snow > 0;
      this.rain.pts.visible = !this.indoor && w.rain > 0;
      this.snow.pts.visible = !this.indoor && (w.snow > 0 || s.id === "winter" && !wet2);
      this.petal.pts.visible = !this.indoor && s.fall === "petal" && !wet2;
      /* 阴天（云量高）也飘落叶，室外显得萧瑟 */
      this.leaf.pts.visible = !this.indoor && (s.fall === "leaf" || w.cloud > 0.8) && !wet2;
      const light = w.cloud > 0.8 ? 0.55 : 1;
      this.petal.mat.opacity = 0.92 * light;
      this.leaf.mat.opacity = 0.95 * light;
      this.snow.k = w.snow > 0 ? 1.5 : 0.7;
    }
    setIndoor(v) {
      if (this.indoor !== !!v) {
        this.indoor = !!v;
        this.apply(false);
      }
    }
    update(dt, t, camera2) {
      const W2 = this.W;
      if (W2.skyU) W2.skyU.uTime.value = t;
      const k = 1 - Math.exp(-2.6 * dt);
      for (let i = 0; i < this.targets.length; i++) this.targets[i][0].color.lerp(this.tcolors[i], k);
      const cx = camera2.position.x, cz = camera2.position.z;
      if (this.rain.pts.visible) {
        const { pos, seed, n } = this.rain;
        for (let i = 0; i < n; i++) {
          const a = i * 6;
          pos[a + 1] -= 17 * seed[i] * dt;
          pos[a] += 1.6 * dt;
          if (pos[a + 1] < -1) {
            pos[a + 1] = 26;
            pos[a] = cx + rand(-22, 22);
            pos[a + 2] = cz + rand(-22, 22);
          }
          const dx = pos[a] - cx, dz = pos[a + 2] - cz;
          if (dx > 22) pos[a] -= 44;
          else if (dx < -22) pos[a] += 44;
          if (dz > 22) pos[a + 2] -= 44;
          else if (dz < -22) pos[a + 2] += 44;
          pos[a + 3] = pos[a] - 0.05;
          pos[a + 4] = pos[a + 1] - 0.55;
          pos[a + 5] = pos[a + 2];
        }
        this.rain.geo.attributes.position.needsUpdate = true;
      }
      if (this.snow.pts.visible) stepFall(this.snow, dt, t, cx, cz);
      if (this.petal.pts.visible) stepFall(this.petal, dt, t, cx, cz);
      if (this.leaf.pts.visible) stepFall(this.leaf, dt, t, cx, cz);
      const night = W2.nightK || 0;
      const showFlies = this.season.fall === "firefly" && night > 0.35 && this.weather.rain === 0 && this.weather.snow === 0;
      this.flies.pts.visible = showFlies;
      if (showFlies) {
        const { pos, col, seed, n } = this.flies;
        for (let i = 0; i < n; i++) {
          const s = seed[i];
          pos[i * 3] = s.x + Math.sin(t * 0.35 * s.s + s.p) * 0.9;
          pos[i * 3 + 1] = s.y + Math.sin(t * 0.6 * s.s + s.p * 2) * 0.35;
          pos[i * 3 + 2] = s.z + Math.cos(t * 0.3 * s.s + s.p * 1.3) * 0.9;
          const b = Math.max(0, Math.sin(t * 1.6 * s.s + s.p)) * clamp((night - 0.35) / 0.3, 0, 1);
          col[i * 3] = 0.85 * b;
          col[i * 3 + 1] = 1 * b;
          col[i * 3 + 2] = 0.45 * b;
        }
        this.flies.geo.attributes.position.needsUpdate = true;
        this.flies.geo.attributes.color.needsUpdate = true;
      }
    }
  };

  // ../栖页_湖心岛的一天/src/gomoku.js
  var N = 15;
  var Gomoku = class {
    constructor() {
      this.reset();
    }
    reset() {
      this.b = [];
      for (let i = 0; i < N; i++) this.b.push(new Array(N).fill(0));
      this.turn = 1;
      this.over = false;
      this.winner = 0;
      this.moves = [];
    }
    get(i, j) {
      return i >= 0 && i < N && j >= 0 && j < N ? this.b[i][j] : -1;
    }
    can(i, j) {
      return this.get(i, j) === 0;
    }
    place(i, j) {
      const c = this.turn;
      this.b[i][j] = c;
      this.moves.push([i, j, c]);
      if (this.check(i, j, c)) {
        this.over = true;
        this.winner = c;
      } else if (this.moves.length >= N * N) {
        this.over = true;
        this.winner = 0;
      } else this.turn = 3 - c;
      return this.over;
    }
    check(i, j, c) {
      const dirs = [[1, 0], [0, 1], [1, 1], [1, -1]];
      for (const [dx, dy] of dirs) {
        let n = 1;
        for (let s = 1; s < 5; s++) {
          if (this.get(i + dx * s, j + dy * s) === c) n++;
          else break;
        }
        for (let s = 1; s < 5; s++) {
          if (this.get(i - dx * s, j - dy * s) === c) n++;
          else break;
        }
        if (n >= 5) return true;
      }
      return false;
    }
    score(i, j, c) {
      let total = 0;
      const dirs = [[1, 0], [0, 1], [1, 1], [1, -1]];
      for (const [dx, dy] of dirs) {
        let n = 1, open = 0;
        for (let s = 1; s < 5; s++) {
          const v = this.get(i + dx * s, j + dy * s);
          if (v === c) n++;
          else {
            if (v === 0) open++;
            break;
          }
        }
        for (let s = 1; s < 5; s++) {
          const v = this.get(i - dx * s, j - dy * s);
          if (v === c) n++;
          else {
            if (v === 0) open++;
            break;
          }
        }
        if (n >= 5) total += 1e5;
        else if (n === 4) total += open === 2 ? 12e3 : open === 1 ? 2600 : 0;
        else if (n === 3) total += open === 2 ? 1500 : open === 1 ? 160 : 0;
        else if (n === 2) total += open === 2 ? 130 : open === 1 ? 22 : 0;
        else if (n === 1) total += open === 2 ? 9 : 2;
      }
      return total;
    }
    /* 电脑落子：先看自己能不能连五，再看玩家有没有四，再综合打分 */
    ai() {
      let best = null, bestS = -1;
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        if (this.b[i][j] !== 0) continue;
        const a = this.score(i, j, 2), d = this.score(i, j, 1);
        const center = 14 - (Math.abs(i - 7) + Math.abs(j - 7));
        const s = Math.max(a, d * 1.08) + center * 0.6 + Math.random() * 2;
        if (s > bestS) {
          bestS = s;
          best = [i, j];
        }
      }
      return best;
    }
  };

  // ../栖页_湖心岛的一天/src/music.js
  var N2 = {
    C3: 130.81,
    D3: 146.83,
    E3: 164.81,
    F3: 174.61,
    G3: 196,
    A3: 220,
    B3: 246.94,
    C4: 261.63,
    D4: 293.66,
    E4: 329.63,
    F4: 349.23,
    G4: 392,
    A4: 440,
    B4: 493.88,
    C5: 523.25,
    D5: 587.33,
    E5: 659.25,
    G5: 783.99,
    A5: 880
  };
  function makeTracks() {
    const ev = (list) => list;
    return [
      {
        id: "lake",
        name: "\u6E56\u7554 \xB7 \u6162\u677F",
        bpm: 62,
        loop: 16,
        ev: ev([
          [0, "C4", 2, 0.5],
          [1, "G4", 1, 0.35],
          [2, "E5", 2, 0.4],
          [4, "D5", 1.5, 0.4],
          [5.5, "G4", 1.5, 0.3],
          [7, "C4", 1, 0.4],
          [8, "A4", 2, 0.45],
          [9, "E4", 1, 0.3],
          [10, "C5", 2, 0.4],
          [12, "G4", 1.5, 0.35],
          [13.5, "E4", 1.5, 0.3],
          [15, "D4", 1, 0.3],
          [0, "C3", 4, 0.32],
          [4, "G3", 4, 0.28],
          [8, "A3", 4, 0.3],
          [12, "F3", 4, 0.28]
        ])
      },
      {
        id: "noon",
        name: "\u5348\u540E \xB7 \u6696",
        bpm: 74,
        loop: 16,
        ev: ev([
          [0, "E4", 1, 0.4],
          [1, "G4", 1, 0.35],
          [2, "C5", 2, 0.42],
          [4, "B4", 1, 0.35],
          [5, "G4", 1, 0.3],
          [6, "E5", 2, 0.4],
          [8, "D5", 1, 0.4],
          [9, "A4", 1, 0.33],
          [10, "F4", 2, 0.38],
          [12, "G4", 1, 0.35],
          [13, "B4", 1, 0.33],
          [14, "D5", 2, 0.4],
          [0, "C3", 4, 0.3],
          [4, "E3", 4, 0.26],
          [8, "F3", 4, 0.3],
          [12, "G3", 4, 0.28]
        ])
      },
      {
        id: "rain",
        name: "\u591C\u96E8 \xB7 \u758F",
        bpm: 54,
        loop: 16,
        ev: ev([
          [0, "A4", 3, 0.42],
          [3, "E4", 2, 0.32],
          [6, "C5", 3, 0.38],
          [9, "A4", 2, 0.3],
          [11, "G4", 2, 0.32],
          [13, "E4", 3, 0.34],
          [0, "A3", 6, 0.3],
          [8, "F3", 4, 0.26],
          [12, "E3", 4, 0.26]
        ])
      },
      {
        id: "paper",
        name: "\u6298\u7EB8 \xB7 \u8F7B\u5FEB",
        bpm: 92,
        loop: 16,
        ev: ev([
          [0, "C5", 0.5, 0.36],
          [0.5, "E5", 0.5, 0.32],
          [1, "G5", 1, 0.38],
          [2, "E5", 0.5, 0.3],
          [2.5, "C5", 0.5, 0.3],
          [3, "D5", 1, 0.34],
          [4, "E5", 0.5, 0.34],
          [4.5, "G5", 0.5, 0.32],
          [5, "A5", 1.5, 0.38],
          [7, "G5", 1, 0.32],
          [8, "C5", 0.5, 0.34],
          [8.5, "E5", 0.5, 0.3],
          [9, "G5", 1, 0.36],
          [10, "A5", 0.5, 0.32],
          [10.5, "G5", 0.5, 0.3],
          [11, "E5", 1, 0.32],
          [12, "D5", 1, 0.34],
          [13, "E5", 1, 0.32],
          [14, "C5", 2, 0.36],
          [0, "C3", 4, 0.26],
          [4, "A3", 4, 0.24],
          [8, "F3", 4, 0.26],
          [12, "G3", 4, 0.24]
        ])
      }
    ];
  }
  var ctx2 = null;
  var master2 = null;
  var wet = null;
  var timer = null;
  var playing = false;
  var volume = 0.5;
  var trackIdx = 0;
  var cursor = 0;
  var nextTime = 0;
  var uiReady = false;
  var TRACKS = makeTracks();
  var $2 = (s) => document.querySelector(s);
  function ensure2() {
    if (ctx2) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx2 = new AC();
      master2 = ctx2.createGain();
      master2.gain.value = volume * 0.6;
      const delay = ctx2.createDelay(1);
      delay.delayTime.value = 0.33;
      const fb = ctx2.createGain();
      fb.gain.value = 0.28;
      const lp = ctx2.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 1800;
      wet = ctx2.createGain();
      wet.gain.value = 0.32;
      master2.connect(ctx2.destination);
      master2.connect(delay);
      delay.connect(lp);
      lp.connect(fb);
      fb.connect(delay);
      lp.connect(wet);
      wet.connect(ctx2.destination);
      return true;
    } catch (e) {
      ctx2 = null;
      return false;
    }
  }
  function note(freq, t0, dur, v) {
    const g = ctx2.createGain();
    const len = Math.max(0.25, dur);
    g.gain.setValueAtTime(1e-4, t0);
    g.gain.exponentialRampToValueAtTime(v * 0.22, t0 + Math.min(0.12, len * 0.3));
    g.gain.exponentialRampToValueAtTime(1e-4, t0 + len + 0.5);
    const o1 = ctx2.createOscillator();
    o1.type = "sine";
    o1.frequency.value = freq;
    const o2 = ctx2.createOscillator();
    o2.type = "triangle";
    o2.frequency.value = freq * 2;
    const g2 = ctx2.createGain();
    g2.gain.value = 0.18;
    o1.connect(g);
    o2.connect(g2);
    g2.connect(g);
    g.connect(master2);
    o1.start(t0);
    o2.start(t0);
    o1.stop(t0 + len + 0.6);
    o2.stop(t0 + len + 0.6);
  }
  function schedule() {
    if (!playing || !ctx2) return;
    const tr = TRACKS[trackIdx];
    const beat = 60 / tr.bpm;
    while (nextTime < ctx2.currentTime + 0.35) {
      const ev = tr.ev[cursor % tr.ev.length];
      const loopNo = Math.floor(cursor / tr.ev.length);
      const t = nextTime + ev[0] * beat;
      if (N2[ev[1]]) note(N2[ev[1]], t, ev[2] * beat, ev[3]);
      cursor++;
      if (cursor % tr.ev.length === 0) {
        nextTime += tr.loop * beat;
        if (loopNo > 9999) cursor = 0;
      }
    }
  }
  function status(text) {
    const el = $2("#musicStatus");
    if (el) el.textContent = text;
  }
  function play() {
    if (!ensure2()) {
      status("\u8FD9\u4E2A\u6D4F\u89C8\u5668\u4E0D\u652F\u6301\u58F0\u97F3");
      return;
    }
    if (ctx2.state === "suspended") ctx2.resume();
    if (playing) return;
    playing = true;
    cursor = 0;
    nextTime = ctx2.currentTime + 0.08;
    timer = setInterval(schedule, 90);
    schedule();
    const b = $2("#musicPlay");
    if (b) b.textContent = "\u6682\u505C";
    status("\u6B63\u5728\u653E\uFF1A" + TRACKS[trackIdx].name);
  }
  function pause() {
    playing = false;
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
    const b = $2("#musicPlay");
    if (b) b.textContent = "\u64AD\u653E";
    status("\u5DF2\u6682\u505C");
  }
  function initUI() {
    if (uiReady) return;
    const sel = $2("#musicTrack");
    if (!sel) return;
    uiReady = true;
    sel.innerHTML = "";
    TRACKS.forEach((t, i) => {
      const o = document.createElement("option");
      o.value = String(i);
      o.textContent = t.name;
      sel.appendChild(o);
    });
    sel.value = String(trackIdx);
    sel.onchange = () => {
      trackIdx = +sel.value || 0;
      const was = playing;
      pause();
      if (was) play();
      else status("\u5DF2\u9009\uFF1A" + TRACKS[trackIdx].name);
    };
    $2("#musicPlay").onclick = () => {
      if (playing) pause();
      else play();
    };
    const vol = $2("#musicVolume");
    vol.value = String(volume);
    vol.oninput = () => {
      volume = +vol.value;
      if (master2) master2.gain.value = volume * 0.6;
    };
  }
  window.QiyeMusic = {
    tracks: TRACKS.map((t) => t.name),
    show(autoPlay) {
      initUI();
      const bar = $2("#musicBar");
      if (bar) bar.classList.remove("hide");
      if (autoPlay !== false && !playing) play();
    },
    hide(force) {
      const bar = $2("#musicBar");
      if (bar) bar.classList.add("hide");
      if (force || playing) pause();
    },
    play,
    pause,
    isPlaying() {
      return playing;
    }
  };
  var Music = window.QiyeMusic;

  // ../栖页_湖心岛的一天/src/main.js
  var $3 = (s) => document.querySelector(s);
  var sleep = (ms) => new Promise((r) => setTimeout(r, FAST ? 0 : ms));
  var nextFrame = () => new Promise((r) => FAST ? r() : requestAnimationFrame(() => r()));
  async function tween(dur, fn) {
    if (FAST) {
      fn(1);
      return;
    }
    const t0 = performance.now();
    for (; ; ) {
      const k = Math.min(1, (performance.now() - t0) / dur);
      fn(k);
      if (k >= 1) break;
      await nextFrame();
    }
  }
  function angLerp2(a, b, t) {
    const d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    return a + d * t;
  }
  var canvas = $3("#gl");
  var renderer;
  try {
    renderer = new THREE10.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  } catch (e) {
    $3("#err").textContent = "\u8FD9\u4E2A\u6D4F\u89C8\u5668\u6CA1\u80FD\u542F\u52A8 3D \u753B\u9762\uFF08WebGL \u4E0D\u53EF\u7528\uFF09\u3002\u8BF7\u6362\u7528\u65B0\u7248 Edge \u6216 Chrome \u6253\u5F00\u3002";
    throw e;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type=THREE10.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  let lastShadow=-1;
  var scene = new THREE10.Scene();
  var camera = new THREE10.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.15, 900);
  // 镜像相机在水面以下，近裁剪面与湖面重合，倒影跟随主相机移动。
  function makeReflection(renderer,world,scene){
    const mirror=new THREE.PerspectiveCamera();
    const target=new THREE.WebGLRenderTarget(640,360,{depthBuffer:true,generateMipmaps:false});
    // 世界搭好之后、室内陈设加入之前，只为能在水上看清的物体打开倒影层。
    mirror.layers.set(1);
    scene.traverse(object=>{
      if(object.isLight){object.layers.enable(1);return;}
      if(!object.isMesh||object===world.water||object.userData.skipMirror)return;
      if(!object.isInstancedMesh){
        const geo=object.geometry;
        if(!geo.boundingSphere)geo.computeBoundingSphere();
        if(geo.boundingSphere.radius*Math.max(object.scale.x,object.scale.y,object.scale.z)<.24)return;
      }
      object.layers.enable(1);
    });
    const matrix=new THREE.Matrix4(),clip=new THREE.Vector4(),q=new THREE.Vector4();
    const normal=new THREE.Vector3(0,1,0),look=new THREE.Vector3();
    const waterPlane=new THREE.Plane(normal,-world.water.position.y),plane=new THREE.Plane();
    const uniforms=world.waterU;
    uniforms.uMirror.value=target.texture;
    uniforms.uProjection.value=matrix;
    function reflect(camera){
      const halfHeight=world.water.position.y;
      camera.getWorldDirection(look);
      if(look.y>Math.sin(camera.fov*Math.PI/360)+.015)return;
      mirror.position.copy(camera.position);
      mirror.position.y=2*halfHeight-camera.position.y;
      look.y*=-1;
      mirror.up.set(0,1,0).applyQuaternion(camera.quaternion);
      mirror.up.y*=-1;
      mirror.lookAt(look.add(mirror.position));
      mirror.updateMatrixWorld();
      mirror.projectionMatrix.copy(camera.projectionMatrix);
      plane.copy(waterPlane).applyMatrix4(mirror.matrixWorldInverse);
      clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
      const a=mirror.projectionMatrix.elements;
      // 多画一圈视野，波纹折射到屏幕边缘时仍能采到真实的湖岸倒影。
      a[0]*=.88;a[5]*=.88;
      q.set((Math.sign(clip.x)+a[8])/a[0],(Math.sign(clip.y)+a[9])/a[5],-1,(1+a[10])/a[14]);
      clip.multiplyScalar(2/clip.dot(q));
      a[2]=clip.x;a[6]=clip.y;a[10]=clip.z+1-.0003;a[14]=clip.w;
      matrix.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
      const previousTarget=renderer.getRenderTarget();
      renderer.setRenderTarget(target);
      renderer.render(scene,mirror);
      renderer.setRenderTarget(previousTarget);
    }
    return reflect;
  }

  // 共享几何与材质，减少檐口、扶手、书架零件的绘制次数。
  function batchStation(group,exceptions=[]){
    const bins=new Map();
    for(const child of [...group.children]){
      if(!child.isMesh||child.isInstancedMesh||exceptions.includes(child)||child.children.length)continue;
      const geo=child.geometry;
      if(!geo?.attributes?.normal||!geo.attributes.uv||Array.isArray(child.material)||child.material.transparent)continue;
      const list=bins.get(child.material)||[];
      bins.set(child.material,list);list.push(child);
    }
    for(const [material,list] of bins){
      if(list.length<3)continue;
      const points=[],normals=[],coords=[],indices=[];
      for(const piece of list){
        const g=piece.geometry;
        piece.updateMatrix();
        const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
        const base=points.length/3;
        const normalMatrix=new THREE.Matrix3().getNormalMatrix(piece.matrix);
        const vertex=new THREE.Vector3();
        for(let i=0;i<p.count;i++){
          vertex.fromBufferAttribute(p,i).applyMatrix4(piece.matrix);
          points.push(vertex.x,vertex.y,vertex.z);
          vertex.fromBufferAttribute(n,i).applyNormalMatrix(normalMatrix);
          normals.push(vertex.x,vertex.y,vertex.z);
          coords.push(uv.getX(i),uv.getY(i));
        }
        if(g.index)for(const index of g.index.array)indices.push(base+index);
        else for(let i=0;i<p.count;i++)indices.push(base+i);
        group.remove(piece);
      }
      const result=new THREE.BufferGeometry();
      result.setAttribute("position",new THREE.Float32BufferAttribute(points,3));
      result.setAttribute("normal",new THREE.Float32BufferAttribute(normals,3));
      result.setAttribute("uv",new THREE.Float32BufferAttribute(coords,2));
      result.setIndex(indices);
      group.add(mesh(result,material));
    }
  }
  function makeStationInterior(I,W){
    const planks=canvasTex(768,384,(c,w,h)=>{
      c.fillStyle="#af8b68";c.fillRect(0,0,w,h);
      for(let j=0;j<12;j++){
        const offset=j%3*81;
        for(let i=-1;i<=3;i++){
          const x=i*252+offset;
          c.fillStyle=["#ddbf9b","#d6b089","#e2bf90","#d6b796"][(j+i+5)%4];
          c.fillRect(x,j*32,251,31);
          for(let n=0;n<14;n++){
            c.strokeStyle="rgba(140,81,47,.105)";
            const sy=j*32+(n*7.26)%30;
            c.beginPath();c.moveTo(x,sy);c.bezierCurveTo(x+98,sy+3,x+103,sy-3,x+231,sy);c.stroke();
          }
        }
      }
    });
    planks.wrapS=planks.wrapT=THREE.RepeatWrapping;planks.repeat.set(2,3);
    const material=new THREE.MeshStandardMaterial({map:planks,roughness:.70,color:"#f6e9d3"});
    const carpet=canvasTex(512,256,(c,w,h)=>{
      c.fillStyle="#fff4dd";c.fillRect(0,0,w,h);
      c.strokeStyle="#b59568";c.lineWidth=3;c.strokeRect(9,9,w-18,h-18);
      c.lineWidth=1;c.strokeRect(15,15,w-30,h-30);
      for(let i=0;i<w;i+=4){c.fillStyle="rgba(50,54,37,.095)";c.fillRect(i,0,1,256);}
      for(let j=22;j<h-19;j+=12)for(let x=16;x<w-19;x+=14){
        c.beginPath();c.moveTo(x,j);c.lineTo(x+6,j+4);c.lineTo(x+13,j);c.strokeStyle="#7f786109";c.stroke();
      }
    });
    for(const level of [1,2,3]){
      const group=I.groups[level],y=Y["f"+level];
      const floor=group.children[0],rug=group.children[1];
      floor.material=material;
      rug.material=new THREE.MeshStandardMaterial({map:carpet,color:["#eee5d1","#cc9976","#879d7e","#c6a789"][level],roughness:.95});
      for(const x of [-6.3,-2.65,2.65,6.30]){
        const spot=box(1.10,.026,.09,"#724f35",x,y+2.478,-.6);
        group.add(spot);
      }
      for(const z of [-3.67,3.68]){
        if(z>0)group.add(box(15.52,.105,.055,"#927c5f",0,y+.074,z+.06));
      }
      const panelX=level===2?6.08:level===1?-5.55:3.0;
      if(level!==3){
        const ink=level===2?"#a66c41":"#466556";
        const art=canvasTex(320,288,(ctx,w,h)=>{
          ctx.fillStyle="#fcf3de";ctx.fillRect(0,0,w,h);
          ctx.fillStyle=ink;ctx.font='600 34px "Microsoft YaHei"';ctx.fillText(level===2?"桌游与手工":"共读书角",24,57);
          ctx.fillStyle="#cdb38b";ctx.fillRect(24,79,270,3);
          for(let i=0;i<5;i++){
            ctx.strokeStyle=["#c69466","#6c9380","#c29d77","#86ab8e","#596f61"][i];
            ctx.lineWidth=4;ctx.beginPath();
            for(let x=20;x<298;x++){
              const y=136+i*19+19*Math.sin(x/45+i*.4);
              if(x===20)ctx.moveTo(x,y);else ctx.lineTo(x,y);
            }
            ctx.stroke();
          }
        });
        const poster=mesh(new THREE.PlaneGeometry(1.46,1.27),new THREE.MeshStandardMaterial({map:art}),panelX,y+1.48,3.83);
        poster.rotation.y=Math.PI;
        // 画框置于无窗的端墙上，避免遮挡湖景。
        poster.position.set(7.85,y+1.44,level===2?-2.61:2.60);poster.rotation.y=-Math.PI/2;
        group.add(poster);
      }
      if(level===1){
        for(const x of [-6.55,-3.55,-.55,2.45,5.45]){
          const planter=new THREE.Group();group.add(planter);planter.position.set(x,y+.75,3.363);
          planter.add(cyl(.073,.049,.117,"#bd754d",0,.059,0,20));
          planter.add(cyl(.079,.079,.019,"#d98d5e",0,.107,0,20));
          planter.add(cyl(.069,.069,.006,"#5b4532",0,.118,0,20));
          for(let j=0;j<13;j++){
            const a=j*2.399,tilt=.13+j*.088,stem=new THREE.Vector3(Math.sin(a)*Math.sin(tilt),Math.cos(tilt),Math.cos(a)*Math.sin(tilt));
            const leaf=sph(.072,["#527446","#7c9654","#829962"][j%3],stem.x*.067,.119+stem.y*.067,stem.z*.067,9,7);
            leaf.scale.set(.29,1,.15);
            leaf.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),stem);planter.add(leaf);
          }
          combineRigidParts(planter);
        }
      }
      if(level===2){
        for(const side of [-1,1]){
          const bowl=new THREE.Group();group.add(bowl);bowl.position.set(-3.6+side*.56,y+.75,.4+side*.24);
          loft(bowl,[[0,.066,.066],[.016,.094,.094],[.058,.11,.11],[.085,.111,.111],[.087,.101,.101],[.071,.091,.091],[.062,0,0]],"#7f5135",22);
          for(let i=0;i<16;i++){
            const a=i*2.399,r=.019*Math.sqrt(i);
            const piece=sph(.018,side===1?"#fff6e1":"#342f2b",r*Math.cos(a),.088-r*.17,r*Math.sin(a),10,8);
            piece.scale.y=.57;bowl.add(piece);
          }
          combineRigidParts(bowl);
        }
      }
      batchStation(group);
    }
  }

  var W = buildWorld(scene);
  batchStation(W.ext,W.chuteShells);
  const reflectLake=makeReflection(renderer,W,scene);
  var I = buildInteriors(scene);
  makeStationInterior(I,W);
  var player = new Player(scene);
  var cat = new Cat(scene);
  const otherCats=[
    new Cat(scene,{name:"芝麻",base:"#e9ddc9",patch:"#534f55",collar:"#93a0a7",size:1.04,home:["isle",-9.5,5.4],line:"芝麻看了眼草丛，又把耳朵转向你。"}),
    new Cat(scene,{name:"糯米",base:"#eee3d1",patch:"#baa99f",collar:"#748e77",size:1.13,home:["deck2",-3.0,-5.92],line:"糯米在栏边趴着，只伸了伸前爪。"})
  ];
  var dog = new Animal(scene, {
    kind: "dog",
    name: "\u56E2\u5B50",
    region: "isle",
    x: -7.5,
    z: 6,
    yaw: 0.8,
    points: [[-7.5, 6], [-5.2, 7], [-9.6, 3.6], [-3, 6.6], [-10.4, 1.2]]
  });
  var duck = new Animal(scene, {
    kind: "duck",
    name: "\u6241\u6241",
    region: "isle",
    x: 11.2,
    z: 4.9,
    yaw: -1.2,
    points: [[11.2, 4.9], [9.6, 5.8], [10.6, 3.9], [8.2, 6.4]]
  });
  duck.group.traverse(o=>o.layers.enable(1));
  var animals = [dog, duck];
  var npcs = makeNpcs(scene, I);
  var env = new Env(W, scene);
  let arrivalTime=0;
  function rollArrival(){
    arrivalTime=Math.floor(Math.random()*1440);
    S.time=arrivalTime;
    env.randomize();
    $3("#title-arrival").textContent=clockStr(arrivalTime);
  }
  var G = {
    W,
    I,
    player,
    cat,
    scene,
    camera,
    renderer,
    t: 0,
    cam: { mode: "follow", first:false, eyePitch:.085, viewPitch:.085, eyeFov:68, manualUntil:0, cut:false, yaw: Math.PI, pitch: 0.38, dist: 9, target: new THREE10.Vector3(-5, 2.3, -38), look: new THREE10.Vector3(-5, 2.3, -38), cine: null },
    locked: false,
    busy: false,
    auto: false,
    routeId: 0,
    timeRate: 0.18,
    // 每秒走多少游戏分钟
    mode: "play",
    rain: { active: false, step: 0, order: [] },
    marks: loadBookmarks(),
    pending: {},
    hotspots: []
  };
  S.crafts = loadCrafts();
  I.setMarks(G.marks);
  I.setCrafts(S.crafts);
  UI.init();
  var camPos = new THREE10.Vector3();
  var camLook = new THREE10.Vector3();
  const stationBounds=new THREE10.Box3(
    new THREE10.Vector3(-8.31,.05,-4.20),
    new THREE10.Vector3(8.31,9.72,4.20)
  );
  const cameraRay=new THREE10.Ray();
  const cameraHit=new THREE10.Vector3();
  function keepCameraOutside(position,target){
    if(stationBounds.containsPoint(target)) return;
    cameraRay.origin.copy(target);
    const travel=cameraRay.direction.copy(position).sub(target).length();
    cameraRay.direction.normalize();
    const hit=cameraRay.intersectBox(stationBounds,cameraHit);
    if(hit&&target.distanceTo(hit)<travel){
      cameraRay.at(Math.max(.14,target.distanceTo(hit)-.19),position);
    }
  }
  const slideRay=new THREE10.Raycaster();
  function avoidSlide(position,target){
    if(!W.chuteShells || player.ride || target.x<5.5 || target.z>-.5) return;
    const dir=position.clone().sub(target),distance=dir.length();
    if(distance<.2) return;
    slideRay.set(target,dir.normalize());slideRay.near=.16;slideRay.far=distance;
    const hit=slideRay.intersectObjects(W.chuteShells,false)[0];
    if(hit) position.copy(target).addScaledVector(dir,Math.max(.16,hit.distance-.14));
  }
  const viewButton=$3("#viewMode");
  const ordinaryFov=camera.fov;
  function setPointOfView(first){
    const c=G.cam;
    c.first=first;
    c.cut=true;
    c.target.set(player.x,player.y+player.focusY+player.air*.5,player.z);
    viewButton.setAttribute("aria-pressed",String(first));
    viewButton.querySelector("span").textContent=first?"第一人称":"第三人称";
    viewButton.title=first?"切换到第三人称（F5）":"切换到第一人称（F5）";
  }
  function switchView(){
    if(S.mode!=="play"||G.cam.mode!=="follow"||!mapPanel.classList.contains("hide")||!$3("#help").classList.contains("hide"))return;
    setPointOfView(!G.cam.first);
  }
  viewButton.onclick=switchView;
  function zoomBy(k){
    const c=G.cam;
    if(c.mode!=="follow")return;
    if(c.first)c.eyeFov=clamp(c.eyeFov*k,37,84);
    else c.dist=clamp(c.dist*k,2.1,24);
  }
  function updateEyes(c,p,dt){
    const sliding=p.ride?.type==="slide";
    let down=c.eyePitch;
    if(sliding){
      const u=clamp(p.ride.s/SLIDE_LEN,0,1);
      const ahead=slidePoint(p.ride.r.seg,Math.min(1,u+.045));
      c.yaw=angLerp(c.yaw,ahead[3]+Math.PI,1-Math.exp(-10*dt));
      down+=.18+.255*Math.sin(Math.PI*u);
    }else if((p.walk||p.ride||G.auto)&&G.t>c.manualUntil){
      c.yaw=angLerp(c.yaw,p.yawT+Math.PI,1-Math.exp(-6*dt));
    }
    // 脚步只传递少量垂直位移，平移与眼高跟随实际位置，避免走路时左右摇晃。
    const bob=.011*Math.sin(2*p.phase)*p.walkK;
    const rise=p.air*.89+(p.jump?Math.min(0,p.f.hip.position.y)*.32:0);
    const y=p.y+p.eyeY+.095+bob+rise;
    const k=c.cut?1:1-Math.exp(-23*dt);
    camera.position.set(p.x,lerp(camera.position.y,y,k),p.z);
    c.viewPitch=lerp(c.viewPitch,clamp(down,-1.34,1.38),k);
    const cp=Math.cos(c.viewPitch);
    c.look.set(-Math.sin(c.yaw)*cp,-Math.sin(c.viewPitch),-Math.cos(c.yaw)*cp);
    c.look.multiplyScalar(5).add(camera.position);
    camera.lookAt(c.look);
    p.f.group.visible=false;
    c.cut=false;
  }

  function camCine(v) {
    viewButton.disabled=true;
    G.cam.mode = "cine";
    G.cam.cine = {
      pos: new THREE10.Vector3(v.pos[0], v.pos[1], v.pos[2]),
      look: new THREE10.Vector3(v.look[0], v.look[1], v.look[2]),
      firstPerson: !!v.firstPerson,
      rate: v.rate || 4
    };
  }
  function camFollow() {
    viewButton.disabled=false;
    if(G.cam.first)G.cam.cut=true;
    G.cam.mode = "follow";
    G.cam.cine = null;
  }
  function updateCamera(dt) {
    const c = G.cam, p = player;
    const eyesActive=c.first&&c.mode==="follow"&&S.mode==="play";
    const fov=eyesActive?c.eyeFov:ordinaryFov;
    const near=eyesActive?.045:.15;
    if(camera.fov!==fov||camera.near!==near){
      camera.fov=fov;camera.near=near;camera.updateProjectionMatrix();
    }
    if(eyesActive){updateEyes(c,p,dt);return;}
    let rate = 16;
    if (S.mode === "title") {
      const a=.61+Math.sin(G.t*.048)*.13;
      camPos.set(Math.sin(a)*35,9.4,-Math.cos(a)*35);
      camLook.set(7.15,3.65,-2.55);
      rate = 2;
    } else if (c.mode === "cine" && c.cine) {
      camPos.copy(c.cine.pos);
      camLook.copy(c.cine.look);
      rate = c.cine.rate;
    } else {
      const indoor = !!REGIONS[p.region].indoor;
      const ty = p.y + p.focusY + p.air * 0.5 + (p.ride && p.ride.type === "slide" ? -0.2 : 0);
      c.target.lerp(new THREE10.Vector3(p.x, ty, p.z), 1 - Math.exp(-11 * dt));
      let yaw = c.yaw, pitch = c.pitch, dist = c.dist;
      if (p.ride && p.ride.type === "slide") {
        yaw=1.13;pitch=.32;dist=4.95;
      }
      if (indoor) {
        dist = Math.min(dist, 4.75);
        pitch = clamp(pitch, 0.12, 0.95);
      }
      const cp = Math.cos(pitch);
      camPos.set(c.target.x + Math.sin(yaw) * cp * dist, c.target.y + Math.sin(pitch) * dist, c.target.z + Math.cos(yaw) * cp * dist);
      if (indoor) {
        const fy = REGIONS[p.region].y;
        camPos.x = clamp(camPos.x, -7.6, 7.6);
        const wallZ=clamp(camPos.z,-3.60,3.60);
        const shift=Math.min(2.3,Math.abs(camPos.z-wallZ)*.86);
        camPos.x=clamp(camPos.x+shift*(p.x>0 ? -1 : 1),-7.50,7.50);
        camPos.z=wallZ;
        camPos.y=clamp(camPos.y,fy+.75,fy+2.32);
      } else {
        keepCameraOutside(camPos,c.target);avoidSlide(camPos,c.target);
        if (camPos.y < 0.35) camPos.y = 0.35;
      }
      camLook.copy(c.target);
      c.look.copy(camLook);
    }
    const k=c.cut?1:1-Math.exp(-rate*dt);
    c.cut=false;
    camera.position.lerp(camPos,k);
    if(S.mode==="play"&&c.mode==="follow"&&!REGIONS[p.region].indoor) keepCameraOutside(camera.position,c.target);
    const eyes = new THREE10.Vector3(p.x, p.y + p.eyeY, p.z);
    p.f.group.visible=!(c.mode==="cine"&&(c.first||c.cine?.firstPerson)&&camera.position.distanceTo(eyes)<.7);
    c.look.lerp(camLook, k);
    camera.lookAt(c.look);
  }
  let paceRun=false;
  const paceButton=$3("#pace");
  paceButton.onclick=()=>setPace(!paceRun);
  function setPace(running){
    paceRun=running;
    paceButton.setAttribute("aria-pressed",paceRun);
    paceButton.textContent=paceRun?"步速 · 疾跑":"步速 · 步行";
  };
  var keys = {};
  var jumpEdge = false;
  var MOVE = { KeyW: 1, ArrowUp: 1, KeyS: 1, ArrowDown: 1, KeyA: 1, ArrowLeft: 1, KeyD: 1, ArrowRight: 1 };
  function typing(e) {
    const t = e.target && e.target.tagName;
    return t === "TEXTAREA" || t === "INPUT";
  }
  window.addEventListener("keydown", (e) => {
    if(e.code==="F5"&&S.mode!=="title"){
      e.preventDefault();
      if(!e.repeat&&!typing(e))switchView();
      return;
    }
    if(e.code==="Escape" && !mapPanel.classList.contains("hide")) toggleField(false);
    if(typing(e)||!mapPanel.classList.contains("hide")||!$3("#help").classList.contains("hide")) return;
    if(e.code==="ControlLeft"||e.code==="ControlRight"){
      if(!e.repeat&&S.mode==="play"&&!G.locked&&!e.altKey&&!e.shiftKey&&!e.metaKey)setPace(!paceRun);
      return;
    }
    if (MOVE[e.code] || e.code === "Space") e.preventDefault();
    if(e.code==="Space"&&!e.repeat&&!keys.Space)jumpEdge=true;
    keys[e.code] = true;
    if (e.code === "KeyE" && !e.repeat && S.mode === "play" && !G.locked && !G.busy) pressE();
    if (MOVE[e.code] && G.auto) abortRoute();
    if(MOVE[e.code] && slideConfirm) slideConfirm=null;
  });
  window.addEventListener("keyup", (e) => {
    keys[e.code] = false;
  });
  window.addEventListener("blur", () => {
    for (const k in keys) keys[k] = false;
  });
  function readInput() {
    const f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
    const s = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
    const j = jumpEdge;
    jumpEdge = false;
    player.armsTarget = player.ride && player.ride.type === "slide" && keys.Space ? 1 : 0;
    return { active: f !== 0 || s !== 0, f, s, run:paceRun, jump: j };
  }
  const hands=new Map();
  let pinching=false;
  canvas.addEventListener("pointerdown",e=>{
    if(e.button!==0 || hands.size===2 || !mapPanel.classList.contains("hide")) return;
    Snd.resume();
    canvas.setPointerCapture(e.pointerId);
    hands.set(e.pointerId,{x:e.clientX,y:e.clientY,drag:false});
    if(hands.size===2) pinching=true;
  });
  const gap=()=>{
    const [a,b]=hands.values();
    return Math.hypot(a.x-b.x,a.y-b.y);
  };
  canvas.addEventListener("pointermove",e=>{
    const hand=hands.get(e.pointerId);
    if(!hand) return;
    if(hands.size===2){
      const before=gap();
      hand.x=e.clientX;
      hand.y=e.clientY;
      const after=gap();
      if(before>1&&after>1)zoomBy(before/after);
      return;
    }
    const dx=e.clientX-hand.x,dy=e.clientY-hand.y;
    if(!hand.drag&&Math.hypot(dx,dy)>4){
      hand.drag=true;
      canvas.classList.add("drag");
    }
    if(hand.drag&&G.cam.mode==="follow"&&S.mode==="play"){
      G.cam.yaw-=dx*.0055;
      if(G.cam.first){
        G.cam.eyePitch=clamp(G.cam.eyePitch+dy*.0045,-1.34,1.38);
        G.cam.manualUntil=G.t+1.8;
      }else G.cam.pitch=clamp(G.cam.pitch+dy*.0045,.06,1.3);
      hand.x=e.clientX;
      hand.y=e.clientY;
    }
  });
  function releasePointer(e){
    const hand=hands.get(e.pointerId);
    if(!hand) return;
    hands.delete(e.pointerId);
    if(!hands.size) canvas.classList.remove("drag");
    if(e.type==="pointerup"&&!pinching&&!hand.drag) onClick(e.clientX,e.clientY);
    if(!hands.size) pinching=false;
  }
  ["pointerup","pointercancel","lostpointercapture"].forEach(event=>canvas.addEventListener(event,releasePointer));
  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    zoomBy(e.deltaY>0?1.1:.9);
  }, { passive: false });
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());
  window.addEventListener("resize", () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  });
  var v3 = new THREE10.Vector3();
  function project(x, y, z) {
    v3.set(x, y, z).project(camera);
    return { x: (v3.x * 0.5 + 0.5) * window.innerWidth, y: (-v3.y * 0.5 + 0.5) * window.innerHeight, z: v3.z };
  }
  var ray = new THREE10.Raycaster();
  function pickGround(cx, cy) {
    const ndc = new THREE10.Vector2(cx / window.innerWidth * 2 - 1, -(cy / window.innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const o = ray.ray.origin, d = ray.ray.direction;
    const cur = player.region;
    const cands = REGIONS[cur].indoor ? [[REGIONS[cur].y, cur]] : [[Y.f3, "deck3"], [Y.f2, "deck2"], [Y.f1, "deck1"], [Y.f1, "bridge"], [Y.f1, "bank"], [0, "isle"]];
    let best = null;
    for (const [y, r] of cands) {
      if (Math.abs(d.y) < 1e-5) continue;
      const t = (y - o.y) / d.y;
      if (t <= 0) continue;
      const x = o.x + d.x * t, z = o.z + d.z * t;
      if (!REGIONS[r].inside(x, z) || blocked(r, x, z)) continue;
      if (!best || t < best.t) best = { t, x, z, r };
    }
    return best;
  }
  function pickBoard(cx, cy) {
    const ndc = new THREE10.Vector2(cx / window.innerWidth * 2 - 1, -(cy / window.innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const o = ray.ray.origin, d = ray.ray.direction;
    const by = I.board.group.position.y + 0.02;
    if (Math.abs(d.y) < 1e-5) return null;
    const t = (by - o.y) / d.y;
    if (t <= 0) return null;
    const lx = o.x + d.x * t - I.board.group.position.x, lz = o.z + d.z * t - I.board.group.position.z;
    const i = Math.round(lx / I.board.step) + 7, j = Math.round(lz / I.board.step) + 7;
    if (i < 0 || i > 14 || j < 0 || j > 14) return null;
    if (Math.abs(lx - (i - 7) * I.board.step) > I.board.step * 0.55 || Math.abs(lz - (j - 7) * I.board.step) > I.board.step * 0.55) return null;
    return { i, j };
  }
  function onClick(cx, cy) {
    if (S.mode !== "play") return;
    if (G.mode === "gomoku") {
      const mv = pickBoard(cx, cy);
      if (mv && G.pending.board) G.pending.board(mv);
      return;
    }
    if (G.locked || G.busy || player.ride || !mapPanel.classList.contains("hide")) return;
    const g=pickGround(cx,cy);
    if(g) {abortRoute();goTo(g);}
  }

  function abortRoute() {
    G.routeId++;
    G.auto = false;
    player.cancelWalk();
  }
  async function goTo(target) {
    const legs = planRoute(player.region, target.r);
    if (!legs) return false;
    const steps = [];
    for (const { e, fwd } of legs) {
      if (e.type === "walk") {
        steps.push({t:"walk",x:(fwd?e.pa:e.pb)[0],z:(fwd?e.pa:e.pb)[1],region:fwd?e.a:e.b});
        steps.push({t:"cross",x:(fwd?e.pb:e.pa)[0],z:(fwd?e.pb:e.pa)[1]});
      } else if (e.type === "rail") {
        const r = RAILS[e.rail];
        const p = fwd ? r.a.p : r.b.p;
        steps.push({t:"walk",x:p[0],z:p[1],region:fwd?e.a:e.b});
        steps.push({t:"rail",id:e.rail,dir:fwd?1:-1});
      } else if (e.type === "door") {
        const d = DOORS[e.door];
        const p = fwd ? d.out : d.inn;
        steps.push({t:"walk",x:p[0],z:p[1],region:fwd?e.a:e.b});
        steps.push({t:"cross",x:p[0],z:(fwd?d.inn:d.out)[1]});
      }
    }
    steps.push({ t: "walk", x: target.x, z: target.z, region: target.r });
    return runSteps(steps);
  }
  async function runSteps(steps) {
    const id = ++G.routeId;
    G.auto = true;
    let ok = true;
    for (const s of steps) {
      if (id !== G.routeId) {
        ok = false;
        break;
      }
      if (s.t === "walk") {
        const points=localWalk(s.region||player.region,[player.x,player.z],[s.x,s.z]);
        if(!points.length) {ok=false;break;}
        for(const [x,z] of points){
          if(!await player.walkTo(x,z)||id!==G.routeId) {ok=false;break;}
        }
        if(!ok) break;
      } else if(s.t==="rail") {
        if(!await player.rideRail(s.id,s.dir)) {ok=false;break;}
      } else if(!await player.walkTo(s.x,s.z)) {ok=false;break;}
    }
    if (id === G.routeId) G.auto = false;
    return ok;
  }
  async function interact(h) {
    if(G.locked||G.busy||player.ride||player.jump||S.mode!=="play") return;
    G.busy=true;
    abortRoute();
    try {
      if(h.npc) h.npc.hold(6);
      const [x,z]=h.stand();
      const r=h.region();
      const close=player.region===r&&Math.hypot(x-player.x,z-player.z)<.48;
      if(close||await goTo({x,z,r})) await h.act();
    } finally {
      G.busy=false;
    }
  }
  function nearestHotspot(reach=2.25) {
    let best=null,bd=reach;
    G.hotspots.forEach((h) => {
      if (!h.show() || h.region() !== player.region) return;
      const p = h.pos();
      const d = Math.hypot(p[0] - player.x, p[2] - player.z);
      if (d < bd) {
        bd = d;
        best = h;
      }
    });
    return best;
  }
  function pressE() {
    const near=nearestHotspot(3);
    if(near) interact(near);
  }
  const nearbyButton=$3("#near-interact");
  nearbyButton.onclick=pressE;
  function showNearby(){
    const near=S.mode==="play"&&!G.locked&&!G.busy&&!player.ride&&!player.jump&&!G.auto&&mapPanel.classList.contains("hide") ? nearestHotspot() : null;
    nearbyButton.classList.toggle("hide",!near);
    if(near){
      const label=typeof near.label==="function" ? near.label() : near.label;
      if(nearbyButton.lastElementChild.textContent!==label) nearbyButton.lastElementChild.textContent=label;
    }
  }
  function give(id) {
    S.items[id] = true;
    UI.refresh();
    UI.toast("\u83B7\u5F97\uFF1A" + ITEM[id].name);
    Snd.gain();
  }
  player.onRegion=(region)=>{
    const inside=region.startsWith("in") ? Number(region[2]) : 0;
    I.show(inside);
    if(inside && !player.carry) Snd.door();
    W.night.inside=inside;
  };
  async function changeRoom(to) {
    const d=DOORS[to]||DOORS["in"+to.at(-1)];
    const target=to.startsWith("in") ? d.inn : d.out;
    await goTo({r:to,x:target[0],z:target[1]});
  }
  async function catMenu() {
    if (G.rain.active) {
      G.rain.active = false;
      W.rain.forEach((r) => {
        r.g.visible = false;
      });
      UI.toast("\u4E0D\u731C\u4E86\u3002");
      return;
    }
    G.locked = true;
    cat.yaw = Math.atan2(player.x - cat.x, player.z - cat.z);
    player.yawT = Math.atan2(cat.x - player.x, cat.z - player.z);
    Snd.meow();
    await UI.say("\u55B5\u2014\u2014", "\u516B\u6761");
    for (; ; ) {
      const k = await UI.say(
        "\uFF08\u5B83\u62AC\u5934\u770B\u7740\u4F60\uFF0C\u5C3E\u5DF4\u626B\u6765\u626B\u53BB\u3002\uFF09",
        "\u65C1\u767D",
        ["\u6478\u6478\u5B83\u7684\u5934", "\u4F60\u53EB\u4EC0\u4E48\u540D\u5B57\uFF1F", "\u5C4B\u9876\u7684\u96E8\u6C34\u5F80\u54EA\u8FB9\u8D70\uFF1F", cat.follow ? "\u4F60\u5728\u8FD9\u513F\u7B49\u6211" : "\u8DDF\u6211\u4E00\u8D77\u8D70", "\u5582\u5B83\u4E00\u5757\u997C\u5E72", "\u518D\u89C1"]
      );
      if (k === 0) {
        player.pose("crouch");
        player.petSubject=cat;player.act("pet", 2.6);
        cat.hearts(6);
        Snd.purr();
        await sleep(1300);
        await UI.say("\uFF08\u5B83\u628A\u5934\u5F80\u4F60\u624B\u5FC3\u91CC\u8E6D\u4E86\u8E6D\uFF0C\u772F\u8D77\u773C\u775B\u3002\uFF09", "\u65C1\u767D");
        player.pose("stand");
      } else if (k === 1) {
        Snd.meow();
        await UI.say("\u55B5\u3002\n\u2026\u2026\u56E0\u4E3A\u5B83\u6709\u516B\u6839\u80E1\u987B\uFF0C\u4E00\u8FB9\u56DB\u6839\u3002", "\u516B\u6761");
      } else if (k === 2) {
        G.locked = false;
        await rainPuzzle();
        return;
      } else if (k === 3) {
        cat.follow = !cat.follow;
        await UI.say(cat.follow ? "\uFF08\u5B83\u7AD9\u8D77\u6765\uFF0C\u6296\u4E86\u6296\u6BDB\uFF0C\u8DDF\u5230\u4F60\u811A\u8FB9\u3002\uFF09" : "\uFF08\u5B83\u91CD\u65B0\u8E72\u4E0B\uFF0C\u770B\u7740\u6E56\u9762\u3002\uFF09", "\u65C1\u767D");
      } else if (k === 4) {
        if (S.cookies <= 0) {
          Snd.wrong();
          await UI.say("\u4F60\u624B\u5934\u6CA1\u6709\u997C\u5E72\u3002\u6865\u5934\u957F\u6905\u4E0A\u6709\u4E2A\u96F6\u98DF\u7BEE\u3002", "\u65C1\u767D");
          continue;
        }
        S.cookies--;
        UI.refresh();
        player.pose("crouch");
        player.act("feed", 2.2);
        cat.hearts(5);
        Snd.eat();
        await sleep(1300);
        await UI.say("\uFF08\u5B83\u5C0F\u53E3\u5C0F\u53E3\u5730\u5543\uFF0C\u5543\u5B8C\u8FD8\u8214\u4E86\u8214\u4F60\u7684\u624B\u6307\u3002\uFF09", "\u65C1\u767D");
        player.pose("stand");
      } else break;
    }
    G.locked = false;
    UI.hideNarr();
  }
  async function rainPuzzle() {
    G.rain = { active: true, step: 0, order: W.rain.map((r) => r.id) };
    W.rain.forEach((r) => {
      r.done = false;
      r.g.visible = true;
      r.mat.color.set("#7cc3ea");
      r.mat.emissive.set("#3f9fd8");
    });
    await UI.say("\u8003\u8003\u4F60\u3002\u5C4B\u9876\u7684\u6C34\u4ECE\u54EA\u513F\u8D70\uFF0C\u624D\u4E0D\u4F1A\u6F2B\u5230\u6865\u4E0A\uFF1F", "\u516B\u6761");
    await UI.say("\uFF08\u6309\u987A\u5E8F\u70B9\u753B\u9762\u91CC\u84DD\u8272\u7684\u6C34\u6EF4\u3002\u70B9\u9519\u4E86\u5B83\u4F1A\u7529\u7529\u5934\u3002\uFF09", "\u65C1\u767D");
    UI.hideNarr();
  }
  function rainClick(id) {
    const R = G.rain;
    if (!R.active) return;
    const r = W.rain.filter((x) => x.id === id)[0];
    if (!r || r.done) return;
    if (R.order[R.step] === id) {
      r.done = true;
      r.mat.color.set("#9ed6a8");
      r.mat.emissive.set("#4fae6a");
      R.step++;
      Snd.chime(R.step);
      if (R.step >= R.order.length) finishRain();
    } else {
      Snd.wrong();
      UI.flashLabel(id, "bad");
      UI.toast("\u6C34\u4E0D\u5F80\u8FD9\u8FB9\u8D70\u3002");
    }
  }
  async function finishRain() {
    G.rain.active = false;
    G.locked = true;
    await sleep(900);
    W.rain.forEach((r) => {
      r.g.visible = false;
    });
    S.flags.rain = true;
    await UI.say("\u5BF9\u55BD\u3002\u96E8\u6C34\u8D70\u6D45\u6C9F\uFF0C\u6162\u6162\u6E17\u8FDB\u6E56\u91CC\uFF0C\u4E0D\u51B2\u6865\u57FA\u3002", "\u516B\u6761");
    give("oldmark");
    await UI.say("\uFF08\u6C9F\u8FB9\u77F3\u7F1D\u91CC\u5361\u7740\u4E00\u679A\u65E7\u4E66\u7B7E\uFF0C\u523B\u7740\u300C\u4E1C\u4E5D\u697C 2023\u300D\u3002\uFF09", "\u65C1\u767D");
    G.locked = false;
    UI.hideNarr();
  }
  function nearPoint(a, d) {
    const dd = Math.hypot(player.x - a.x, player.z - a.z) || 1;
    const x = a.x + (player.x - a.x) / dd * d, z = a.z + (player.z - a.z) / dd * d;
    return blocked(a.region, x, z) ? [a.x, a.z] : [x, z];
  }
  function animalVoice(a) {
    if (a.kind === "dog") Snd.bark();
    else Snd.quack();
  }
  async function animalMenu(a) {
    if (player.carry) return;
    G.locked = true;
    a.yaw = Math.atan2(player.x - a.x, player.z - a.z);
    player.yawT = Math.atan2(a.x - player.x, a.z - player.z);
    animalVoice(a);
    await UI.say(a.kind === "dog" ? "\u6C6A\uFF01" : "\u560E\u2014\u2014", a.name);
    for (; ; ) {
      const k = await UI.say("\uFF08" + a.name + "\u62AC\u5934\u770B\u7740\u4F60\u3002\uFF09", "\u65C1\u767D", ["\u6478\u6478\u5B83", "\u5582\u5B83\u5403\u997C\u5E72", "\u62B1\u8D77\u6765", a.follow ? "\u5728\u8FD9\u91CC\u7B49\u6211" : "\u8DDF\u6211\u8D70", "\u518D\u89C1"]);
      if (k === 0) {
        player.pose("crouch");
        player.petSubject=a;player.act("pet", 2.4);
        a.hearts(6);
        animalVoice(a);
        await sleep(1200);
        await UI.say(a.kind === "dog" ? "\uFF08\u5B83\u628A\u4E0B\u5DF4\u6401\u5728\u4F60\u624B\u5FC3\u91CC\uFF0C\u5C3E\u5DF4\u6447\u6210\u4E86\u87BA\u65CB\u6868\u3002\uFF09" : "\uFF08\u5B83\u628A\u8116\u5B50\u4F38\u5F97\u957F\u957F\u7684\uFF0C\u7FBD\u6BDB\u5728\u4F60\u624B\u5FC3\u4E0B\u6296\u4E86\u6296\u3002\uFF09", "\u65C1\u767D");
        player.pose("stand");
      } else if (k === 1) {
        if (S.cookies <= 0) {
          Snd.wrong();
          await UI.say("\u4F60\u624B\u5934\u6CA1\u6709\u997C\u5E72\u3002\u6865\u5934\u957F\u6905\u4E0A\u6709\u4E2A\u96F6\u98DF\u7BEE\uFF0C\u53BB\u62FF\u51E0\u5757\u3002", "\u65C1\u767D");
          continue;
        }
        S.cookies--;
        UI.refresh();
        player.pose("crouch");
        player.act("feed", 2.2);
        a.eat();
        Snd.eat();
        await sleep(1400);
        a.hearts(5);
        await UI.say(a.kind === "dog" ? "\uFF08\u5B83\u4E00\u53E3\u63A5\u4F4F\uFF0C\u56BC\u5F97\u98DE\u5FEB\uFF0C\u7136\u540E\u62AC\u5934\u7B49\u4F60\u518D\u5582\u4E00\u5757\u3002\uFF09" : "\uFF08\u5B83\u53FC\u8D70\u997C\u5E72\uFF0C\u4EF0\u7740\u8116\u5B50\u54BD\u4E86\u4E0B\u53BB\u3002\uFF09", "\u65C1\u767D");
        player.pose("stand");
      } else if (k === 2) {
        pickUp(a);
        G.locked = false;
        UI.hideNarr();
        return;
      } else if (k === 3) {
        a.follow = !a.follow;
        a.hearts(3);
        animalVoice(a);
        await UI.say(a.follow ? "\uFF08" + a.name + "\u8DDF\u4E0A\u6765\u4E86\uFF0C\u4F60\u8D70\u54EA\u5B83\u5C31\u8DDF\u5230\u54EA\u3002\uFF09" : "\uFF08" + a.name + "\u5728\u8FD9\u91CC\u5750\u4E0B\uFF0C\u770B\u7740\u4F60\u8D70\u8FDC\u3002\uFF09", "\u65C1\u767D");
      } else break;
    }
    G.locked = false;
    UI.hideNarr();
  }
  function pickUp(a) {
    a.hold();
    player.carry = a;
    player.pose("hold");
    Snd.gain();
    UI.toast("\u62B1\u8D77\u4E86" + a.name + "\u3002\u70B9\u300C\u653E\u4E0B\u300D\u8BA9\u5B83\u4E0B\u6765\u3002");
  }
  function putDown() {
    const a = player.carry;
    if (!a) return;
    const x = player.x + Math.sin(player.yaw) * 0.8, z = player.z + Math.cos(player.yaw) * 0.8;
    const ok = !blocked(player.region, x, z) && REGIONS[player.region].inside(x, z);
    a.drop(ok ? x : player.x, ok ? z : player.z, player.region);
    a.hearts(3);
    player.carry = null;
    player.pose("stand");
    animalVoice(a);
    UI.toast(a.name + "\u4E0B\u6765\u4E86\u3002");
  }
  function npcStand(n) {
    const ok = (x, z) => REGIONS[n.region].inside(x, z) && !blocked(n.region, x, z);
    const cands = [];
    const seated = n.pose === "sit" || n.pose === "read";
    if (seated && n.standPt) cands.push([n.standPt.x, n.standPt.z]);
    const d = Math.hypot(player.x - n.x, player.z - n.z) || 1;
    const ux = (player.x - n.x) / d, uz = (player.z - n.z) / d;
    for (const k of [1.15, 0.95, 0.75]) cands.push([n.x + ux * k, n.z + uz * k]);
    for (const k of [1.05, 0.85]) {
      cands.push([n.x - uz * k, n.z + ux * k]);
      cands.push([n.x + uz * k, n.z - ux * k]);
    }
    cands.push([n.x, n.z]);
    for (const [x, z] of cands) if (ok(x, z)) return [x, z];
    return [n.x, n.z];
  }
  const topics={
    shu:["从哪边看湖？","桥中段就行。天快暗时背过身看一眼，驿站的窗会一格一格亮。","栈桥的视线","站在桥中段回望，栈桥、驿站和湖面在同一条视线上。","桥中间风大，扶着点栏杆。"],
    man:["哪儿适合等人？","我就在这张长椅等室友。坐下也能看见桥口，她远远走过来我就知道了。","桥头长椅","等人的长椅朝向栈桥入口，从这里看得到来的人。","你要过桥吗？我等个人。"],
    xia:["岛上能绕一圈吗？","从西边踏步下去，贴着草坡走。南边有长椅，坐一会儿再走到浅沟。","岛面环径","西边踏步接上环径，往南经过长椅，往东能走到浅沟。","我刚从草坡那头走过来。"],
    che:["水会流到哪儿？","顺着浅沟往东就到湖里了。砾石把水流拖慢一点，雨大时看得最清楚。","岛面浅沟","浅沟接到湖边，砾石和植物减缓汇来的雨水。","这边石头湿，走外侧。"],
    wen:["哪里还有空位？","南窗边刚空出一张椅子。几个人一起读的话，靠里面的长桌方便一点。","首层南窗","靠窗的单人座朝湖，共读桌适合几个人分坐。","窗边那把椅子空着。"],
    cola:["折完放哪儿？","右手边有个架子，留在那儿就行。你再来，还能找见自己那只。","二层手工桌","手工桌和展示架挨着，作品做好以后能顺手摆上去。","要折纸吗？还剩些绿的。"],
    feng:["等会儿在哪儿看电影？","幕布在东边，窗边能先看看落日。阿远在那头，要开场就喊他。","三层阳光房","窗边看湖，幕布留在室内另一端。开场前可以先坐一会儿。","那扇窗还能看到一点夕阳。"]
  };
  async function npcTalk(n){
    G.locked=true;
    n.talk();
    player.yawT=Math.atan2(n.x-player.x,n.z-player.z);
    const [question,reply,title,note,greet]=topics[n.id];
    const k=await UI.say(greet,n.name,[question,"先逛逛"]);
    if(k===0){
      await UI.say(reply,n.name);
      writeNote(n.id,title,note);
    }
    G.locked=false;
    UI.hideNarr();
  }
  async function snackAct() {
    G.locked = true;
    S.cookies = Math.min(S.cookies + 3, 9);
    Snd.gain();
    UI.refresh();
    await UI.say("\u957F\u6905\u4E0A\u653E\u7740\u4E00\u53EA\u96F6\u98DF\u7BEE\uFF0C\u91CC\u9762\u662F\u7ED9\u5C9B\u4E0A\u5C0F\u52A8\u7269\u51C6\u5907\u7684\u997C\u5E72\u3002\u4F60\u62FF\u4E86\u4E09\u5757\u3002", "\u65C1\u767D");
    G.locked = false;
    UI.hideNarr();
  }
  async function lookLake() {
    G.locked = true;
    S.flags.sunset = true;
    S.time = (S.time + 4) % 1440;
    player.pose("lean");
    Snd.chime(2);
    await UI.say("1.6 \u7C73\u5BBD\u7684\u6865\u9762\uFF0C\u6728\u5934\u680F\u6746\uFF0C\u811A\u4E0B\u662F\u6E56\u6C34\u3002", "\u65C1\u767D");
    const lakeLine=W.nightK>.56?"桥头的灯映到水里，一阵风过来，倒影就散开了。":env.weather.rain?"水面都是雨点，木栏被打湿了一截。":"风从湖面过来，桥边的水纹一层一层往岸上推。";
    await UI.say(lakeLine,"栈桥");
    player.pose("stand");
    G.locked = false;
    UI.hideNarr();
  }
  async function lookGrass() {
    G.locked = true;
    player.pose("crouch");
    Snd.chime(1);
    await UI.say("\u4F60\u8E72\u4E0B\u6765\u3002\u8349\u53F6\u4E0A\u6302\u7740\u4E00\u9897\u9897\u6C34\u73E0\uFF0C\u6BCF\u4E00\u9897\u91CC\u90FD\u6709\u4E00\u5C0F\u7247\u5929\u3002", "\u65C1\u767D");
    player.pose("stand");
    G.locked = false;
    UI.hideNarr();
  }
  async function lieGrass() {
    G.locked = true;
    player.pose("lie");
    camCine({ pos: [player.x + 2.6, player.y + 2.7, player.z + 2.2], look: [player.x, player.y + 0.2, player.z - 0.5], rate: 2.5 });
    Snd.chime(3);
    await UI.say("\u4F60\u5728\u8349\u5730\u4E0A\u8EBA\u4E0B\u6765\u3002\u5929\u5F88\u5927\uFF0C\u4E91\u8D70\u5F97\u5F88\u6162\u3002", "\u65C1\u767D");
    await UI.say("\uFF08\u60F3\u7AD9\u8D77\u6765\u7684\u65F6\u5019\uFF0C\u6309\u65B9\u5411\u952E\u8D70\u4E24\u6B65\u5C31\u884C\u3002\uFF09", "\u65C1\u767D");
    S.flags.lie = true;
    G.locked = false;
    UI.hideNarr();
  }
  async function lookSwale() {
    G.locked = true;
    const opts = ["\u770B\u770B\u6D45\u6C9F\u91CC\u7684\u6C34"];
    if (has("crane") || has("star")) opts.push("\u628A\u624B\u91CC\u7684\u7EB8\u653E\u8FDB\u6D45\u6C9F");
    opts.push("\u8D70\u5F00");
    const k = await UI.say("\u6D45\u6C9F\u91CC\u7684\u6C34\u6162\u6162\u6D41\u5411\u4E1C\u8FB9\u7684\u6E56\u3002", "\u65C1\u767D", opts);
    if (k === 0) await UI.say("\u6C34\u5F88\u6D45\uFF0C\u80FD\u770B\u89C1\u6C9F\u5E95\u7684\u77F3\u5934\u548C\u7EC6\u6839\u3002\u9E22\u5C3E\u7684\u53F6\u5B50\u5728\u6C34\u8FB9\u6392\u6210\u4E00\u6392\u3002", "\u65C1\u767D");
    else if (k === 1 && (has("crane")||has("star"))) {
      S.flags.float = has("crane") ? "crane" : "star";
      Snd.chime(4);
      await UI.say(S.flags.float === "crane" ? "\u4F60\u628A\u7EB8\u9E64\u653E\u8FDB\u6C34\u91CC\u3002\u5B83\u6643\u4E86\u6643\uFF0C\u987A\u7740\u6C34\u5F80\u6E56\u91CC\u6F02\u3002" : "\u4F60\u628A\u7EB8\u661F\u661F\u653E\u8FDB\u6C34\u91CC\u3002\u5B83\u6253\u4E86\u4E2A\u8F6C\uFF0C\u987A\u7740\u6C34\u5F80\u6E56\u91CC\u6F02\u3002", "\u65C1\u767D");
    }
    G.locked = false;
    UI.hideNarr();
  }
  let slideConfirm=null;
  function slideArmed(id){
    if(!slideConfirm || slideConfirm.id!==id) return false;
    const r=RAILS[id],p=r.a.p;
    return performance.now()<slideConfirm.until && player.region===r.a.r && Math.hypot(player.x-p[0],player.z-p[1])<.62;
  }
  function slideLabel(id){
    return slideArmed(id)?"再按一次 E 或点此滑下":(id==="slideA"?"滑梯入口 · 到二层":"滑梯入口 · 到首层");
  }
  async function slideRide(id) {
    if (player.carry) {
      UI.toast("\u62B1\u7740\u5C0F\u52A8\u7269\u53EF\u4E0D\u80FD\u5750\u6ED1\u68AF\u3002");
      return;
    }
    if(!slideArmed(id)){
      slideConfirm={id,until:performance.now()+5500};
      player.yawT=Math.PI/2;
      UI.toast("已到滑梯口，再按一次 E 或点入口滑下。");
      return;
    }
    slideConfirm=null;
    player.stand();
    document.querySelectorAll("#toasts .toast").forEach(el=>{if(el.textContent.startsWith("已到滑梯口"))el.remove();});
    Snd.whoosh(3.4);
    if (!await player.rideRail(id, 1)) return;
    S.time = (S.time + 2) % 1440;
    UI.toast("\u6ED1\u5230\u5E95\u5566\u3002");
    S.flags.slide = true;
  }
  async function lampAct() {
    if(S.flags.lamp){ if (allFacilitiesDone()) await toCellar(); else UI.toast("灯已经亮着。"); return; }
    G.locked=true;
    const answer=await UI.say("浅沟边的石头上有一盏留言灯，开关就在灯座下。","浅沟边",["开灯看看","先去别处"]);
    if(answer===0){
      const wasDay=W.nightK<.45;
      if(wasDay){S.time=1160;G.skyEase=true;}
      W.night.lamp=true;
      S.flags.lamp=true;
      Snd.lamp();
      writeNote("lamp","浅沟边的灯","回到栈桥时还能看见灯光，把岛的位置标在水面上。");
      camCine({pos:[8.4,1.7,6.8],look:[11.4,.5,3.3]});
      await sleep(1250);
      if (allFacilitiesDone()) await toCellar();
      else UI.toast("\u706F\u4EAE\u4E86\u3002\u62FC\u56FE\u8FD8\u5DEE " + facilitiesLeft() + " \u5757\uFF0C\u90A3\u9053\u5149\u8FD8\u5728\u7B49\u4F60\u3002");
    }
    G.locked=false;
    UI.hideNarr();
  }
  function showEnding() {
    S.mode="ending";
    const eggs=[];
    if(S.flags.returned) eggs.push("你把书放回了共读桌。");
    if(S.flags.sunset) eggs.push("你在桥上停过，看到天色慢慢变了。");
    if(S.flags.film) eggs.push("阳光房的短片已经放完了。");
    UI.ending("灯一亮，浅沟边那一小段路能看清了。桥上还有人在往岛上走。",eggs);
  }
  var BOOK_VIEW = { pos: [0.9, Y.f1 + 1.75, 1.3], look: [-0.2, Y.f1 + 0.8, -1.3] };
  async function tableAct() {
    G.locked=true;
    const options=BOOKS.map(b=>b.title);
    if(!S.flags.returned) options.push("把借的书放回桌上");
    options.push("先不翻");
    const k=await UI.say("共读桌上放着三本书。","首层阅览",options);
    if(k>=BOOKS.length){
      if(options[k]==="把借的书放回桌上") await returnBook();
      G.locked=false;
      UI.hideNarr();
      return;
    }
    const book = BOOKS[k];
    player.place("in1", -1.2 + k * 1, -0.15, Math.PI);
    camCine(BOOK_VIEW);
    let justReturned = false;
    if (book.id === "house" && !has("note")) {
      Snd.page();
      await UI.say("\u4F60\u7FFB\u5230\u7B2C 52 \u9875\u3002\u4E66\u9875\u4E4B\u95F4\u5939\u7740\u4E00\u5F20\u7EB8\u6761\u3002", "\u65C1\u767D");
      await UI.say(NOTE_TEXT, "\u7EB8\u6761");
      give("note");
    }
    Snd.page();
    await UI.book(book, () => G.marks, {
      needBlank() {
        Snd.wrong();
        UI.toast("\u4F60\u624B\u5934\u6CA1\u6709\u7A7A\u767D\u4E66\u7B7E\u3002");
        $3("#bkAdd").textContent = "\u5939\u4E00\u679A\u4E66\u7B7E\uFF08\u8981\u5148\u4E0A\u4E09\u5C42\u627E\u963F\u8FDC\uFF09";
      },
      onMark(nb) {
        G.marks = loadBookmarks();
        I.setMarks(G.marks);
        if (nb.book === "house" && !S.flags.returned) {
          S.flags.returned = true;
          S.items.book = false;
          S.items.mine = true;
          justReturned = true;
          UI.toast("\u4E66\u8FD8\u597D\u4E86");
        }
        UI.refresh();
      },
      onImport() {
        G.marks = loadBookmarks();
        I.setMarks(G.marks);
      }
    });
    S.time = (S.time + 4) % 1440;
    camFollow();
    if (justReturned) {
      const n = G.marks.filter((m) => m.book === "house").length;
      await UI.say("\u5939\u597D\u4E86\uFF1F\u8FD9\u672C\u4E66\u91CC\u5DF2\u7ECF\u6709\u8FC7 " + (n - 1) + " \u679A\u4E66\u7B7E\uFF0C\u4F60\u7684\u662F\u7B2C " + n + " \u679A\u3002", "\u6797\u5B66\u59D0");
      await UI.say("\u2026\u2026\u90A3\u4F60\u5C31\u662F\u4ECA\u5929\u6700\u540E\u4E00\u4E2A\u79BB\u5F00\u7684\u4EBA\u4E86\u3002\u706F\u5728\u6D45\u6C9F\u8FB9\uFF0C\u53BB\u70B9\u5427\u3002", "\u6797\u5B66\u59D0");
    }
    G.locked = false;
    UI.hideNarr();
  }
  async function linAct() {
    G.locked=true;
    addAffect("lin", "\u6797\u5B66\u59D0", 5);
    player.yawT=Math.atan2(3.2-player.x,-2.4-player.z);
    const options=S.flags.returned?["还有地方坐吗？","我去转转"]:["我来还书","还有地方坐吗？","我去转转"];
    const k=await UI.say(S.flags.returned?"书我看见了，放那儿就行。":"你借的是《湖边的房子》吧？放桌上就行。","林学姐",options);
    if(options[k]==="我来还书"){
      await returnBook();
      await UI.say("上次你坐的那个窗边还空着，想再看两页也行。","林学姐");
    }
    if(options[k]==="还有地方坐吗？"){
      await UI.say("南窗边空着。等朋友的话，二层靠楼梯那桌不用小声说话。","林学姐");
    }
    G.locked=false;
    UI.hideNarr();
  }
  var WINDOW_SEAT_STAND = [-3, 1.9];
  async function seatAct() {
    G.locked = true;
    player.place("in1", -3, 2.55, 0);
    player.sit(0.03);
    S.time = (S.time + 5) % 1440;
    Snd.chime(1);
    await UI.say("\u4F60\u5728\u5357\u7A97\u7684\u81EA\u4E60\u4F4D\u5750\u4E0B\u3002\u7A97\u5916\u7684\u6E56\u9762\u88AB\u5915\u9633\u94FA\u4E86\u4E00\u5C42\u91D1\u3002", "\u65C1\u767D");
    await UI.say("\u6709\u4EBA\u5728\u4F60\u65C1\u8FB9\u7FFB\u4E66\uFF0C\u7FFB\u5F97\u5F88\u6162\u3002", "\u65C1\u767D");
    player.stand();
    player.place("in1", WINDOW_SEAT_STAND[0], WINDOW_SEAT_STAND[1]);
    G.locked = false;
    UI.hideNarr();
  }
  var GO_VIEW = { pos: [-2.15, Y.f2 + 1.85, 0.4], look: [-3.6, Y.f2 + 0.76, 0.4] };
  var CRAFT_VIEW = { pos: [3.95, Y.f2 + 1.38, -0.55], look: [3.6, Y.f2 + 0.8, 0.5] };
  function waitBar(key) {
    return new Promise((resolve) => {
      G.pending[key] = resolve;
    });
  }
  async function gomokuAct() {
    G.locked = true;
    const pick0 = await UI.say("\u6765\u5F97\u6B63\u597D\uFF01\u4E0B\u4E00盘\uFF0C\u8FD8\u662F\u5148\u73A9\u522B\u7684\uFF1F", "\u5C0F\u79BE", ["\u4E0B\u4E94\u5B50\u68CB", "\u731C\u7B80\u7B14\u753B", "\u5148\u4E0D\u73A9"]);
    if (pick0 === 1) { UI.hideNarr(); return guessAct(); }
    if (pick0 === 2) { G.locked = false; UI.hideNarr(); return; }
    await UI.say("\u6765\u5F97\u6B63\u597D\uFF01\u4E94\u5B50\u68CB\uFF0C\u8F6E\u6D41\u4E0B\uFF0C\u4F60\u5148\u3002", "\u5C0F\u79BE");
    player.place("in2", -3.6, 1.55, Math.PI);
    player.sit(0.03);
    camCine(GO_VIEW);
    G.mode = "gomoku";
    const bar = $3("#goBar");
    bar.classList.remove("hide");
    UI.hideNarr();
    let result = "leave";
    for (; ; ) {
      const game = new Gomoku();
      G.gomoku = game;
      I.board.clear();
      let resign = false;
      let left = false;
      for (; ; ) {
        $3("#goStatus").textContent = "\u8F6E\u5230\u4F60\u4E86\uFF08\u9ED1\u5B50\uFF09";
        const mv = await new Promise((resolve) => {
          G.pending.board = resolve;
          $3("#goRestart").onclick = () => resolve("restart");
          $3("#goResign").onclick = () => resolve("resign");
          $3("#goLeave").onclick = () => resolve("leave");
        });
        G.pending.board = null;
        if (mv === "leave") {
          left = true;
          break;
        }
        if (mv === "restart") break;
        if (mv === "resign") {
          resign = true;
          break;
        }
        if (!game.can(mv.i, mv.j)) continue;
        game.place(mv.i, mv.j);
        I.board.put(mv.i, mv.j, true);
        Snd.stone();
        if (game.over) break;
        $3("#goStatus").textContent = "\u5C0F\u79BE\u5728\u60F3\u2026\u2026";
        await sleep(430);
        const a = game.ai();
        game.place(a[0], a[1]);
        I.board.put(a[0], a[1], false);
        Snd.stone();
        if (game.over) break;
      }
      if (left) break;
      if (resign) {
        result = "lose";
        break;
      }
      if (game.over) {
        result = game.winner === 1 ? "win" : game.winner === 2 ? "lose" : "draw";
        break;
      }
    }
    bar.classList.add("hide");
    G.mode = "play";
    player.stand();
    camFollow();
    S.time = (S.time + 8) % 1440;
    if(result!=="leave") writeNote("board","二层棋桌","两个人对坐，旁边还留了一圈站着看棋的地方。");
    if (result === "win") {
      Snd.win();
      await UI.say("\u4E94\u5B50\u8FDE\u73E0\uFF01\u4F60\u8D62\u4E86\u3002", "\u5C0F\u79BE");
    } else if (result === "lose") {
      Snd.lose();
      await UI.say("\u6211\u8FDE\u6210\u4E94\u5B50\u5566\u3002\u518D\u6765\u4E00\u5C40\uFF1F", "\u5C0F\u79BE");
    } else if (result === "draw") await UI.say("\u548C\u68CB\u3002\u68CB\u76D8\u4E0A\u6446\u6EE1\u4E86\uFF0C\u8C01\u4E5F\u6CA1\u8D62\u3002", "\u5C0F\u79BE");
    if (result !== "leave" && !has("ticket")) {
      await UI.say("\u7ED9\u2014\u2014\u4ECA\u665A\u300C\u9875\u95F4\u653E\u6620\u300D\u7684\u7968\u6839\uFF0C\u624B\u7ED8\u7684\uFF0C\u522B\u5F04\u4E22\u3002", "\u5C0F\u79BE");
      give("ticket");
    }
    G.locked = false;
    UI.hideNarr();
  }
  async function craftAct() {
    G.locked = true;
    player.place("in2", 3.6, 1.5, Math.PI);
    player.sit(0.03);
    const k = await UI.say("\u624B\u5DE5\u684C\u4E0A\u644A\u7740\u5F69\u7EB8\u3002\u6298\u70B9\u4EC0\u4E48\uFF1F", "\u65C1\u767D", ["\u6298\u4E00\u53EA\u5343\u7EB8\u9E64", "\u6298\u4E00\u9897\u661F\u661F", "\u5148\u4E0D\u6298"]);
    if (k === 2) {
      player.stand();
      player.place("in2", 3.6, 2.1, Math.PI);
      G.locked = false;
      UI.hideNarr();
      return;
    }
    const kind = k === 0 ? "crane" : "star";
    const color = pick(["#ef8f86", "#f2bd4b", "#6fbf8a", "#6aa6dc"]);
    const model = kind === "crane" ? makeCrane(color, 0.72) : makeStar(color, 1.6);
    model.set(0);
    I.craft.group.add(model.mesh);
    camCine(CRAFT_VIEW);
    const bar = $3("#oriBar");
    const stages = kind === "crane" ? CRANE_STAGES : STAR_STAGES;
    const max = stages.length - 1;
    let stage = 0;
    $3("#oriStatus").textContent = stages[0];
    $3("#oriNext").textContent = "\u6298\u4E0B\u4E00\u6B65";
    bar.classList.remove("hide");
    UI.hideNarr();
    let done = false;
    while (!done) {
      const a = await waitBar("ori");
      if (a === "leave") break;
      if (stage >= max) {
        done = true;
        break;
      }
      Snd.fold();
      if (kind === "crane") await tween(760, (t) => model.set(stage + t));
      else {
        await tween(170, (t) => model.mesh.scale.setScalar(1 - 0.75 * t));
        model.set(stage + 1);
        await tween(230, (t) => model.mesh.scale.setScalar(0.25 + 0.75 * t));
      }
      stage++;
      $3("#oriStatus").textContent = stages[stage];
      if (stage === max) $3("#oriNext").textContent = "\u6298\u597D\u4E86\uFF0C\u6536\u8D77\u6765";
    }
    bar.classList.add("hide");
    I.craft.group.remove(model.mesh);
    camFollow();
    player.stand();
    player.place("in2", 3.6, 2.1, Math.PI);
    if (done) {
      S.crafts[kind]++;
      saveCrafts(S.crafts);
      I.setCrafts(S.crafts);
      S.time = (S.time + 6) % 1440;
      Snd.gain();
      give(kind);
      await UI.say(kind === "crane" ? "\u4F60\u6298\u4E86\u4E00\u53EA\u5343\u7EB8\u9E64\u3002\u5B83\u5728\u5C55\u793A\u67B6\u4E0A\u627E\u4E86\u4E2A\u4F4D\u7F6E\u7AD9\u597D\u3002" : "\u4F60\u6298\u4E86\u4E00\u9897\u7EB8\u661F\u661F\u3002\u5B83\u5728\u5C55\u793A\u67B6\u4E0A\u627E\u4E86\u4E2A\u4F4D\u7F6E\u7AD9\u597D\u3002", "\u65C1\u767D");
    }
    G.locked = false;
    UI.hideNarr();
  }
  async function shelfAct() {
    G.locked = true;
    await UI.say("\u5C55\u793A\u67B6\u4E0A\u6446\u7740\u4ECA\u5929\u5927\u5BB6\u6298\u7684\u4E1C\u897F\uFF1A" + S.crafts.crane + " \u53EA\u7EB8\u9E64\uFF0C" + S.crafts.star + " \u9897\u661F\u661F\u3002", "\u65C1\u767D");
    G.locked = false;
    UI.hideNarr();
  }
  var SUN_A = { pos: [-1.6, Y.f3 + 2.45, 1.6], look: [-6.5, Y.f3, -0.2] };
  var SUN_B = { pos: [-0.4, Y.f3 + 2.3, -0.6], look: [-2.4, Y.f3 + 0.1, 5.4] };
  var LAKE_A = { pos: [-3.2, Y.f3 + 2.1, 1.6], look: [-38, -3, 4] };
  var LAKE_B = { pos: [-0.9, Y.f3 + 2, 1], look: [-9, -3, 38] };
  var FILM_VIEW = { pos: [-1.4, Y.f3 + 1.5, 0.5], look: [7.86, Y.f3 + 1.4, 0] };
  var BENCH_VIEW = { pos: [3.2, 2.6, 10.4], look: [0, 1, 8.25] };
  var BENCH_EYES = { pos: [0, 1.45, 8.47], look: [0, 1.1, 40], firstPerson: true, rate: 1.1 };
  var SOFA_EYES_A = { pos: [-4.72, Y.f3 + 1.49, 0.3], look: [-38, Y.f3 + 0.6, 0.3], firstPerson: true, rate: 1.1 };
  var SOFA_EYES_B = { pos: [-1.6, Y.f3 + 1.49, 2.97], look: [-1.6, Y.f3 + 0.6, 38], firstPerson: true, rate: 1.1 };
  var scenerySession = 0;
  var closeScenery = null;
  function finishScenery() {
    scenerySession++;
    if (closeScenery) closeScenery();
    closeScenery = null;
    if (window.QiyeMusic) window.QiyeMusic.hide(true);
  }
  async function sitBench() {
    G.locked = true;
    const session = ++scenerySession;
    player.place("isle", 0, 8.25, 0);
    player.sit(0.03);
    camCine(BENCH_VIEW);
    let dreaming = false;
    const dream = $3("#benchDream");
    dream.textContent = "\u53D1\u5446";
    dream.onclick = () => {
      dreaming = !dreaming;
      dream.textContent = dreaming ? "\u56DE\u795E" : "\u53D1\u5446";
      camCine(dreaming ? BENCH_EYES : Object.assign({}, BENCH_VIEW, { rate: 1.1 }));
    };
    let lying = false;
    const lie = $3("#benchLie");
    lie.textContent = "\u8EBA\u4E0B";
    lie.onclick = () => {
      lying = !lying;
      lie.textContent = lying ? "\u5750\u8D77\u6765" : "\u8EBA\u4E0B";
      player.pose(lying ? "recline" : "sit");
      Snd.chime(lying ? 3 : 1);
    };
    const bar = $3("#benchBar");
    bar.classList.remove("hide");
    if (window.QiyeMusic) window.QiyeMusic.show();
    try {
      await new Promise((resolve) => {
        closeScenery = resolve;
        $3("#benchUp").onclick = resolve;
      });
    } finally {
      bar.classList.add("hide");
      $3("#benchUp").onclick = null;
      dream.onclick = null;
      lie.onclick = null;
      lie.textContent = "\u8EBA\u4E0B";
      if (session === scenerySession) {
        closeScenery = null;
        player.stand();
        player.place("isle", 0, 7.2, 0);
        if (window.QiyeMusic) window.QiyeMusic.hide();
        camFollow();
        G.locked = false;
      }
    }
  }
  async function sitSofa(which) {
    const session = ++scenerySession;
    G.locked = true;
    const A = which === "A";
    let dreaming = false;
    const dream = $3('#sunBar [data-a="dream"]');
    const lieBtn = $3('#sunBar [data-a="lie"]');
    dream.textContent = "\u53D1\u5446";
    lieBtn.textContent = "\u8EBA\u4E0B";
    const seat = A ? { x: -4.5, z: 0.3, yaw: -Math.PI / 2 } : { x: -1.6, z: 2.75, yaw: 0 };
    player.place("in3", seat.x, seat.z, seat.yaw);
    player.sit(0.07);
    camCine(A ? SUN_A : SUN_B);
    W.sparkBoost = 1.35;
    $3("#vignette").classList.add("warm");
    S.time = (S.time + 3) % 1440;
    Snd.chime(1);
    await UI.say(W.nightK>.56?"窗外有几处灯光，坐下来就能看见桥的方向。":"从窗边坐下，能看见岸线从桥头往两侧展开。","阳光房");
    if (session !== scenerySession) return;
    const bar = $3("#sunBar");
    if (window.QiyeMusic) window.QiyeMusic.show();
    $3("#sunStatus").textContent = "\u9633\u5149\u623F";
    bar.classList.remove("hide");
    UI.hideNarr();
    for (; ; ) {
      const a = await new Promise((resolve) => {
        G.pending.sun = resolve;
        closeScenery = () => resolve("up");
      });
      G.pending.sun = null;
      closeScenery = null;
      if (session !== scenerySession) return;
      if (a === "up") break;
      if (a === "lie") {
        const lying = player.basePose !== "recline";
        player.pose(lying ? "recline" : "sit");
        lieBtn.textContent = lying ? "\u5750\u8D77\u6765" : "\u8EBA\u4E0B";
        dreaming = false;
        dream.textContent = "\u53D1\u5446";
        camCine(Object.assign({}, A ? SUN_A : SUN_B, { rate: 1.1 }));
        Snd.chime(lying ? 3 : 1);
        continue;
      }
      if (a === "dream") {
        dreaming = !dreaming;
        dream.textContent = dreaming ? "\u56DE\u795E" : "\u53D1\u5446";
        camCine(dreaming ? A ? SOFA_EYES_A : SOFA_EYES_B : Object.assign({}, A ? SUN_A : SUN_B, { rate: 1.1 }));
        continue;
      }
      if (a === "sun" || a === "lake") {
        dreaming = false;
        dream.textContent = "\u53D1\u5446";
      }
      if (a === "sun") {
        S.time = (S.time + 6) % 1440;
        Snd.chime(2);
        await UI.say("\u4F60\u4EC0\u4E48\u4E5F\u6CA1\u505A\uFF0C\u53EA\u662F\u8BA9\u592A\u9633\u6652\u7740\u3002\u5730\u677F\u4E0A\u7684\u5149\u632A\u4E86\u4E00\u5C0F\u6B65\u3002", "\u65C1\u767D");
        camCine(A ? SUN_A : SUN_B);
      } else if (a === "lake") {
        camCine(A ? LAKE_A : LAKE_B);
        W.sparkBoost = 1.9;
        Snd.chime(4);
        await UI.say("\u6E56\u9762\u6CE2\u5149\u7CBC\u7CBC\uFF0C\u50CF\u662F\u6709\u4EBA\u628A\u4E00\u6574\u7F50\u788E\u73BB\u7483\u5012\u5728\u4E86\u6C34\u4E0A\u3002", "\u65C1\u767D");
        camCine(A ? SUN_A : SUN_B);
      } else if (a === "listen") {
        Snd.chime(0);
        await UI.say("\u98CE\u58F0\uFF0C\u8FDC\u5904\u7684\u6C34\u58F0\uFF0C\u8FD8\u6709\u697C\u4E0B\u8C01\u7FFB\u4E86\u4E00\u9875\u4E66\u3002", "\u65C1\u767D");
      }
      if (session !== scenerySession) return;
      UI.hideNarr();
    }
    if (window.QiyeMusic) window.QiyeMusic.hide();
    bar.classList.add("hide");
    W.sparkBoost = 1;
    player.stand();
    player.place("in3", A ? -3.2 : -1.6, A ? 0.3 : 1.6, A ? -Math.PI / 2 : 0);
    camFollow();
    $3("#vignette").classList.remove("warm");
    G.locked = false;
  }
  async function deskAct() {
    G.locked = true;
    player.place("in3", -6.4, -2.4, -Math.PI / 2);
    S.time = (S.time + 3) % 1440;
    Snd.chime(3);
    await UI.say("\u897F\u7A97\u7684\u4E66\u684C\u4E0A\u644A\u7740\u4E00\u5F20\u7EB8\u3002\u7A97\u5916\u7684\u5149\u6B63\u597D\u843D\u5728\u7EB8\u4E0A\uFF0C\u7EB8\u662F\u6696\u7684\u3002", "\u65C1\u767D");
    await UI.say("\u4F60\u6CA1\u6709\u5199\u3002\u53EA\u662F\u5750\u4E86\u4E00\u4F1A\u513F\uFF0C\u770B\u5149\u5728\u7EB8\u4E0A\u4E00\u5BF8\u4E00\u5BF8\u5730\u8D70\u3002", "\u65C1\u767D");
    G.locked = false;
    UI.hideNarr();
  }

  function figureSeat(f, on, lift) {
    applyJoints(f, on ? POSES.sit : POSES.stand);
    if (f.baseY === void 0) f.baseY = f.group.position.y;
    f.group.position.y = f.baseY + (on ? lift || 0 : 0);
  }
  var FILM_VIEW2 = { pos: [0.2, Y.f3 + 1.95, 2.5], look: [7.4, Y.f3 + 1.1, -0.3] };
  async function cushionAct() {
    G.locked = true;
    const SEATS = I.seats || [[5.5, -1.0], [5.5, 0], [5.5, 1.0], [4.3, -0.5], [4.3, 0.5]];
    const s = SEATS[2];
    player.place("in3", s[0], s[1], Math.PI / 2);
    player.sit(-0.17);
    Snd.chime(1);
    await UI.say("\u4f60\u5728\u84b2\u56e2\u4e0a\u5750\u4e0b\u3002\u5e55\u5e03\u8fd8\u6697\u7740\uff0c\u7a97\u5916\u7684\u6e56\u5149\u5728\u5730\u677f\u4e0a\u6162\u6162\u632a\u3002", "\u65c1\u767d");
    if (!S.flags.film) await UI.say("\u963f\u8fdc\u5c31\u5728\u5e55\u5e03\u65c1\u8fb9\uff0c\u60f3\u770b\u7247\u5c31\u53bb\u627e\u4ed6\u3002", "\u65c1\u767d");
    player.stand();
    player.place("in3", 3.4, 0.4, Math.PI / 2);
    G.locked = false;
    UI.hideNarr();
  }


  var WOLF_VIEW = { pos: [0.6, Y.f2 + 2.45, 1.6], look: [4.2, Y.f2 + 0.7, -2.0], rate: 4 };
  var DRAW_VIEW = { pos: [-1.6, Y.f2 + 2.3, -0.2], look: [-5.9, Y.f2 + 0.95, 2.5], rate: 4 };
  var WOLF_HAND = Object.assign({}, POSES.sit, { armR: -2.5, armRZ: -0.1 });
  async function poseTween(f, a, b, dur) {
    await tween(dur, (k) => {
      const J = {};
      for (const key of POSE_KEYS) J[key] = a[key] + (b[key] - a[key]) * k;
      applyJoints(f, J);
    });
  }
  async function werewolfAct() {
    G.locked = true;
    player.place("in2", 2.6, -1.0, Math.atan2(4.3 - 2.6, -2.1 + 1.0));
    camCine(WOLF_VIEW);
    const W = I.wolves || [];
    if (W.length < 5) { G.locked = false; camFollow(); return; }
    const [judge, a, b, c, d] = W;
    const dark = $3("#vignette");
    await UI.say("\u4e94\u4e2a\u4eba\u56f4\u7740\u4e00\u5f20\u5706\u684c\uff0c\u724c\u5df2\u7ecf\u53d1\u597d\u4e86\u3002", "\u65c1\u767d");
    await UI.say("\u5929\u9ed1\u8bf7\u95ed\u773c\u3002", judge.name);
    dark.style.background = "rgba(14,18,36,.62)";
    Snd.chime(0);
    await sleep(500);
    await UI.say("\u72fc\u4eba\u8bf7\u7741\u773c\u3002", judge.name);
    await poseTween(a.f, POSES.sit, WOLF_HAND, 380);
    await sleep(450);
    await UI.say("\u72fc\u4eba\u8bf7\u95ed\u773c\u3002\u9884\u8a00\u5bb6\u8bf7\u7741\u773c\u3002", judge.name);
    await poseTween(a.f, WOLF_HAND, POSES.sit, 380);
    await poseTween(b.f, POSES.sit, WOLF_HAND, 380);
    await sleep(420);
    await poseTween(b.f, WOLF_HAND, POSES.sit, 380);
    await UI.say("\u5929\u4eae\u4e86\u3002\u6628\u665a\u662f\u5e73\u5b89\u591c\uff0c\u8bf7\u53d1\u8a00\u3002", judge.name);
    dark.style.background = "";
    Snd.chime(2);
    await UI.say("\u6211\u662f\u9884\u8a00\u5bb6\uff0c\u6628\u665a\u9a8c\u4e86\u5c0f\u821f\u2014\u2014\u4ed6\u662f\u72fc\u4eba\u3002", b.name);
    await UI.say("\u6211\u624d\u662f\u9884\u8a00\u5bb6\uff01\u963f\u5c7f\u624d\u662f\u72fc\u4eba\u3002", a.name);
    await UI.say("\u6211\u2026\u2026\u6211\u4ec0\u4e48\u90fd\u4e0d\u77e5\u9053\u3002", d.name);
    await UI.say("\u6295\u7968\u3002", judge.name);
    await Promise.all([a, b, c].map((n) => poseTween(n.f, POSES.sit, WOLF_HAND, 320)));
    await sleep(450);
    await UI.say("\u4e09\u7968\u3002\u5c0f\u821f\u51fa\u5c40\uff0c\u7ffb\u724c\u2014\u2014\u72fc\u4eba\u3002", judge.name);
    await Promise.all([a, b, c].map((n) => poseTween(n.f, WOLF_HAND, POSES.sit, 320)));
    Snd.win();
    writeNote("werewolf", "\u4e8c\u5c42\u684c\u6e38", "\u72fc\u4eba\u6740\u4e00\u5c40\u770b\u5b8c\uff1a\u4e94\u4e2a\u4eba\uff0c\u4e00\u5f20\u5706\u684c\uff0c\u5929\u9ed1\u5929\u4eae\u90fd\u5728\u4e00\u53e5\u8bdd\u91cc\u3002");
    await UI.say("\u4e00\u5c40\u7ed3\u675f\uff0c\u5927\u5bb6\u91cd\u65b0\u6d17\u724c\u3002", "\u65c1\u767d");
    S.time = (S.time + 10) % 1440;
    camFollow();
    G.locked = false;
    UI.hideNarr();
  }
  async function drawAct() {
    G.locked = true;
    player.place("in2", -2.9, 1.6, Math.atan2(-5.9 + 2.9, 2.5 - 1.6));
    camCine(DRAW_VIEW);
    const T = I.drawTeam;
    const names = T ? T.names : ["\u963f\u68a8", "\u5c0f\u661f"];
    await UI.say("\u753b\u677f\u524d\uff0c" + names[0] + "\u4e3e\u7740\u7b14\u3002", "\u65c1\u767d");
    Snd.chime(1);
    await tween(2600, (k) => I.drawEasel(k, "umbrella"));
    await UI.say("\u662f\u8611\u83c7\u5417\uff1f", names[1]);
    await UI.say("\u4e0d\u662f\u3002", names[0]);
    await UI.say("\u662f\u2026\u2026\u4f1e\uff1f", names[1]);
    await UI.say("\u5bf9\u5566\uff01", names[0]);
    Snd.win();
    writeNote("drawguess", "\u4e8c\u5c42\u684c\u6e38", "\u4f60\u753b\u6211\u731c\uff1a" + names[0] + "\u753b\u4e86\u4e00\u628a\u4f1e\uff0c" + names[1] + "\u731c\u4e86\u4e24\u6b21\u624d\u731c\u4e2d\u3002");
    await UI.say("\u753b\u677f\u64e6\u5e72\u51c0\u4e86\uff0c\u4e0b\u4e00\u5f20\u3002", "\u65c1\u767d");
    I.easelIdle();
    S.time = (S.time + 8) % 1440;
    camFollow();
    G.locked = false;
    UI.hideNarr();
  }

  /* \u731c\u7b80\u7b14\u753b\uff1a\u5c0f\u79be\u51fa\u9898\uff0c\u73a9\u5bb6\u4e09\u9009\u4e00 */
  var guessPanel = null;
  var guessNow = null;
  function ensureGuessPanel() {
    if (guessPanel) return guessPanel;
    const el = document.createElement("div");
    el.id = "guessPanel";
    el.style.cssText = "position:fixed;left:50%;top:46%;transform:translate(-50%,-50%);z-index:80;background:#fbf3e4;border-radius:18px;box-shadow:0 18px 50px rgba(60,40,20,.35);padding:16px 20px 12px;display:none;flex-direction:column;align-items:center;gap:10px;color:#5b4636;font-family:'Microsoft YaHei','PingFang SC',sans-serif;";
    el.innerHTML = '<div style="font-size:15px;letter-spacing:.08em;opacity:.85">\u5c0f\u79be\u7684\u7b80\u7b14\u753b \u00b7 \u731c\u731c\u662f\u4ec0\u4e48</div>' +
      '<canvas width="320" height="320" style="width:240px;height:240px;background:#fffdf6;border-radius:12px;border:2px solid #e6d7ba"></canvas>' +
      '<div id="guessOpts" style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"></div>' +
      '<button id="guessLeave" style="border:0;background:none;color:#8a7460;font-size:13px;cursor:pointer;padding:2px 6px">\u5148\u4e0d\u731c\u4e86</button>';
    document.body.appendChild(el);
    guessPanel = { el, cv: el.querySelector("canvas"), opts: el.querySelector("#guessOpts"), leave: el.querySelector("#guessLeave") };
    return guessPanel;
  }
  async function guessAct() {
    G.locked = true;
    const P = ensureGuessPanel();
    const keys = Object.keys(I.doodles || {});
    if (!keys.length) { G.locked = false; return; }
    let right = 0;
    for (let r = 0; r < 3; r++) {
      const ans = keys[Math.floor(Math.random() * keys.length)];
      const others = keys.filter((k) => k !== ans).sort(() => Math.random() - 0.5).slice(0, 2);
      const opts = [ans].concat(others).sort(() => Math.random() - 0.5);
      guessNow = { ans, opts };
      P.el.style.display = "flex";
      P.opts.innerHTML = "";
      const ctx = P.cv.getContext("2d");
      await tween(1800, (k) => I.drawDoodle(ctx, 320, 320, ans, k));
      let done = false;
      for (let tries = 0; tries < 2 && !done; tries++) {
        const k = await new Promise((resolve) => {
          G.pending.guess = resolve;
          opts.forEach((key, i) => {
            const b = document.createElement("button");
            b.className = "choice";
            b.textContent = I.doodles[key].name;
            b.onclick = (e) => { e.stopPropagation(); G.pending.guess = null; resolve(i); };
            P.opts.appendChild(b);
          });
          P.leave.onclick = () => { G.pending.guess = null; resolve(-1); };
        });
        P.opts.innerHTML = "";
        if (k < 0) {
          P.el.style.display = "none";
          guessNow = null;
          G.locked = false;
          UI.hideNarr();
          return;
        }
        if (opts[k] === ans) { right++; done = true; Snd.win(); }
        else { Snd.lose(); if (tries === 0) await UI.say("\u4e0d\u5bf9\u54e6\uff0c\u518d\u731c\u4e00\u6b21\u3002", "\u5c0f\u79be"); }
      }
      if (done) await UI.say("\u731c\u5bf9\u4e86\uff01", "\u5c0f\u79be");
      else await UI.say("\u662f" + I.doodles[ans].name + "\u3002\u4e0b\u4e00\u5f20\u3002", "\u5c0f\u79be");
    }
    P.el.style.display = "none";
    guessNow = null;
    S.time = (S.time + 6) % 1440;
    if (right >= 2) {
      writeNote("doodle", "\u7b80\u7b14\u753b", "\u5c0f\u79be\u7684\u4e09\u5f20\u7b80\u7b14\u753b\uff0c\u4f60\u731c\u4e2d\u4e86 " + right + " \u5f20\u3002");
      await UI.say("\u4e09\u5f20\u731c\u4e2d" + right + "\u5f20\uff0c\u8fd9\u5f20\u753b\u9001\u4f60\u4e86\u3002", "\u5c0f\u79be");
    } else {
      await UI.say("\u4eca\u5929\u5c31\u5230\u8fd9\u91cc\uff0c\u4e0b\u6b21\u518d\u6765\u731c\u3002", "\u5c0f\u79be");
    }
    G.locked = false;
    UI.hideNarr();
  }

  /* \u70e7\u70e4\u56f4\u5750\uff1a\u5c9b\u4e0a\u7684\u540c\u5b66\u8d70\u8fc7\u6765\uff0c\u5750\u5230\u957f\u51f3\u4e0a */
  var GRILL_SEATS = [[4.05, 7.7], [5.25, 7.7]];
  var grillParty = [];
  function gatherGrill() {
    if (grillParty.length) return;
    const list = npcs.filter((n) => n.region === "isle" && !n.film && !n.seatHold);
    list.slice(0, GRILL_SEATS.length).forEach((n, i) => {
      const s = GRILL_SEATS[i];
      const east = n.x > grillSpot.x;
      n.seatHold = { x: s[0], z: s[1], yaw: Math.PI, lift: 0.3, speed: 2.2, path: east ? [[7.0, 8.7], [s[0], 8.85]] : [[2.6, 8.9], [s[0], 8.85]] };
      grillParty.push(n);
    });
    if (grillParty.length) setTimeout(() => UI.toast(grillParty[0].name + "\uff1a\u95fb\u7740\u5c31\u597d\u9999\u3002"), 1600);
  }
  function dismissGrill() {
    grillParty.forEach((n, i) => {
      const s = GRILL_SEATS[i] || [n.x, n.z];
      n.seatHold = { x: s[0], z: 8.85, yaw: Math.PI, lift: 0, speed: 2.0, release: true, path: [[s[0], 8.85]] };
    });
    grillParty.length = 0;
  }

  async function filmAct() {
  const SEATS = I.seats || [[5.5, -1.0], [5.5, 0], [5.5, 1.0], [4.3, -0.5], [4.3, 0.5]];
  const LIFT = -0.17;
  const yuan = I.npc.yuan;
  G.locked = true;
  player.yawT = Math.atan2(6.2 - player.x, -1.6 - player.z);
  const choice = await UI.say(
    has("ticket") ? "\u5c0f\u79be\u753b\u7684\u7968\u5427\uff1f\u6211\u628a\u7247\u5b50\u62c9\u5230\u5f00\u5934\u3002" : S.flags.film ? "\u518d\u770b\u4e00\u904d\uff1f" : "\u521a\u628a\u767d\u5899\u4e0a\u7684\u5149\u907f\u5f00\u4e86\u3002\u7247\u5b50\u633a\u77ed\uff0c\u8981\u770b\u4e00\u4f1a\u513f\u5417\uff1f",
    "\u963f\u8fdc",
    ["\u5750\u4e0b\u770b\u7247", "\u665a\u70b9\u518d\u6765"]
  );
  if (choice !== 0) {
    G.locked = false;
    UI.hideNarr();
    return;
  }
  UI.hideNarr();
  /* \u843d\u5ea7 */
  const seat = SEATS[4];
  player.place("in3", seat[0], seat[1], Math.PI / 2);
  player.sit(LIFT);
  const yx = yuan.group.position.x, yz = yuan.group.position.z, yr = yuan.group.rotation.y;
  const ys = SEATS[0];
  await tween(650, (k) => {
    yuan.group.position.set(yx + (ys[0] - yx) * k, Y.f3 + Math.sin(Math.PI * k) * 0.1, yz + (ys[1] - yz) * k);
    yuan.group.rotation.y = yr + (Math.PI / 2 - yr) * k;
  });
  figureSeat(yuan, true, LIFT);
  const free = [SEATS[3], SEATS[1], SEATS[2]];
  const watchers = [];
  let wi = 0;
  for (const n of npcs) {
    if (n.region !== "in3") continue;
    const s = free[wi % free.length];
    wi++;
    n.film = { x: s[0], z: s[1], yaw: Math.PI / 2, lift: LIFT };
    watchers.push(n);
  }
  camCine(FILM_VIEW2);
  Snd.film();
  await sleep(450);
  await tween(10000, (t) => I.drawFilm(t));
  I.drawScreenIdle();
  S.flags.film = true;
  S.time = (S.time + 12) % 1440;
  S.items.ticket = false;
  writeNote("film", "\u4e09\u5c42\u653e\u6620", "\u5e55\u5e03\u4e0a\u653e\u7684\u662f\u300a\u6e56\u5fc3\u5c9b\u7684\u56db\u5b63\u300b\uff1a\u540c\u4e00\u680b\u623f\u5b50\uff0c\u540c\u4e00\u7247\u6e56\uff0c\u4ece\u6625\u5230\u51ac\u3002\u7247\u5c3e\u96ea\u843d\u6ee1\u5c4b\u6a90\uff0c\u706f\u4eae\u8d77\u6765\u3002");
  await UI.say("\u597d\u4e86\u3002\u6211\u53bb\u628a\u7a97\u8fb9\u7684\u6905\u5b50\u6446\u56de\u53bb\u3002", "\u963f\u8fdc");
  /* \u8d77\u8eab\u5f52\u4f4d */
  for (const n of watchers) {
    n.film = null;
    n.pose = "stand";
    n.state = "idle";
    n.wait = 2;
    n.hopY = 0;
  }
  figureSeat(yuan, false);
  await tween(550, (k) => {
    yuan.group.position.set(ys[0] + (6.2 - ys[0]) * k, Y.f3, ys[1] + (-1.6 - ys[1]) * k);
    yuan.group.rotation.y = Math.PI / 2 + (-Math.PI / 2 - Math.PI / 2) * k;
  });
  yuan.group.position.set(6.2, Y.f3, -1.6);
  yuan.group.rotation.y = -Math.PI / 2;
  player.stand();
  player.place("in3", 2.5, 0.2, Math.PI / 2);
  camFollow();
  G.locked = false;
  UI.hideNarr();
}
  function hs(o) {
    G.hotspots.push(o);
  }
  var rail = (id, dir) => async () => {
    if (!player.ride) await player.rideRail(id, dir);
  };
  hs({
    id: "cat",
    cls: "cat",
    aff: () => cat.name,
    region: () => cat.region,
    stand: () => {
      const d = Math.hypot(player.x - cat.x, player.z - cat.z) || 1;
      const x = cat.x + (player.x - cat.x) / d * 0.95, z = cat.z + (player.z - cat.z) / d * 0.95;
      return blocked(cat.region, x, z) ? [cat.x, cat.z] : [x, z];
    },
    pos: () => [cat.x, cat.y + 1.05, cat.z],
    label: () => "\u516B\u6761",
    show: () => Math.hypot(player.x - cat.x, player.z - cat.z) < 24 && !REGIONS[player.region].indoor || cat.region === player.region,
    act: catMenu
  });
  async function otherCatMenu(c){
    G.locked=true;
    c.yaw=Math.atan2(player.x-c.x,player.z-c.z);
    player.yawT=Math.atan2(c.x-player.x,c.z-player.z);
    Snd.meow();
    const k=await UI.say(c.line,c.name,["摸摸它",c.follow?"在这里等我":"跟我走一段","让它休息"]);
    if(k===0){
      player.pose("crouch");
      player.petSubject=c;player.act("pet",1.15);
      c.hearts(5);
      Snd.purr();
      await sleep(970);
      player.stand();
      writeNote("cat-"+c.name,c.name,c.name==="芝麻"?"西南草坡的灰脸小猫。见人走近，会抬头看一眼。":"二层平台的浅色小猫，喜欢趴在栏边。");
    }
    if(k===1){
      c.follow=!c.follow;
      UI.toast(c.follow?c.name+"在附近跟着你。":c.name+"在这里停下了。");
    }
    G.locked=false;
    UI.hideNarr();
  }
  otherCats.forEach((c,i)=>hs({
    id:"isle-cat-"+i,cls:"cat",aff:()=>c.name,region:()=>c.region,
    stand:()=>nearPoint(c,.90),pos:()=>[c.x,c.y+.94,c.z],label:()=>c.name,
    show:()=>player.region===c.region&&!player.carry,act:()=>otherCatMenu(c)
  }));
  [["dog", dog], ["duck", duck]].forEach(([id, a]) => hs({
    id,
    cls: "cat",
    aff: () => a.name,
    region: () => a.region,
    stand: () => nearPoint(a, 0.95),
    pos: () => a.labelPos(),
    label: () => a.name,
    show: () => !a.held && !player.carry && player.region === a.region,
    act: () => animalMenu(a)
  }));
  hs({
    id: "put",
    region: () => player.region,
    stand: () => [player.x, player.z],
    pos: () => [player.x, player.y + 2.15, player.z],
    label: "\u653E\u4E0B",
    show: () => !!player.carry,
    act: async () => putDown()
  });
  npcs.forEach((n) => hs({
    id: "npc-" + n.id,
    greet:topics[n.id][4],
    aff: () => n.id,
    cls: "npc",
    npc: n,
    reach: 10,
    region: () => n.region,
    stand: () => npcStand(n),
    pos: () => n.labelPos(),
    label: () => n.name,
    show: () => !player.carry && !n.seatHold && !n.film && player.region === n.region && Math.hypot(player.x - n.x, player.z - n.z) < 16,
    act: () => npcTalk(n)
  }));
  hs({
    id: "snack",
    region: () => "bank",
    stand: () => [-8.6, -36.3],
    pos: () => [-8.05, 2.2, -37.4],
    label: "\u96F6\u98DF\u7BEE",
    show: () => player.region === "bank" && S.cookies < 9,
    act: snackAct
  });
  W.rain.forEach((r) => hs({
    id: r.id,
    cls: () => "rain" + (r.done ? " ok" : ""),
    region: () => player.region,
    stand: () => [player.x, player.z],
    pos: () => r.pos,
    label: () => r.label,
    show: () => G.rain.active,
    act: async () => rainClick(r.id)
  }));
  hs({ id: "lake", region: () => "bridge", stand: () => [-5, -20], pos: () => [-5, 2.6, -20], label: "\u51ED\u680F\u770B\u6E56", show: () => player.region === "bridge", act: lookLake });
  hs({ id: "st12", region: () => "deck1", stand: () => RAILS.stair12.a.p, pos: () => [-1, Y.f1 + 2.25, -7.4], label: "\u697C\u68AF \xB7 \u4E0A\u4E8C\u5C42", show: () => player.region === "deck1", act: rail("stair12", 1) });
  hs({ id: "st12d", region: () => "deck2", stand: () => RAILS.stair12.b.p, pos: () => [5.3, Y.f2 + 1.9, -8.1], label: "\u697C\u68AF \xB7 \u4E0B\u9996\u5C42", show: () => player.region === "deck2", act: rail("stair12", -1) });
  hs({ id: "st23", region: () => "deck2", stand: () => RAILS.stair23.a.p, pos: () => [5.3, Y.f2 + 2.6, -9.4], label: "\u697C\u68AF \xB7 \u4E0A\u4E09\u5C42", show: () => player.region === "deck2", act: rail("stair23", 1) });
  hs({ id: "st23d", region: () => "deck3", stand: () => RAILS.stair23.b.p, pos: () => [-1.6, Y.f3 + 2.2, -8.6], label: "\u697C\u68AF \xB7 \u4E0B\u4E8C\u5C42", show: () => player.region === "deck3", act: rail("stair23", -1) });
  hs({ id: "stepUp", region: () => "isle", stand: () => RAILS.steps.a.p, pos: () => [-9.4, 1.9, -5.5], label: "\u8E0F\u6B65 \xB7 \u4E0A\u9996\u5C42\u5E73\u53F0", show: () => player.region === "isle", act: rail("steps", 1) });
  hs({ id: "stepDn", region: () => "deck1", stand: () => RAILS.steps.b.p, pos: () => [-8.4, Y.f1 + 2, -5.5], label: "\u8E0F\u6B65 \xB7 \u4E0B\u5230\u5C9B\u9762", show: () => player.region === "deck1", act: rail("steps", -1) });
  hs({ id: "door1", region: () => "deck1", stand: () => DOORS.in1.out, pos: () => [-5, Y.f1 + 2.75, -4.2], label: "\u8FDB\u5165\u9996\u5C42", show: () => player.region === "deck1", act: () => changeRoom("in1") });
  hs({ id: "door2", region: () => "deck2", stand: () => DOORS.in2.out, pos: () => [0, Y.f2 + 2.6, -4.2], label: "\u8FDB\u5165\u4E8C\u5C42", show: () => player.region === "deck2", act: () => changeRoom("in2") });
  hs({ id: "door3", region: () => "deck3", stand: () => DOORS.in3.out, pos: () => [0, Y.f3 + 2.6, -4.2], label: "\u8FDB\u5165\u4E09\u5C42", show: () => player.region === "deck3", act: () => changeRoom("in3") });
  hs({id:"slideA",region:()=>"deck3",stand:()=>RAILS.slideA.a.p,pos:()=>[8.68,Y.f3+1.05,slideEntryZ],label:()=>slideLabel("slideA"),show:()=>player.region==="deck3",act:()=>slideRide("slideA")});
  hs({id:"slideB",region:()=>"deck2",stand:()=>RAILS.slideB.a.p,pos:()=>[8.68,Y.f2+1.05,slideEntryZ],label:()=>slideLabel("slideB"),show:()=>player.region==="deck2",act:()=>slideRide("slideB")});
  hs({ id: "lakeBench", region: () => "isle", stand: () => [0, 7.2], pos: () => [0, 1.4, 8.25], label: "\u5750\u4E0B\u770B\u6E56", show: () => player.region === "isle", act: sitBench });
  hs({ id: "lamp", region: () => "isle", stand: () => [10.9, 3.2], pos: () => [11.4, 1.25, 3.3], label: "\u7559\u8A00\u706F", show: () => player.region === "isle", act: lampAct });
  hs({ id: "swale", region: () => "isle", stand: () => [12.2, 3.7], pos: () => [12.6, 0.75, 4.5], label: "\u770B\u770B\u6D45\u6C9F", show: () => player.region === "isle", act: lookSwale });
  hs({ id: "grass", region: () => "isle", stand: () => [-6, 6], pos: () => [-6, 0.7, 6.6], label: "\u8349\u53F6\u4E0A\u7684\u6C34\u73E0", show: () => player.region === "isle", act: lookGrass });
  hs({ id: "lie", region: () => "isle", stand: () => [-3.4, 6.4], pos: () => [-3.4, 0.6, 6.9], label: "\u5728\u8349\u5730\u4E0A\u8EBA\u4E00\u4F1A\u513F", show: () => player.region === "isle" && player.basePose === "stand", act: lieGrass });
  hs({ id: "table", region: () => "in1", stand: () => [-0.2, -0.15], pos: () => [-0.2, Y.f1 + 1.4, -1.3], label: "\u5171\u8BFB\u684C \xB7 \u7FFB\u4E66", show: () => player.region === "in1", act: tableAct });
  hs({ id:"lin",greet:"书放桌上就行。",aff:()=>"lin", region: () => "in1", stand: () => [2.4, -1.7], pos: () => [3.2, Y.f1 + 1.95, -2.4], label: "\u6797\u5B66\u59D0", show: () => player.region === "in1", act: linAct });
  hs({ id: "seat", region: () => "in1", stand: () => WINDOW_SEAT_STAND, pos: () => [-3, Y.f1 + 1.25, 3.1], label: "\u5728\u7A97\u8FB9\u5750\u4E00\u4F1A\u513F", show: () => player.region === "in1", act: seatAct });
  hs({ id: "exit1", region: () => "in1", stand: () => DOORS.in1.inn, pos: () => [-5, Y.f1 + 2.4, -3.9], label: "\u51FA\u95E8", show: () => player.region === "in1", act: () => changeRoom("deck1") });
  hs({ id:"gomoku",greet:"下不下？我刚把棋收好。",aff:()=>"he", region: () => "in2", stand: () => [-3.6, 1.8], pos: () => [-3.6, Y.f2 + 1.45, 0.4], label: "\u4E0B\u4E94\u5B50\u68CB", show: () => player.region === "in2", act: gomokuAct });
  hs({ id: "craft", region: () => "in2", stand: () => [3.6, 1.8], pos: () => [3.6, Y.f2 + 1.45, 0.4], label: "\u505A\u624B\u5DE5", show: () => player.region === "in2", act: craftAct });
  hs({ id: "shelf", region: () => "in2", stand: () => [6.7, 2.7], pos: () => [7.5, Y.f2 + 1.95, 2.7], label: "\u770B\u770B\u5C55\u793A\u67B6", show: () => player.region === "in2", act: shelfAct });
  hs({ id: "werewolf", region: () => "in2", stand: () => [2.6, -1.0], pos: () => [4.3, Y.f2 + 1.0, -2.1], label: "围观狼人杀", show: () => player.region === "in2" && !G.locked, act: werewolfAct });
  hs({ id: "drawguess", region: () => "in2", stand: () => [-2.9, 1.6], pos: () => [-5.9, Y.f2 + 1.15, 2.5], label: "围观你画我猜", show: () => player.region === "in2" && !G.locked, act: drawAct });
  hs({ id: "exit2", region: () => "in2", stand: () => DOORS.in2.inn, pos: () => [0, Y.f2 + 2.4, -3.9], label: "\u51FA\u95E8", show: () => player.region === "in2", act: () => changeRoom("deck2") });
  hs({ id: "sofaA", region: () => "in3", stand: () => [-3.2, 0.3], pos: () => [-4.4, Y.f3 + 1.3, 0.3], label: "\u5750\u5728\u8FD9\u5F20\u6C99\u53D1\u4E0A", show: () => player.region === "in3", act: () => sitSofa("A") });
  hs({ id: "sofaB", region: () => "in3", stand: () => [-1.6, 1.6], pos: () => [-1.6, Y.f3 + 1.3, 2.7], label: "\u5750\u5728\u8FD9\u5F20\u6C99\u53D1\u4E0A", show: () => player.region === "in3", act: () => sitSofa("B") });
  hs({ id: "desk", region: () => "in3", stand: () => [-6.2, -2.4], pos: () => [-7.3, Y.f3 + 1.3, -2.4], label: "\u897F\u7A97\u7684\u4E66\u684C", show: () => player.region === "in3", act: deskAct });
  hs({ id:"yuan",greet:"靠窗那边还有位子。",aff:()=>"yuan", region: () => "in3", stand: () => [3.5, -1.3], pos: () => [I.npc.yuan.group.position.x, Y.f3 + 1.95, I.npc.yuan.group.position.z], label: "\u963F\u8FDC \xB7 \u653E\u6620", show: () => player.region === "in3", act: filmAct });
  hs({ id: "cushion", region: () => "in3", stand: () => [3.5, 0.4], pos: () => [4.9, Y.f3 + 0.55, 0], label: "在蒲团上坐一会儿", show: () => player.region === "in3" && !G.locked, act: cushionAct });
  hs({ id: "exit3", region: () => "in3", stand: () => DOORS.in3.inn, pos: () => [0, Y.f3 + 2.4, -3.9], label: "\u51FA\u95E8", show: () => player.region === "in3", act: () => changeRoom("deck3") });
  $3("#oriNext").onclick = () => {
    if (G.pending.ori) G.pending.ori("next");
  };
  $3("#oriLeave").onclick = () => {
    if (G.pending.ori) G.pending.ori("leave");
  };
  document.querySelectorAll("#sunBar .bbtn").forEach((b) => {
    b.onclick = () => {
      if (G.pending.sun) G.pending.sun(b.dataset.a);
    };
  });
  document.querySelectorAll("#actBar .bbtn").forEach((b) => {
    b.onclick = () => {
      if (S.mode !== "play" || G.locked || G.busy || player.ride || player.carry) return;
      const a = b.dataset.a;
      if(player.jump)return;
      if(a==="cheer"){player.beginJump();return;}
      if (a === "sit" || a === "lie") {
        if (player.basePose === a) player.pose("stand");
        else {
          player.pose(a);
          Snd.chime(1);
        }
        return;
      }
      if (player.busyPose) player.pose("stand");
      player.act(a);
      Snd.chime(2);
    };
  });
  var RATES = [["\u6682\u505C", 0], ["\u6162", 0.06], ["\u6B63\u5E38", 0.18], ["\u5FEB", 1.2]];
  function syncEnvPanel() {
    UI.envLabel = env.label;
    const tl = $3("#todayLabel");
    if (tl && tl.textContent !== env.label) tl.textContent = env.label;
    if ($3("#envPanel").classList.contains("hide")) return;
    document.querySelectorAll("#envSeason .bbtn").forEach((b) => b.classList.toggle("on", b.dataset.id === env.seasonId));
    document.querySelectorAll("#envWeather .bbtn").forEach((b) => b.classList.toggle("on", b.dataset.id === env.weatherId));
    document.querySelectorAll("#envRate .bbtn").forEach((b) => b.classList.toggle("on", +b.dataset.rate === G.timeRate));
    const slider = $3("#envTime");
    if (document.activeElement !== slider) slider.value = Math.round(S.time);
    $3("#envClock").textContent = clockStr(S.time);
  }
  (function buildEnvPanel() {
    const mk = (box2, text, data, fn) => {
      const b = document.createElement("button");
      b.className = "bbtn";
      b.type = "button";
      b.textContent = text;
      Object.keys(data).forEach((k) => {
        b.dataset[k] = data[k];
      });
      b.onclick = () => {
        fn();
        Snd.chime(1);
        syncEnvPanel();
      };
      box2.appendChild(b);
    };
    SEASON_IDS.forEach((id) => mk($3("#envSeason"), SEASONS[id].name, { id }, () => env.setSeason(id)));
    WEATHER_IDS.forEach((id) => mk($3("#envWeather"), WEATHERS[id].name, { id }, () => env.setWeather(id)));
    RATES.forEach(([name, rate]) => mk($3("#envRate"), name, { rate }, () => {
      G.timeRate = rate;
    }));
    $3("#envTime").oninput = (e) => {
      S.time = +e.target.value;
      G.skyT = S.time;
      G.skyEase = false;
    };
    $3("#envRandom").onclick = () => {
      env.randomize();
      Snd.chime(3);
      syncEnvPanel();
      UI.toast("\u4ECA\u5929\uFF1A" + env.label);
    };
    $3("#envClose").onclick = () => $3("#envPanel").classList.add("hide");
    $3("#btnEnv").onclick = () => {
      $3("#envPanel").classList.toggle("hide");
      syncEnvPanel();
    };
    $3("#btnReroll").onclick=()=>{
      rollArrival();
      Snd.chime(3);
      syncEnvPanel();
    };
    rollArrival();
    syncEnvPanel();
  })();
  player.onPose = (name) => {
    if (name === "stand" && G.cam.mode === "cine" && !closeScenery && !G.locked) camFollow();
  };
  UI.onLabel = (id) => {
    const h = G.hotspots.filter((x) => x.id === id)[0];
    if (h) interact(h);
  };
  // 可以顺路来，也可以沿着自己的路线再回来。
  const fieldNotes = new Map();
  const places = [
    {id:"bank",name:"北岸桥头",detail:"等人、看看八条",x:-5,z:-38},
    {id:"bridge",name:"栈桥",detail:"看湖面和暮色",x:-5,z:-20},
    {id:"in1",name:"首层阅览",detail:"共读桌和南窗",x:-5,z:-2.05},
    {id:"in2",name:"二层共作",detail:"棋局、折纸与作品架",x:0,z:-2.05},
    {id:"in3",name:"三层阳光房",detail:"落日和小放映",x:0,z:-2.05},
    {id:"isle",name:"岛面环径",detail:"顺着湖岸走到浅沟",x:-10.9,z:-5.5},
    {id:"slide",region:"deck3",name:"三层滑梯入口",detail:"到入口后操作两次",x:8.65,z:slideEntryZ},
    {id:"grill",region:"isle",name:"岛南烧烤桌",detail:"选串、调味、装盘",x:4.65,z:5.92}
  ];
  const mapPanel=$3("#fieldbook");
  const arrival = new Set();
  let ambient = null;

  function writeNote(key,title,body){
    if(fieldNotes.has(key)) return;
    fieldNotes.set(key,{title,body});
    $3("#field-count").textContent=String(fieldNotes.size);
    UI.toast("随身册收录 · "+title);
  }
  function toggleField(open){
    document.body.classList.toggle("field-open",open);
    mapPanel.classList.toggle("hide",!open);
    $3("#btnField").setAttribute("aria-expanded",open);
    if(!open) return;
    $3("#envPanel").classList.add("hide");
    if (typeof toggleRel === "function") toggleRel(false);
    abortRoute();
    const routes=$3("#field-routes");
    routes.replaceChildren();
    places.forEach(place=>{
      const b=document.createElement("button"),name=document.createElement("strong"),detail=document.createElement("span");
      name.textContent=place.name;
      detail.textContent=place.detail;
      b.type="button";
      b.className=player.region===place.id ? "active" : "";
      b.append(name,detail);
      b.onclick=()=>{
        toggleField(false);
        if(player.ride) return;
        abortRoute();
        UI.toast("步行前往"+place.name+" · 按方向键可接管");
        goTo({r:place.region||place.id,x:place.x,z:place.z}).then(ok=>{
          if(!ok && !G.auto && !Object.values(keys).some(Boolean)) UI.toast("路线在这里停下，可以接着自己走。");
        });
      };
      routes.append(b);
    });
    const notes=$3("#field-notes");
    notes.replaceChildren();
    if(!fieldNotes.size) {
      const p=document.createElement("p");
      p.textContent="听到一点什么、在某处停了一会儿，都会慢慢写进这里。";
      notes.append(p);
    }
    for(const {title,body} of fieldNotes.values()){
      const entry=document.createElement("div"),name=document.createElement("strong"),line=document.createElement("p");
      name.textContent=title;
      line.textContent=body;
      entry.append(name,line);
      notes.append(entry);
    }
  }
  function ambientLine(id,text){
    const h=G.hotspots.find(h=>h.id===id);
    if(h) ambient={h,text,until:G.t+4.8};
  }
  function updateEncounter(){
    const bubble=$3("#ambient-line");
    if(S.mode!=="play"||G.locked||player.ride||!mapPanel.classList.contains("hide")) {
      bubble.classList.add("hide");
      return;
    }
    for(const h of G.hotspots) {
      if(!h.greet||arrival.has(h.id)||h.region()!==player.region) continue;
      const [x,z]=h.stand();
      if(Math.hypot(x-player.x,z-player.z)<1.72){
        arrival.add(h.id);
        ambientLine(h.id,h.greet);
        break;
      }
    }
    if(!ambient || ambient.until<G.t || ambient.h.region()!==player.region) {
      bubble.classList.add("hide");
      return;
    }
    const p=ambient.h.pos(),s=project(p[0],p[1]+.44,p[2]);
    const visible=s.z>-1 && s.z<1 && s.x>100 && s.x<innerWidth-100 && s.y>95 && s.y<innerHeight-80;
    bubble.classList.toggle("hide",!visible);
    if(visible){
      if(bubble.textContent!==ambient.text) bubble.textContent=ambient.text;
      bubble.style.left=s.x+"px";
      bubble.style.top=s.y+"px";
    }
  }
  async function returnBook(){
    if(S.flags.returned) return;
    S.flags.returned=true;
    addAffect("lin", "\u6797\u5B66\u59D0", 8);
    S.items.book=false;
    writeNote("returned","书已归还","《湖边的房子》回到首层共读桌。下次还可以从第 52 页接着翻。");
    UI.refresh();
    Snd.gain();
  }
  $3("#btnField").onclick=()=>{
    if(G.locked||G.busy||S.mode!=="play") return;
    toggleField(mapPanel.classList.contains("hide"));
  };
  $3("#field-close").onclick=()=>toggleField(false);
  $3("#btnCloser").onclick=()=>zoomBy(.82);
  $3("#btnFurther").onclick=()=>zoomBy(1.23);
  const dishes=[
    {id:"mushroom",name:"双菇串",time:3.2,color:"#cfaa77"},
    {id:"corn",name:"甜玉米",time:4.1,color:"#e9ba45"},
    {id:"chicken",name:"葱段鸡肉串",time:3.9,color:"#d79871"},
    {id:"pepper",name:"三色甜椒",time:2.7,color:"#8d9e53"},
    {id:"tofu",name:"厚切豆腐",time:3.5,color:"#e2c496"},
    {id:"shrimp",name:"带壳大虾",time:3.2,color:"#d79070"},
    {id:"sausage",name:"花刀烤肠",time:3.6,color:"#bf775b"},
    {id:"eggplant",name:"蒜香茄子",time:3.3,color:"#7f5977"},
    {id:"rice",name:"海苔饭团",time:3.8,color:"#ece1bd"}
  ];
  const grillSpot={x:4.65,z:6.58},grillStand=[4.65,5.65];
  const grill=new THREE10.Group();
  grill.position.set(grillSpot.x,0,grillSpot.z);
  scene.add(grill);
  const metal=mat("#424c49",{metalness:.42,roughness:.59});
  const chrome=mat("#b8bbb1",{metalness:.52,roughness:.36});
  const wood=mat("#ac8057");
  grill.add(box(1.47,.12,.79,metal,0,.79,0));
  for(const x of [-.71,.71]) grill.add(box(.055,.24,.79,metal,x,.86,0));
  for(const z of [-.375,.375]) grill.add(box(1.46,.24,.045,metal,0,.86,z));
  for(const x of [-.60,.60]) for(const z of [-.27,.27]){
    grill.add(cyl(.031,.047,.74,chrome,x,.39,z,10));
    grill.add(sph(.054,"#384139",x,.045,z,9,6));
  }
  for(let i=0;i<19;i++) grill.add(box(.018,.025,.77,chrome,-.66+i*.073,1.012,0));
  const embers=[];
  for(let i=0;i<28;i++){
    const m=new THREE10.MeshStandardMaterial({color:i%4?"#48362d":"#5d5144",emissive:"#da552d",emissiveIntensity:.16,roughness:.94});
    const ember=mesh(new THREE10.IcosahedronGeometry(.092,0),m,-.57+(i%7)*.188,.91,-.255+Math.floor(i/7)*.15);
    ember.scale.set(1,.62,.9);ember.rotation.y=i*1.31;
    grill.add(ember); embers.push(m);
  }
  const ceramic=mat("#e2e3ce",{roughness:.36});
  grill.add(box(.82,.065,.75,wood,1.15,.92,0));
  const plate=cyl(.252,.214,.040,ceramic,1.14,.975,.01,32);
  grill.add(plate);
  const lip=mesh(new THREE10.TorusGeometry(.231,.014,8,36),mat("#62877b"),1.14,.998,.01);
  lip.rotation.x=Math.PI/2;grill.add(lip);
  for(let i=0;i<2;i++){
    const x=1.40+i*.10;
    grill.add(cyl(.048,.049,.12,i?"#a6694b":"#bea77d",x,1.025,-.25,14));
    grill.add(cyl(.049,.05,.030,chrome,x,1.10,-.25,14));
  }
  // 灯笼将炉边操作区照亮，也让夜间仍能辨认盘里的食材。
  const lantern=new THREE10.Group();lantern.position.set(1.45,1.02,.22);
  lantern.add(cyl(.064,.077,.039,metal,0,.015,0,16));
  lantern.add(cyl(.060,.055,.15,new THREE10.MeshStandardMaterial({color:"#f6cc83",emissive:"#ffc36e",emissiveIntensity:.62,roughness:.42}),0,.102,0,16));
  lantern.add(cyl(.068,.070,.026,metal,0,.192,0,16));
  for(const x of [-.050,.050])lantern.add(box(.009,.16,.009,metal,x,.106,.034));
  const loop=mesh(new THREE10.TorusGeometry(.052,.005,6,16),chrome,0,.22,0);
  lantern.add(loop);grill.add(lantern);
  const kitchenLamp=new THREE10.PointLight("#ffe2b3",4.5,5.0,2);
  kitchenLamp.layers.enable(1);
  kitchenLamp.position.set(.67,1.70,.07);grill.add(kitchenLamp);
  const bench=new THREE10.Group();
  bench.position.set(4.65,0,7.70);
  for(let i=0;i<3;i++) bench.add(box(1.72,.085,.139,wood,0,.64,-.16+i*.16));
  for(const x of [-.66,.66]) bench.add(box(.11,.59,.36,metal,x,.31,0));
  scene.add(bench);
  OBST.isle.push(rect(3.88,6.21,6.16,6.98),rect(3.76,5.55,7.44,7.97));

  function makeSkewer(dish){
    const root=new THREE10.Group(),pieces=[],surfaces=new Map();
    const stick=cyl(.010,.013,.69,"#bc976d",0,0,.048,8);
    stick.rotation.x=Math.PI/2;
    root.add(stick);
    const flesh=c=>{
      if(!surfaces.has(c)) surfaces.set(c,new THREE10.MeshStandardMaterial({color:c,roughness:.56}));
      return surfaces.get(c);
    };
    const oval=(parent,c,x,y,z,w,h,d)=>{
      const m=sph(1,flesh(c),x,y,z,14,10);m.scale.set(w,h,d);parent.add(m);return m;
    };
    const size=dish.id==="rice"?2:3;
    for(let i=0;i<size;i++){
      const g=new THREE10.Group(),z=(i-(size-1)/2)*.159-.065;
      g.position.z=z;g.rotation.y=(i-1)*.12;
      pieces.push(g);root.add(g);
      switch(dish.id){
        case "mushroom":
          g.add(cyl(.031,.041,.092,flesh("#e6d5b6"),0,-.02,0,12));
          oval(g,i%2?"#ab805d":"#c29b70",0,.031,0,.080,.044,.072);
          for(let j=0;j<3;j++) oval(g,"#dfc6a6",(j-1)*.026,.065,.006*j,.007,.003,.014);
          break;
        case "corn":
          for(let row=0;row<3;row++) for(let j=0;j<10;j++){
            const a=j*TAU/10+row*.12;
            oval(g,(j+row)%3?"#edc451":"#f5d878",.046*Math.cos(a),.046*Math.sin(a),(row-1)*.033,.025,.024,.021);
          }break;
        case "chicken":
          oval(g,i%2?"#d5ab86":"#ce9375",0,0,0,.083,.059,.068);
          oval(g,"#d8b591",-.036,.031,.012,.039,.027,.050);
          g.add(cyl(.036,.034,.052,flesh("#aab572"),0,-.002,.073,12).rotateX(Math.PI/2));
          break;
        case "pepper":
          for(let j=0;j<4;j++){const a=j*TAU/4;
            oval(g,["#b86045","#d5a43f","#668458"][i],.038*Math.cos(a),.038*Math.sin(a),0,.042,.042,.036);}
          break;
        case "tofu":
          g.add(box(.137,.088,.115,flesh("#e0be87"),0,0,0));
          for(let j=-1;j<=1;j++) g.add(box(.008,.003,.085,flesh("#996944"),j*.038,.046,0));
          break;
        case "shrimp":
          for(let j=0;j<7;j++){
            const a=-.72+j*.40,s=.038-.0037*j;
            oval(g,j%2?"#ce8063":"#e1a389",.063*Math.cos(a)-.025,.061*Math.sin(a)-.007,0,s,s,.046);
          }
          oval(g,"#bc735a",-.039,.052,.01,.042,.014,.04);break;
        case "sausage":
          oval(g,"#bd795e",0,0,0,.050,.049,.087);
          for(let j=-1;j<=1;j++){const line=box(.054,.003,.008,flesh("#e8ae86"),0,.044,j*.030);line.rotation.y=.5;g.add(line);}
          break;
        case "eggplant":
          oval(g,"#685466",0,-.014,0,.082,.046,.064);
          oval(g,"#c9b986",0,.011,0,.077,.037,.061);
          for(let j=-1;j<=1;j++) oval(g,"#e5d9b2",j*.034,.043,j*.015,.013,.006,.009);
          break;
        case "rice":
          const outline=new THREE10.Shape();
          outline.moveTo(-.08,-.064);outline.quadraticCurveTo(-.100,-.063,-.084,-.034);
          outline.lineTo(-.017,.076);outline.quadraticCurveTo(.001,.099,.02,.076);
          outline.lineTo(.086,-.035);outline.quadraticCurveTo(.10,-.064,.074,-.064);outline.closePath();
          g.add(mesh(new THREE10.ExtrudeGeometry(outline,{depth:.076,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2}),flesh("#e8ddbb"),0,0,-.038));
          g.add(box(.066,.066,.108,flesh("#495a48"),0,-.042,0));
          break;
      }
    }
    const spices=[];
    pieces.forEach((piece,i)=>{
      for(let j=0;j<5;j++){
        const grain=oval(piece,"#624129",.044*Math.sin(i+j*2.4),.051+.002*(j%2),.040*Math.cos(j*3.2),.006,.003,.009);
        grain.visible=false;spices.push(grain);
      }
    });
    root.userData.season=(salt)=>{
      for(const grain of spices){
        grain.visible=salt!=="原味";
        grain.material=flesh(salt==="孜然"?"#a68144":"#44382e");
      }
    };
    root.userData.pieces=pieces;
    root.userData.tint=(amount)=>{
      for(const [color,m] of surfaces) m.color.set(color).lerp(new THREE10.Color("#975630"),amount*.47);
    };
    sharedFoodMaterials.add(stick.material);
    return root;
  }
  const recipesPanel=$3("#recipes"),recipeGrid=$3("#recipe-list"),grillBar=$3("#grill-bar");
  const grillStatus=$3("#grill-status"),grillMeter=$3("#grill-meter"),turnButton=$3("#grill-turn");
  const lunchbox=[],foodButton=$3("#meal-count");
  const cooking={phase:"",dish:null,model:null,at:0,salt:"原味",preview:false};
  const seasonings=["原味","孜然","黑胡椒"];
  const foodIcons=new Map();
  const sharedFoodMaterials=new Set();
  const specials=dishes.slice();
  for(let i=specials.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [specials[i],specials[j]]=[specials[j],specials[i]];
  }
  function disposeMeal(m){
    if(!m) return;
    m.removeFromParent();
    const mats=new Set();
    m.traverse(n=>{if(n.isMesh){n.geometry.dispose();if(!sharedFoodMaterials.has(n.material)) mats.add(n.material);}});
    mats.forEach(mat=>mat.dispose());
  }
  function foodThumbnails(){
    if(foodIcons.size) return;
    const studio=new THREE10.Scene();
    studio.background=new THREE10.Color("#eee4c9");
    studio.add(new THREE10.HemisphereLight("#fff7e9","#c5ac91",2.1));
    const light=new THREE10.DirectionalLight("#fff3cd",2.4);
    light.position.set(-2,4,2);studio.add(light);
    const cam=new THREE10.OrthographicCamera(-.43,.43,.235,-.235,.01,8);
    cam.position.set(.8,1.25,.60);cam.lookAt(0,0,.045);
    const thumb=new THREE10.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
    thumb.setSize(184,100,false);
    for(const d of dishes){
      const skewer=makeSkewer(d);
      skewer.rotation.y=-.46;studio.add(skewer);
      thumb.render(studio,cam);
      foodIcons.set(d.id,thumb.domElement.toDataURL());
      disposeMeal(skewer);
    }
    thumb.dispose();thumb.forceContextLoss();
  }
  function kitchenView(){
    camCine({pos:[6.70,2.16,5.91],look:[4.96,1.04,6.51],rate:5});
  }
  function showRecipes(all=false){
    foodThumbnails();
    recipesPanel.classList.remove("hide");
    $3("#recipe-more").textContent=all?"看今日菜单":"看全部九种";
    recipeGrid.replaceChildren();
    for(const d of all?dishes:specials.slice(0,5)){
      const b=document.createElement("button"),img=new Image(),name=document.createElement("span");
      img.src=foodIcons.get(d.id);img.alt="";name.textContent=d.name;
      b.append(img,name);b.onclick=()=>startGrill(d);recipeGrid.append(b);
    }
    $3("#recipe-more").onclick=()=>showRecipes(!all);
  }
  function refreshLunch(){
    foodButton.textContent="食盒 "+lunchbox.length;
    foodButton.hidden=!lunchbox.length;
  }
  function clearKitchen(){
    disposeMeal(cooking.model);
    Object.assign(cooking,{phase:"",dish:null,model:null});
    recipesPanel.classList.add("hide");grillBar.classList.add("hide");
    embers.forEach(m=>m.emissiveIntensity=.16);
    G.locked=false;camFollow();
    document.body.classList.remove("at-grill");
    dismissGrill();
  }
  function startGrill(d){
    recipesPanel.classList.add("hide");
    const m=makeSkewer(d);m.position.set(0,1.111,0);grill.add(m);
    Object.assign(cooking,{model:m,dish:d,phase:"first",at:G.t,salt:"原味"});
    grillBar.classList.remove("hide");
    $3("#seasoning").hidden=false;$3("#seasoning").textContent="调味 · 原味";
    $3("#grill-leave").textContent="收炉离开";
    turnButton.textContent="翻面";turnButton.disabled=true;
    player.act("grill",1);kitchenView();
  }
  $3("#seasoning").onclick=()=>{
    const n=(seasonings.indexOf(cooking.salt)+1)%seasonings.length;
    cooking.salt=seasonings[n];cooking.model.userData.season(cooking.salt);$3("#seasoning").textContent="调味 · "+cooking.salt;
    player.act("grill",.65);
  };
  const smoke=Array.from({length:7},(_,i)=>{
    const m=sph(1,new THREE10.MeshBasicMaterial({color:"#cbbda6",transparent:true,opacity:0,depthWrite:false}),0,0,0,9,6);
    m.visible=false;m.castShadow=false;grill.add(m);return m;
  });
  function updateGrill(){
    const hot=cooking.phase==="first"||cooking.phase==="second"||cooking.phase==="turning";
    for(let i=0;i<smoke.length;i++){
      const puff=smoke[i];puff.visible=hot;
      if(!hot) continue;
      const t=(G.t*.49+i/7)%1;
      puff.position.set(.03+.16*t+.039*Math.sin(i+t*7),1.14+t*.52,(i%3-1)*.068);
      puff.scale.setScalar(.023+.072*t);puff.material.opacity=.09*Math.sin(t*Math.PI);
    }
    kitchenLamp.intensity=1+W.nightK*8+(hot?1.2:0);
    if(!hot)return;
    const elapsed=G.t-cooking.at;
    if(cooking.phase==="turning"){
      const t=Math.min(1,elapsed/.72);
      cooking.model.rotation.z=Math.PI*smooth(t);
      cooking.model.position.y=1.111+.13*Math.sin(Math.PI*t);
      if(t===1){cooking.phase="second";cooking.at=G.t;}
      return;
    }
    const second=cooking.phase==="second";
    const p=Math.min(1,elapsed/(cooking.dish.time*(second?.72:1)));
    grillMeter.value=p;
    turnButton.disabled=p<1;
    turnButton.textContent=second?"装盘":"翻面";
    grillStatus.textContent=cooking.dish.name+" · "+(p<1?(second?"烤另一面":"第一面上色中"):(second?"可以装盘":"可以翻面"));
    cooking.model.userData.tint((second?.5:0)+p*.5);
    embers.forEach((m,i)=>m.emissiveIntensity=.47+.13*Math.sin(G.t*2+i));
  }
  async function eatPortion(portion){
    const i=lunchbox.indexOf(portion);
    if(i<0)return;
    lunchbox.splice(i,1);refreshLunch();
    G.locked=true;ambient=null;
    const f=player.f;
    const model=makeSkewer(portion.dish);
    model.userData.season(portion.salt);model.userData.tint(1);model.scale.setScalar(.84);
    scene.add(model);player.mealProp=model;
    const x=player.x,y=player.y,z=player.z,yaw=player.yaw;
    const front=new THREE10.Vector3(Math.sin(yaw),0,Math.cos(yaw));
    const side=new THREE10.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
    const pos=new THREE10.Vector3(x,y+1.68,z).addScaledVector(front,1.88).addScaledVector(side,-1.43);
    if(REGIONS[player.region].indoor){pos.x=clamp(pos.x,-7.45,7.45);pos.z=clamp(pos.z,-3.48,3.48);}
    else keepCameraOutside(pos,new THREE10.Vector3(x,y+1.15,z));
    camCine({pos:pos.toArray(),look:[x,y+1.17,z],rate:6});
    const parts=model.userData.pieces;
    player.eating=0;
    try{
      for(let bite=0;bite<parts.length;bite++){
        player.biteGap=.305-parts[bite].position.z*.84;
        await tween(660,t=>{player.eating=Math.sin(t*Math.PI);if(t>.5)parts[bite].visible=false;});
        if(bite===0) Snd.eat();
      }
    }finally{
      player.eating=null;player.mealProp=null;disposeMeal(model);G.locked=false;camFollow();
    }
    UI.toast("吃完了这串"+portion.dish.name+"。");
  }
  turnButton.onclick=async()=>{
    if(cooking.phase==="plate"){
      const portion=cooking.portion;
      clearKitchen();await eatPortion(portion);return;
    }
    if(turnButton.disabled||!cooking.dish)return;
    if(cooking.phase==="first"){
      cooking.phase="turning";cooking.at=G.t;turnButton.disabled=true;
      grillStatus.textContent="正在翻面";player.act("grill",.72);return;
    }
    if(cooking.phase!=="second")return;
    cooking.phase="serving";turnButton.disabled=true;
    $3("#seasoning").hidden=true;$3("#grill-leave").disabled=true;
    player.act("grill",.85);
    await tween(620,t=>{
      cooking.model.position.set(1.14*smooth(t),1.111+.20*Math.sin(t*Math.PI),.01*t);
      cooking.model.rotation.y=.55*smooth(t);
    });
    const portion={dish:cooking.dish,salt:cooking.salt};
    cooking.portion=portion;lunchbox.push(portion);refreshLunch();
    cooking.phase="plate";grillMeter.value=1;
    $3("#grill-leave").disabled=false;$3("#grill-leave").textContent="收进食盒";
    turnButton.disabled=false;turnButton.textContent="趁热吃";
    grillStatus.textContent=portion.salt+" · "+portion.dish.name;
    writeNote("grill","岛南烧烤桌","岛南靠水的地方有一张烤台，和驿站里的阅览桌隔着一段草坡。");
    Snd.gain();
  };
  $3("#grill-leave").onclick=()=>{
    if(cooking.phase==="plate")UI.toast("已收进食盒，可带去别处吃。");
    clearKitchen();
  };
  $3("#recipe-close").onclick=clearKitchen;
  foodButton.onclick=async()=>{
    if(!lunchbox.length||G.busy||G.locked||player.ride||S.mode!=="play")return;
    if(player.carry){UI.toast("先把怀里的小动物放到地上。");return;}
    abortRoute();toggleField(false);G.locked=true;
    const rows=lunchbox.slice(),k=await UI.say("想吃哪一串？","随身食盒",rows.map(p=>p.salt+" · "+p.dish.name).concat("合上食盒"));
    UI.hideNarr();
    if(!rows[k]){G.locked=false;return;}
    await eatPortion(rows[k]);
  };
  async function grillAct(){
    if(player.carry){UI.toast("先把小动物放到地上再开烤。");return;}
    G.locked=true;player.stand();
    player.yawT=Math.atan2(grillSpot.x-player.x,grillSpot.z-player.z);
    document.body.classList.add("at-grill");
    kitchenView();showRecipes();gatherGrill();
  }

  const rigAxis=new THREE10.Vector3(0,-1,0);
  function reachHand(arm,point){
    const direction=arm.parent.worldToLocal(point.clone()).sub(arm.position);
    const distance=clamp(direction.length(),.07,.469);
    direction.normalize();
    const pole=new THREE10.Vector3(-.52,-.65,-.30);
    pole.addScaledVector(direction,-pole.dot(direction)).normalize();
    const along=(distance*distance+.243*.243-.228*.228)/(2*distance);
    const elbow=direction.clone().multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(0,.243*.243-along*along)));
    arm.quaternion.setFromUnitVectors(rigAxis,elbow.clone().normalize());
    const forearm=direction.multiplyScalar(distance).sub(elbow).normalize().applyQuaternion(arm.quaternion.clone().invert());
    arm.joint.quaternion.setFromUnitVectors(rigAxis,forearm);
    arm.updateWorldMatrix(true,true);
  }
  const tongs=new THREE10.Group();
  for(const side of [-1,1]){
    const rail=box(.014,.017,.305,chrome,side*.021,0,-.14);
    rail.rotation.y=-side*.10;
    tongs.add(rail);
    const jaw=sph(1,chrome,side*.033,0,-.298,10,8);
    jaw.scale.set(.017,.016,.052);tongs.add(jaw);
  }
  tongs.add(box(.042,.029,.087,wood,0,0,-.003));
  scene.add(tongs);
  tongs.visible=false;
  function updateHands(){
    const f=player.f,arm=f.armR;
    if(player.action?.name==="pet"&&player.petSubject){
      const animal=player.petSubject;
      const u=player.action.t/player.action.dur;
      const near=new THREE10.Vector3(animal.x,animal.y+.53+.045*Math.cos(u*TAU*2),animal.z);
      const angle=Math.atan2(player.x-animal.x,player.z-animal.z);
      near.x+=Math.sin(angle)*.21;near.z+=Math.cos(angle)*.21;
      const current=arm.joint.localToWorld(new THREE10.Vector3(0,-.228,0));
      current.lerp(near,Math.min(1,u*5,Math.max(0,(1-u)*6)));
      reachHand(arm,current);
    }
    if(player.mealProp){
      const mouth=f.head.localToWorld(new THREE10.Vector3(-.025,-.077,.208));
      const ease=player.eating||0;
      const gap=player.biteGap||.24;
      const point=f.hip.localToWorld(new THREE10.Vector3(-.27,.99,.32));
      const toHand=new THREE10.Vector3(-.88,-.32,.34).applyAxisAngle(new THREE10.Vector3(0,1,0),player.yaw);
      point.lerp(mouth.clone().addScaledVector(toHand,gap),ease);
      reachHand(arm,point);
      const grip=arm.joint.localToWorld(new THREE10.Vector3(0,-.228,.005));
      const away=grip.clone().sub(mouth).normalize();
      const model=player.mealProp;
      model.quaternion.setFromUnitVectors(new THREE10.Vector3(0,0,1),away);
      model.position.copy(grip).addScaledVector(away,-.305);
      f.head.rotation.x+=.075*ease;
    }
    tongs.visible=["first","turning","second","serving"].includes(cooking.phase);
    if(!tongs.visible)return;
    const gripPoint=new THREE10.Vector3(player.x-.09,player.y+1.0,player.z+.36);
    if(cooking.phase==="turning")gripPoint.y+=.105*Math.sin(Math.min(1,(G.t-cooking.at)/.72)*Math.PI);
    reachHand(arm,gripPoint);
    tongs.position.copy(arm.joint.localToWorld(new THREE10.Vector3(0,-.228,.01)));
    const target=cooking.model.getWorldPosition(new THREE10.Vector3());
    tongs.quaternion.setFromUnitVectors(new THREE10.Vector3(0,0,-1),target.sub(tongs.position).normalize());
  }

  hs({id:"grill",region:()=>"isle",stand:()=>grillStand,pos:()=>[4.65,1.62,6.58],show:()=>player.region==="isle",label:"岛南烧烤桌",act:grillAct});


  function updateLabels() {
    const items = [];
    const w = window.innerWidth, h = window.innerHeight;
    if (S.mode==="play"&&!player.ride&&!cooking.phase&&!G.locked&&!player.jump) {
      G.hotspots.forEach((hsx) => {
        if (!hsx.show()) return;
        const p = hsx.pos();
        const s=project(p[0],p[1],p[2]);
        if(s.z < -1)return;
        const top=project(player.x,player.y+1.92,player.z);
        if(!G.cam.first&&Math.abs(s.x-top.x)<93 && s.y>=top.y-17 && s.y<top.y+h*.36)s.y=Math.max(49,top.y-25);
        if (s.z > 1 || s.x < -60 || s.x > w + 60 || s.y < 40 || s.y > h + 30) return;
        const distance=Math.hypot(p[0]-player.x,p[2]-player.z);
        const near=distance<(hsx.npc?4.7:4.3);
        const transit=/^(door|st[0-9]|step|slide|exit)/.test(hsx.id);
        if(!near&&!G.rain.active&&distance>(transit?11:6.4))return;
        if(!G.rain.active&&items.some(it=>Math.abs(it.x-s.x)<94&&Math.abs(it.y-s.y)<29))return;
        items.push({ id: hsx.id, text: typeof hsx.label === "function" ? hsx.label() : hsx.label, cls: typeof hsx.cls === "function" ? hsx.cls() : hsx.cls || "", x: s.x, y: s.y, dim: !near, aff: hsx.aff ? affOf(hsx.aff()) : null });
      });
    }
    UI.syncLabels(items);
  }
  function start() {
    finishScenery();
    Snd.init();
    Snd.resume();
    Snd.chime(0);
    resetState();
    S.items.blank=true;
    STAT.sta = 100; STAT.mood = 60; STAT.tired = false;
    S.pieces = 0; S.done = {}; S.sunK = 0; S.benchK = 0; S.slideK = 0;
    S.flags.piece1 = false; S.flags.mirror = false; S.flags.painted = false;
    S.flags.cellar = false; S.flags.cellarSeen = false; S.flags.restSeen = false;
    G.timeRate = S.__rate0 || G.timeRate;
    for (const k in AFF) delete AFF[k];
    for (const k in FRIEND) delete FRIEND[k];
    S.time=arrivalTime;
    setPace(false);
    fieldNotes.clear();
    arrival.clear();
    ambient=null;
    $3("#field-count").textContent="0";
    toggleField(false);
    G.skyT = S.time;
    G.skyEase = false;
    S.mode = "play";
    abortRoute();
    $3("#title").classList.add("hide");
    $3("#ending").classList.add("hide");
    $3("#vignette").className = "";
    UI.showHud(true);
    G.mode = "play";
    G.locked = false;
    G.busy = false;
    G.rain.active = false;
    W.rain.forEach((r) => {
      r.g.visible = false;
      r.done = false;
    });
    W.night.lamp = false;
    W.night.inside = 0;
    W.sparkBoost = 1;
    I.show(0);
    I.board.clear();
    I.drawScreenIdle();
    ["goBar", "oriBar", "sunBar", "benchBar", "musicBar", "actBar", "bookPanel", "shareModal"].forEach((id) => $3("#" + id).classList.add("hide"));
    player.place("bank", -5, -38, 0);
    player.stand();
    player.carry = null;
    cat.reset();
    otherCats.forEach(c=>c.reset());
    dog.reset();
    duck.reset();
    npcs.forEach((n) => n.reset());
    G.cam.yaw = Math.PI;
    G.cam.pitch = .23;
    G.cam.dist = 6.5;
    G.cam.eyeFov=68;G.cam.eyePitch=.085;
    setPointOfView(false);
    G.cam.target.set(-5, 2.35, -38);
    G.cam.look.set(-5,2.35,-38);
    camera.position.set(-5,3.84,-44.33);
    camera.lookAt(G.cam.look);
    camFollow();
    UI.refresh();
  }

  var GENDER_LOOKS = {
    boy: { coat: "#b96f50", pants: "#405767", hair: "#46362e", scarf: "#f1d1a0", pack: "#596f55", pin: true, cute: true },
    girl: { coat: "#d98a7a", pants: "#4a5a70", hair: "#4a3329", longHair: true, scarf: "#fbe3a8", pack: "#7d9a7a", pin: true, cute: true }
  };
  var chosenGender = "boy";
  function rebuildPlayerFigure(look) {
    const old = player.f;
    const g = old.group;
    const px = g.position.x, py = g.position.y, pz = g.position.z, ry = g.rotation.y;
    if (g.parent) g.parent.remove(g);
    const i = figures.indexOf(old);
    if (i >= 0) figures.splice(i, 1);
    const f = makeFigure(look);
    f.group.position.set(px, py, pz);
    f.group.rotation.y = ry;
    scene.add(f.group);
    player.f = f;
    player.look = look;
  }
  function applyGender(g) {
    chosenGender = g === "girl" ? "girl" : "boy";
    if (player.lookKey === chosenGender) return;
    rebuildPlayerFigure(GENDER_LOOKS[chosenGender]);
    player.lookKey = chosenGender;
  }
  function askGender() {
    if (FAST) {
      applyGender(window.__gender || chosenGender);
      start();
      return;
    }
    const p = $3("#genderPanel");
    if (!p) { start(); return; }
    p.querySelectorAll("[data-g]").forEach((b) => {
      b.style.borderColor = b.getAttribute("data-g") === chosenGender ? "#c98b5a" : "";
    });
    p.classList.remove("hide");
  }
  (function () {
    const p = $3("#genderPanel");
    if (!p) return;
    p.querySelectorAll("[data-g]").forEach((b) => {
      b.onclick = () => {
        applyGender(b.getAttribute("data-g"));
        p.classList.add("hide");
        start();
      };
    });
  })();

  UI.onStart = askGender;
  UI.onReset=()=>location.reload();
  UI.onLook = () => {
    abortRoute();
    G.locked = false;
    G.busy = false;
    G.mode = "play";
    player.locked = false;
    S.mode = "play";
    UI.hideNarr();
    camFollow();
  };
  player.onStep = () => Snd.step();
  player.onJump = () => Snd.jump();
  player.onRide = (r) => {
    if (r.kind === "stair") Snd.step();
  };
  player.onRideEnd = (r) => {
    if(r.kind==="slide"&&!G.cam.first)G.cam.dist=Math.max(G.cam.dist,7);
  };
  function skyTime(dt) {
    if (G.skyT === void 0 || !G.skyEase) {
      G.skyT = S.time;
      G.skyEase = false;
      return S.time;
    }
    let d = S.time - G.skyT;
    if (d > 720) d -= 1440;
    else if (d < -720) d += 1440;
    const step = 300 * dt;
    if (Math.abs(d) <= step) {
      G.skyT = S.time;
      G.skyEase = false;
    } else G.skyT = (G.skyT + Math.sign(d) * step + 1440) % 1440;
    return G.skyT;
  }
  const contactTexture=canvasTex(64,64,c=>{
    const fall=c.createRadialGradient(32,32,0,32,32,32);
    fall.addColorStop(0,"rgba(37,29,23,.82)");fall.addColorStop(.52,"rgba(34,33,31,.34)");fall.addColorStop(1,"rgba(27,24,17,0)");
    c.fillStyle=fall;c.fillRect(0,0,64,64);
  });
  const castShade=new THREE10.Mesh(new THREE10.PlaneGeometry(.63,.43),new THREE10.MeshBasicMaterial({
    map:contactTexture,transparent:true,depthWrite:false,opacity:.53,polygonOffset:true,polygonOffsetFactor:-1
  }));
  castShade.rotation.x=-Math.PI/2;
  scene.add(castShade);
  function animateDetails(dt,time){
    for(const f of figures){
      const t=time+f.offset;
      const blink=(t%4.19)/.165;
      const openness=blink<1?1-Math.sin(Math.PI*blink)*.99:1;
      for(const eye of f.eyes)eye.scale.y=openness*(eye.userData.sy||1);
    }
    for(const [id,h] of Object.entries(I.npc)){
      const floor={lin:"in1",he:"in2",yuan:"in3"}[id];
      if(player.region!==floor)continue;
      const v=h.group.position;
      const distance=Math.hypot(player.x-v.x,player.z-v.z);
      const look=angLerp(0,Math.atan2(player.x-v.x,player.z-v.z)-h.group.rotation.y,1);
      const turn=distance<3.4?clamp(look,-.67,.67):.16*Math.sin(time*.67+h.offset);
      h.head.rotation.y=angLerp(h.head.rotation.y,turn,1-Math.exp(-4*dt));
      h.head.rotation.x=.055*Math.sin(time*.98+h.offset)+(id==="he"?.13:0);
      h.chestPivot.rotation.x=.017*Math.sin(time*1.89+h.offset);
      if(id==="he"){
        h.armL.joint.rotation.x=-.58;
        h.armR.joint.rotation.x=-.64;
      }
    }
    castShade.visible=player.f.group.visible&&!player.ride&&player.basePose!=="lie"&&S.mode!=="title";
    const ground=REGIONS[player.region].y;
    castShade.position.set(player.x,ground+(player.region==="isle"?.062:.043),player.z);
    castShade.material.opacity=.58-.78*player.air;
    castShade.scale.setScalar(1+.48*player.air);
  }

  camera.position.set(Math.sin(.61)*35,9.4,-Math.cos(.61)*35);
  G.cam.look.set(7.15,3.65,-2.55);
  camera.lookAt(G.cam.look);
  var last = performance.now();
  function frame(now) {
    const dt = Math.min(.067, (now - last) / 1e3);
    last = now;
    G.t += dt;
    if (S.mode === "play" && !G.locked) S.time = (S.time + dt * G.timeRate) % 1440;
    const inp = S.mode === "play" && !G.locked && mapPanel.classList.contains("hide") ? readInput() : (readInput(), null);
    if (S.mode === "play") player.update(dt, inp, G.cam.yaw);
    cat.update(dt,G.t,player);
    otherCats.forEach(c=>c.update(dt,G.t,player));
    dog.update(dt, G.t, player);
    duck.update(dt, G.t, player);
    npcs.forEach((n) => n.update(dt, G.t, player));
    W.applySky(skyTime(dt), env);
    W.update(dt, G.t, camera);
    env.setIndoor(S.mode === "play" && !!REGIONS[player.region].indoor);
    env.update(dt, G.t, camera);
    snow.update(dt);
    sunPatch.update(dt);
    if (S.mode === "play") updateStats(dt);
    if (S.mode === "play") updateStory(dt);
    updateMood();
    updateCamera(dt);
    if (S.mode === "play") UI.setPlace(REGIONS[player.region].name);
    UI.refresh();
    updateLabels();
    updateEncounter();
    showNearby();
    updateGrill();
    updateHands();
    animateDetails(dt,G.t);
    syncEnvPanel();
    $3("#actBar").classList.toggle("hide", !(S.mode === "play" && !G.locked && !G.busy && !player.ride && !player.carry && !closeScenery && !document.body.classList.contains("reading")));
    $3("#vignette").classList.toggle("night", W.nightK > 0.6 && S.mode !== "title");
    reflectLake(camera);
    if(G.t-lastShadow>.11){
      renderer.shadowMap.needsUpdate=true;
      lastShadow=G.t;
    }
    renderer.render(scene,camera);
    requestAnimationFrame(frame);
  }
  renderer.setSize(window.innerWidth, window.innerHeight);
  W.applySky(S.time, env);
  requestAnimationFrame(frame);

  /* ================= 积雪 ================= */
  /* 扫一遍场景里朝上的顶面（屋檐、栏杆、平台、树冠、长椅……），在上面铺一层白雪。
     室内、会动的人和动物、倾斜或自定义几何体都跳过。 */
  const snowMat = new THREE10.MeshStandardMaterial({ color: "#ffffff", roughness: 0.96, metalness: 0, emissive: "#eef4fb", emissiveIntensity: 0.34, transparent: true, opacity: 0 });
  function buildSnow() {
    const skipRoots = new Set([player.f.group, dog.group, duck.group, cat.group].concat(npcs.map((n) => n.f.group), otherCats.map((c) => c.group)));
    scene.updateMatrixWorld(true);
    const bb = new THREE10.Box3(), size = new THREE10.Vector3(), top = new THREE10.Vector3();
    const boxes = [], caps = [];
    const consider = (m) => {
      if (!m.isMesh || m.isInstancedMesh || !m.visible) return;
      if (m.userData && m.userData.noSnow) return;
      const mt = m.material;
      if (!mt || Array.isArray(mt) || mt.transparent || (mt.emissiveIntensity || 0) > 0.05) return;
      const type = m.geometry.type;
      const prim = /^(Box|Cylinder|Sphere|Cone)Geometry$/.test(type);
      if (!prim && m.geometry.boundingBox && (m.geometry.boundingBox.max.y - m.geometry.boundingBox.min.y) > 1.0) return;
      const e = m.matrixWorld.elements;
      if (Math.abs(e[1]) + Math.abs(e[2]) + Math.abs(e[4]) + Math.abs(e[6]) + Math.abs(e[8]) + Math.abs(e[9]) > 0.3) return;
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      bb.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld);
      bb.getSize(size);
      if (size.x > 18 || size.z > 18 || size.y < 0.05) return;
      if (size.x * size.z < 0.1) return;
      if (size.y > 2.4 && (size.x < 0.6 || size.z < 0.6)) return;
      const g = m.geometry.boundingBox;
      top.set((g.min.x + g.max.x) / 2, g.max.y, (g.min.z + g.max.z) / 2).applyMatrix4(m.matrixWorld);
      if (top.y < -0.2 || top.y > 12) return;
      const lvI = top.y < 3.8 ? 0 : top.y < 6.55 ? 1 : 2;
      if (top.y > [1.15, 3.87, 6.59][lvI] && top.y < [3.75, 6.5, 9.3][lvI] &&
          top.x > LVX0[lvI] - 0.1 && top.x < LVX1[lvI] + 0.1 && top.z > -BZ - 0.1 && top.z < LVZ1[lvI] + 0.1) return;
      if (type === "SphereGeometry") caps.push([top.x, top.y - size.y * 0.1, top.z, size.x * 0.5, size.y * 0.3, size.z * 0.5]);
      else if (type === "ConeGeometry") caps.push([top.x, top.y - size.y * 0.16, top.z, size.x * 0.3, size.y * 0.24, size.z * 0.3]);
      else boxes.push([top.x, top.y, top.z, size.x, size.z]);
    };
    const walk = (o) => { if (skipRoots.has(o)) return; if (o.isMesh) consider(o); for (const ch of o.children) walk(ch); };
    walk(scene);
    const dummy = new THREE10.Object3D();
    // 屋檐、挑檐、外廊这些被合并过的大面，手工铺雪更稳
    const T = 0.13;
    const manual = [
      [0, Y.roof + 0.24, -5.8, 17.7, 3.1, -0.035],       // 屋顶北段实屋面（玻璃顶不落雪，只有木梁上有雪）
      [0, Y.roof + 0.18, LVZ1[2] + 0.86, 17.8, 0.98, -0.035],  // 南侧挑檐
      [-3.6, Y.roof + 1.24, -5.8, 1.24, 1.24, 0]         // 屋顶圆筒顶
    ];
    [Y.f1, Y.f2, Y.f3].forEach((y, i) => {
      const out = [0.26, 0.5, 0.62][i];
      const x0 = LVX0[i], x1 = LVX1[i], z1 = LVZ1[i];
      manual.push([(x0 + x1) / 2, y, z1 + out / 2, x1 - x0 + out * 2, out, 0]);        // 南侧挑檐
      manual.push([x1 + out / 2, y, (z1 - BZ) / 2, out, z1 + BZ, 0]);                  // 东侧
      manual.push([x0 - out / 2, y, (z1 - BZ) / 2, out, z1 + BZ, 0]);                  // 西侧
      manual.push([0, y, -5.55, 16.1, 3.0, 0]);                                        // 北侧外廊
      if (i < 2) manual.push([(x0 + x1) / 2, y + 2.3, z1 + 0.18, x1 - x0 - 0.5, 0.36, 0]);  // 窗上遮阳板
    });
    const extra = manual.map((m) => ({ x: m[0], y: m[1], z: m[2], sx: m[3], sz: m[4], rot: m[5] || 0 }));
    const nb = Math.min(boxes.length, 900);
    const slab = new THREE10.InstancedMesh(new THREE10.BoxGeometry(1, 1, 1), snowMat, Math.max(1, nb));
    for (let i = 0; i < nb; i++) {
      const b = boxes[i];
      const th = 0.05 + Math.min(0.11, b[3] * b[4] * 0.035);
      dummy.position.set(b[0], b[1] + th / 2 - 0.012, b[2]);
      dummy.scale.set(b[3] * 0.97, th, b[4] * 0.97);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix(); slab.setMatrixAt(i, dummy.matrix);
    }
    const nEx = extra.length;
    const slab2 = new THREE10.InstancedMesh(new THREE10.BoxGeometry(1, 1, 1), snowMat, Math.max(1, nEx));
    for (let i = 0; i < nEx; i++) {
      const m = extra[i];
      dummy.position.set(m.x, m.y + T / 2 - 0.01, m.z);
      dummy.scale.set(m.sx, T, m.sz);
      dummy.rotation.set(0, 0, m.rot);
      dummy.updateMatrix(); slab2.setMatrixAt(i, dummy.matrix);
    }
    dummy.rotation.set(0, 0, 0);
    slab2.castShadow = false; slab2.receiveShadow = true; slab2.visible = false; slab2.frustumCulled = false;
    scene.add(slab2);
    slab.count = nb; slab.castShadow = false; slab.receiveShadow = true; slab.visible = false; slab.frustumCulled = false;
    scene.add(slab);
    const nc = Math.min(caps.length, 700);
    const cap = new THREE10.InstancedMesh(new THREE10.SphereGeometry(1, 12, 8), snowMat, Math.max(1, nc));
    for (let i = 0; i < nc; i++) {
      const c = caps[i];
      dummy.position.set(c[0], c[1], c[2]);
      dummy.scale.set(c[3], c[4], c[5]);
      dummy.updateMatrix(); cap.setMatrixAt(i, dummy.matrix);
    }
    cap.count = nc; cap.castShadow = false; cap.receiveShadow = true; cap.visible = false; cap.frustumCulled = false;
    scene.add(cap);
    const snowApi = {
      k: 0, target: 0, boxes: boxes.length, caps: caps.length,
      update(dt) {
        this.target = env.seasonId === "winter" || env.weatherId === "snow" ? 1 : 0;
        this.k += (this.target - this.k) * (1 - Math.exp(-1.8 * dt));
        const vis = this.k > 0.02;
        slab.visible = vis; slab2.visible = vis; cap.visible = vis;
        if (vis) snowMat.opacity = Math.min(1, this.k * 1.15);
        const gk = this.k * 0.3 * (1 - 0.75 * (W.nightK || 0));
        const mats = [W.ground.isle, W.ground.bank, W.ground.ring, W.ground.hills[0], W.ground.hills[1], W.ground.reeds].concat(Object.values(W.foliage || {}));
        for (const m of mats) { if (!m || !m.emissive) continue; m.emissive.setRGB(1, 1, 1); m.emissiveIntensity = gk; }
      }
    };
    return snowApi;
  }
  const snow = buildSnow();
  /* 晴天：阳光透过南窗的窗棂落在室内地板上，随太阳方向缓缓移动 */
  function buildSunPatches() {
    const layers = [];
    [0, 1].forEach((i) => {
      const y = i === 0 ? Y.f1 : Y.f2;
      const x0 = LVX0[i], x1 = LVX1[i], z1 = LVZ1[i];
      const ops = [{ c: -6, w: 2.7, mull: 3 }, { c: -3, w: 2.7, mull: 3 }, { c: 0, w: 2.7, mull: 3 }, { c: 3, w: 2.7, mull: 3 }, { c: 6, w: 2.7, mull: 3 }];
      const W = 1024, H = 256;
      const tex = canvasTex(W, H, (g) => {
        g.clearRect(0, 0, W, H);
        const sx = W / (x1 - x0);
        ops.forEach((o) => {
          const a = (o.c - o.w / 2 - x0) * sx, w = o.w * sx;
          const mull = o.mull || 1;
          for (let k = 0; k < mull; k++) {
            const px = a + w * k / mull + 4, pw = w / mull - 8;
            const grad = g.createLinearGradient(0, 0, 0, H);
            grad.addColorStop(0, "rgba(255,241,204,0.95)");
            grad.addColorStop(1, "rgba(255,224,168,0.32)");
            g.fillStyle = grad;
            g.fillRect(px, 6, pw, H - 12);
          }
        });
      });
      const mat = new THREE10.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, blending: THREE10.AdditiveBlending, depthWrite: false, fog: false });
      const m = new THREE10.Mesh(new THREE10.PlaneGeometry(x1 - x0 - 0.6, 1), mat);
      m.rotation.set(-Math.PI / 2, 0, 0);
      m.renderOrder = 3;
      m.visible = false;
      scene.add(m);
      layers.push({ m, mat, y, z1, cx: (x0 + x1) / 2 });
      layers.refs = true;
    });
    return {
      k: 0,
      layers,
      update(dt) {
        const d = W.lightDir;
        const dim = (env.weather && env.weather.dim) || 0;
        const night = W.nightK || 0;
        const target = (1 - Math.min(1, dim * 1.7)) * (1 - night) * (d && d.y > 0.14 && d.z > 0.04 ? 1 : 0);
        const dtk = Math.min(0.1, Math.max(0, dt));
        this.k = Math.max(0, Math.min(1, this.k + (target - this.k) * (1 - Math.exp(-3 * dtk))));
        for (const L of layers) {
          if (this.k < 0.03 || !d) { L.m.visible = false; continue; }
          const t = 1.45 / d.y;
          const ox = -d.x * t, oz = -d.z * t;
          const depth = Math.min(3.6, Math.max(1.0, 2.1 / d.y * Math.hypot(d.x, d.z)));
          L.m.visible = true;
          L.m.position.set(L.cx + Math.max(-0.3, Math.min(0.3, ox * 0.5)), L.y + 0.05, L.z1 - 0.14 - Math.abs(oz) * 0.5);
          L.m.rotation.set(-Math.PI / 2, 0, Math.atan2(d.x, d.z));
          L.m.scale.set(1, depth, 1);
          L.mat.opacity = 0.8 * this.k;
        }
      }
    };
  }
  const sunPatch = buildSunPatches();
  /* 阴天室外萧瑟、室内温暖治愈 */
  const moodEl = document.querySelector("#mood"), warmEl = document.querySelector("#warm");
  function updateMood() {
    if (!moodEl || !warmEl) return;
    const indoor = S.mode === "play" && !!REGIONS[player.region].indoor;
    const dim = (env.weather && env.weather.dim) || 0;
    const bleak = indoor ? 0 : Math.min(1, dim * 1.5);
    const f = bleak > 0.03
      ? "saturate(" + (1 - 0.55 * bleak).toFixed(2) + ") brightness(" + (1 - 0.1 * bleak).toFixed(2) + ") contrast(" + (1 - 0.05 * bleak).toFixed(2) + ")"
      : "none";
    if (moodEl.dataset.f !== f) { moodEl.style.backdropFilter = f; moodEl.style.webkitBackdropFilter = f; moodEl.dataset.f = f; }
    const w = indoor ? (0.5 + 0.4 * Math.min(1, dim * 1.6)).toFixed(2) : "0";
    if (warmEl.dataset.o !== w) { warmEl.style.opacity = w; warmEl.dataset.o = w; }
  }
  /* ================= 体力、心情与好感度 ================= */
  const STAT = { sta: 100, mood: 60, tired: false };
  const AFF = {};      // 好感度：npc id / 动物名 -> 0..100
  const FRIEND = {};   // 已经成为好朋友
  function addAffect(id, name, v) {
    if (!v) return;
    const before = AFF[id] || 0;
    if (before >= 100) return;
    AFF[id] = Math.min(100, before + v);
    affPop(id, AFF[id] - before);
    if (AFF[id] >= 50 && !FRIEND[id]) {
      FRIEND[id] = true;
      UI.toast("\u4F60\u548C" + name + "\u6210\u4E86\u597D\u670B\u53CB\u3002");
      writeNote("friend-" + id, "\u597D\u670B\u53CB", "\u548C" + name + "\u6210\u4E86\u597D\u670B\u53CB\u3002");
      Snd.chime(1);
      STAT.mood = Math.min(100, STAT.mood + 10);
      const pet = [cat].concat(otherCats, [dog, duck]).filter((a) => a.name === id)[0];
      if (pet) { pet.follow = true; UI.toast(name + "\u628A\u4F60\u5F53\u670B\u53CB\u4E86\uFF0C\u4F1A\u4E00\u76F4\u8DDF\u7740\u4F60\u3002"); }
      const rc = document.querySelector("#rel-count");
      if (rc) rc.textContent = String(Object.keys(FRIEND).length);
    }
    if (relOpen) renderRel();
  }
  function affix(id) { const v = AFF[id] || 0; return v > 0 ? " \u2665" + v : ""; }
  /* 对话、围观、一起坐下都会涨好感 */
  const _writeNote = writeNote;
  writeNote = function (key, title, body) {
    const r = _writeNote(key, title, body);
    const n = npcs.filter((x) => x.id === key)[0];
    if (n) addAffect(n.id, n.name, 5);
    else if (key === "board") addAffect("he", "\u5C0F\u79BE", 6);
    else if (key === "film") addAffect("yuan", "\u963F\u8FDC", 6);
    else if (key === "werewolf" || key === "drawguess" || key === "doodle") npcs.forEach((x) => { if (x.region === "in2") addAffect(x.id, x.name, 3); });
    else if (key === "grill") npcs.forEach((x) => { if (x.seatHold) addAffect(x.id, x.name, 4); });
    return r;
  };
  [dog, duck, cat].concat(otherCats).forEach((a) => {
    const id = a.name;
    if (a.hearts) { const h = a.hearts; a.hearts = function (n) { addAffect(id, a.name, 5); return h.call(this, n); }; }
    if (a.eat) { const e = a.eat; a.eat = function () { addAffect(id, a.name, 6); return e.call(this); }; }
  });
  let lastPX = 0, lastPZ = 0, seatTick = 0, statTick = 0;
  const staBar = document.querySelector("#statSta u"), staNum = document.querySelector("#statSta em");
  const moodBar = document.querySelector("#statMood u"), moodNum = document.querySelector("#statMood em");
  const staWrap = document.querySelector("#statSta"), moodWrap = document.querySelector("#statMood");
  function updateStats(dt) {
    const sp = Math.hypot(player.x - lastPX, player.z - lastPZ) / Math.max(0.001, dt);
    lastPX = player.x; lastPZ = player.z;
    const sitting = !!player.sitTarget || player.basePose === "sit" || player.basePose === "lie";
    const indoor = !!REGIONS[player.region].indoor;
    /* 体力：走动消耗，坐下躺下恢复 */
    const moodK = STAT.mood >= 80 ? 0.75 : STAT.mood <= 25 ? 1.25 : 1;
    if (sitting) STAT.sta += 7 * dt;
    else if (sp > 2.6) STAT.sta -= 2.4 * moodK * dt;
    else if (sp > 0.3) STAT.sta -= 0.8 * moodK * dt;
    else STAT.sta += 1.6 * dt;
    if (player.air > 0.05) STAT.sta -= 2 * dt;
    STAT.sta = Math.max(0, Math.min(100, STAT.sta));
    if (STAT.sta < 8) {
      if (paceRun) setPace(false);
      jumpEdge = false;
      if (!STAT.tired) { STAT.tired = true; UI.toast("\u6709\u70B9\u7D2F\u4E86\uFF0C\u627E\u4E2A\u5730\u65B9\u5750\u4E00\u4F1A\u513F\u3002"); }
    } else if (STAT.sta > 25) STAT.tired = false;
    /* 心情：室内与晒太阳让人好起来，阴雨雪和疲惫让人低落 */
    const w = env.weather || {};
    if (!indoor && (w.rain > 0 || w.snow > 0 || w.dim > 0.4)) STAT.mood -= 0.35 * dt;
    if (indoor) STAT.mood += 0.3 * dt;
    if (sitting && player.region === "in3") STAT.mood += 0.9 * dt;
    if (STAT.sta < 15) STAT.mood -= 0.4 * dt;
    let nearFriend = false;
    npcs.forEach((n) => { if (FRIEND[n.id] && n.region === player.region && Math.hypot(n.x - player.x, n.z - player.z) < 6) nearFriend = true; });
    [cat].concat(otherCats, [dog, duck]).forEach((a) => { if (FRIEND[a.name] && a.region === player.region && Math.hypot(a.x - player.x, a.z - player.z) < 5) nearFriend = true; });
    if (nearFriend) STAT.mood += 0.25 * dt;
    STAT.mood = Math.max(0, Math.min(100, STAT.mood));
    /* 一起坐下（观影、烧烤）时慢慢涨好感 */
    seatTick += dt;
    if (seatTick > 4) {
      seatTick = 0;
      npcs.forEach((n) => {
        if (((n.seatHold && !n.seatHold.release) || n.film) && player.region === n.region) addAffect(n.id, n.name, 2);
      });
    }
    statTick += dt;
    if (statTick > 0.25) {
      statTick = 0;
      if (staBar) { staBar.style.width = STAT.sta.toFixed(0) + "%"; staNum.textContent = STAT.sta.toFixed(0); }
      if (moodBar) { moodBar.style.width = STAT.mood.toFixed(0) + "%"; moodNum.textContent = STAT.mood.toFixed(0); }
      if (staWrap) staWrap.classList.toggle("low", STAT.sta < 25);
      if (moodWrap) { moodWrap.classList.toggle("low", STAT.mood < 30); moodWrap.classList.toggle("good", STAT.mood >= 80); }
      if (relOpen && (relTick = (relTick + 1) % 2) === 0) renderRel();
    }
  }
  /* ================= 好感可视化：头顶心形条、关系面板、飘字 ================= */
  const AFF_POS = {};
  npcs.forEach((n) => { AFF_POS[n.id] = () => n.labelPos(); });
  [cat].concat(otherCats, [dog, duck]).forEach((a) => {
    AFF_POS[a.name] = () => (typeof a.labelPos === "function" ? a.labelPos() : [a.x, a.y + 0.95, a.z]);
  });
  AFF_POS.lin = () => [3.2, Y.f1 + 1.95, -2.4];
  AFF_POS.he = () => [-3.6, Y.f2 + 1.45, 0.4];
  AFF_POS.yuan = () => [I.npc.yuan.group.position.x, Y.f3 + 1.95, I.npc.yuan.group.position.z];
  function affOf(id) { return { v: AFF[id] || 0, friend: !!FRIEND[id] }; }
  const popBox = document.querySelector("#affPops");
  function affPop(id, v) {
    if (!popBox || !AFF_POS[id] || S.mode !== "play" || v <= 0) return;
    let p;
    try { p = AFF_POS[id](); } catch (e) { return; }
    if (!p) return;
    const sc = project(p[0], p[1] + 0.2, p[2]);
    if (sc.z < -1 || sc.z > 1) return;
    const el = document.createElement("div");
    el.className = "aff-pop" + (v >= 8 ? " big" : "");
    el.textContent = "\u2665 +" + Math.round(v);
    el.style.left = Math.round(sc.x) + "px";
    el.style.top = Math.round(sc.y) + "px";
    popBox.appendChild(el);
    setTimeout(() => el.remove(), 1200);
  }
  /* ---- 关系面板 ---- */
  const relPanel = document.querySelector("#relPanel"), relBtn = document.querySelector("#btnRel");
  let relOpen = false, relTick = 0;
  function relRows() {
    const rows = [];
    npcs.forEach((n) => rows.push({ id: n.id, name: n.name, group: "\u540C\u5B66", where: () => (REGIONS[n.region] ? REGIONS[n.region].name : "") }));
    rows.push({ id: "lin", name: "\u6797\u5B66\u59D0", group: "\u540C\u5B66", where: () => "\u9996\u5C42 \xB7 \u5171\u8BFB\u684C" });
    rows.push({ id: "he", name: "\u5C0F\u79BE", group: "\u540C\u5B66", where: () => "\u4E8C\u5C42 \xB7 \u684C\u6E38\u684C" });
    rows.push({ id: "yuan", name: "\u963F\u8FDC", group: "\u540C\u5B66", where: () => "\u4E09\u5C42 \xB7 \u653E\u6620" });
    [cat].concat(otherCats, [dog, duck]).forEach((a) => rows.push({ id: a.name, name: a.name, group: "\u5C0F\u52A8\u7269", where: () => (REGIONS[a.region] ? REGIONS[a.region].name : "") }));
    return rows;
  }
  function renderRel() {
    if (!relPanel) return;
    const rows = relRows();
    const fill = (group, box) => {
      if (!box) return;
      box.replaceChildren();
      rows.filter((r) => r.group === group).forEach((r) => {
        const v = AFF[r.id] || 0, fr = !!FRIEND[r.id];
        const d = document.createElement("div");
        d.className = "rel-row" + (fr ? " fr" : "");
        const nm = document.createElement("span");
        nm.textContent = r.name;
        const sm = document.createElement("small");
        sm.textContent = r.where();
        nm.appendChild(sm);
        const bar = document.createElement("b");
        const u = document.createElement("u");
        u.style.width = Math.min(100, v) + "%";
        bar.appendChild(u);
        const num = document.createElement("em");
        num.textContent = fr ? "\u597D\u53CB " + Math.round(v) : Math.round(v) + " / 50";
        d.append(nm, bar, num);
        box.appendChild(d);
      });
    };
    fill("\u540C\u5B66", relPanel.querySelector("#rel-npcs"));
    fill("\u5C0F\u52A8\u7269", relPanel.querySelector("#rel-pets"));
    const rc = document.querySelector("#rel-count");
    if (rc) rc.textContent = String(Object.keys(FRIEND).length);
  }
  function toggleRel(open) {
    relOpen = !!open;
    if (!relPanel) return;
    if (relOpen && typeof toggleField === "function") toggleField(false);
    relPanel.classList.toggle("hide", !relOpen);
    if (relBtn) relBtn.setAttribute("aria-expanded", String(relOpen));
    if (relOpen) renderRel();
  }
  if (relBtn) relBtn.onclick = () => { if (G.locked || G.busy || S.mode !== "play") return; toggleRel(!relOpen); };
  const relClose = document.querySelector("#rel-close");
  if (relClose) relClose.onclick = () => toggleRel(false);
  /* ================= 第二幕：拼图、光束、地下室与休息室 ================= */
  const CY = -3.4;
  REGIONS.cellar = { name: "\u5730\u4E0B\u5BA4", y: CY, indoor: true, inside: (x, z) => Math.abs(x) < 3.0 && Math.abs(z) < 2.0 };
  REGIONS.rest = { name: "\u4F11\u606F\u5BA4", y: CY, indoor: true, inside: (x, z) => Math.abs(x - 16) < 3.0 && Math.abs(z) < 2.0 };
  WALK_ADJ.cellar = []; WALK_ADJ.rest = [];
  OBST.cellar = [{ x: 0, z: -1.8, r: 0.5 }, { x: -1.9, z: -1.0, r: 0.5 }];
  OBST.rest = [{ x: 18.2, z: -1.3, r: 0.95 }, { x: 15.0, z: -1.6, r: 0.6 }, { x: 16.6, z: -1.75, r: 0.55 }];
  const bm = (c) => new THREE10.MeshBasicMaterial({ color: c, fog: false });
  const addB = (g, w, h, d, c, x, y, z) => { const m = new THREE10.Mesh(new THREE10.BoxGeometry(w, h, d), bm(c)); m.position.set(x, y, z); g.add(m); return m; };
  const addGlow = (g, geo, c, op, x, y, z) => {
    const m = new THREE10.Mesh(geo, new THREE10.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false, blending: THREE10.AdditiveBlending, fog: false, side: THREE10.DoubleSide }));
    m.position.set(x, y, z); g.add(m); return m;
  };
  /* ---- 地下室 ---- */
  const cellarG = new THREE10.Group();
  cellarG.position.set(0, CY, 0);
  addB(cellarG, 7, 0.1, 5, "#2b2723", 0, -0.05, 0);
  addB(cellarG, 7, 2.6, 0.12, "#3a342d", 0, 1.3, -2.5);
  addB(cellarG, 7, 2.6, 0.12, "#3a342d", 0, 1.3, 2.5);
  addB(cellarG, 0.12, 2.6, 5, "#3a342d", -3.5, 1.3, 0);
  addB(cellarG, 0.12, 2.6, 5, "#3a342d", 3.5, 1.3, 0);
  addB(cellarG, 7, 0.1, 2.1, "#24211e", 0, 2.6, -1.45);
  addB(cellarG, 7, 0.1, 2.1, "#24211e", 0, 2.6, 1.45);
  addB(cellarG, 3.1, 0.1, 0.8, "#24211e", -1.95, 2.6, 0);
  addB(cellarG, 3.1, 0.1, 0.8, "#24211e", 1.95, 2.6, 0);
  const skyWin = new THREE10.Mesh(new THREE10.PlaneGeometry(0.8, 0.8), new THREE10.MeshBasicMaterial({ color: "#d6ecff", fog: false }));
  skyWin.rotation.x = Math.PI / 2; skyWin.position.set(0, 2.78, 0); cellarG.add(skyWin);
  const shaft = addGlow(cellarG, new THREE10.CylinderGeometry(0.38, 0.8, 2.6, 20, 1, true), "#eaf4ff", 0.1, 0, 1.3, 0);
  const cellarLight = new THREE10.PointLight("#ffdcae", 6, 9, 1.6);
  cellarLight.position.set(0, CY + 2.2, 0.4); scene.add(cellarLight);
  /* 画 */
  const paintCanvas = document.createElement("canvas");
  paintCanvas.width = 512; paintCanvas.height = 360;
  const paintTex = new THREE10.CanvasTexture(paintCanvas);
  paintTex.colorSpace = THREE10.SRGBColorSpace;
  function drawPainting(done) {
    const g = paintCanvas.getContext("2d"), W = 512, H = 360;
    g.fillStyle = "#f4e7cf"; g.fillRect(0, 0, W, H);
    const sky = g.createLinearGradient(0, 0, 0, H * 0.6);
    sky.addColorStop(0, "#f6c99a"); sky.addColorStop(1, "#fbe6c8");
    g.fillStyle = sky; g.fillRect(20, 20, W - 40, H * 0.6 - 20);
    g.fillStyle = "#8fbfc9"; g.fillRect(20, H * 0.6, W - 40, H * 0.3);
    g.fillStyle = "#a9c79a"; g.beginPath(); g.ellipse(W / 2, H * 0.63, 150, 26, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#fbf3e4"; g.fillRect(W / 2 - 70, H * 0.63 - 62, 140, 56);
    g.fillStyle = "#c96f4a"; g.fillRect(W / 2 - 78, H * 0.63 - 70, 156, 10);
    g.fillStyle = "#6f9fb5"; for (let i = 0; i < 4; i++) g.fillRect(W / 2 - 60 + i * 32, H * 0.63 - 48, 22, 24);
    if (done) {
      const sun = g.createRadialGradient(W * 0.74, H * 0.3, 4, W * 0.74, H * 0.3, 74);
      sun.addColorStop(0, "rgba(255,236,170,1)"); sun.addColorStop(1, "rgba(255,200,120,0)");
      g.fillStyle = sun; g.fillRect(W * 0.45, 0, W * 0.55, H * 0.6);
      g.fillStyle = "#ffcf6a"; g.beginPath(); g.arc(W * 0.74, H * 0.3, 26, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#ffe9a8"; g.beginPath(); g.arc(W / 2 + 40, H * 0.63 - 30, 7, 0, Math.PI * 2); g.fill();
    } else {
      g.strokeStyle = "rgba(120,90,60,.4)"; g.setLineDash([6, 6]); g.lineWidth = 2;
      g.beginPath(); g.arc(W * 0.74, H * 0.3, 26, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
    }
    paintTex.needsUpdate = true;
  }
  drawPainting(false);
  const paintMesh = new THREE10.Mesh(new THREE10.PlaneGeometry(1.7, 1.2), new THREE10.MeshBasicMaterial({ map: paintTex, fog: false }));
  paintMesh.position.set(0, 1.45, -2.42); cellarG.add(paintMesh);
  addB(cellarG, 1.92, 1.42, 0.06, "#6b4a33", 0, 1.45, -2.46);
  /* 镜台与镜子 */
  addB(cellarG, 0.8, 0.7, 0.6, "#4a3f36", -1.9, 0.35, -1.0);
  const mirror = new THREE10.Group();
  mirror.add(new THREE10.Mesh(new THREE10.CircleGeometry(0.34, 28), bm("#dff1f7")));
  mirror.add(new THREE10.Mesh(new THREE10.TorusGeometry(0.35, 0.03, 8, 28), bm("#b98a5e")));
  mirror.position.set(-1.9, 1.05, -1.0); mirror.rotation.y = 0.9; mirror.visible = false;
  cellarG.add(mirror);
  const beamBetween = (a, b) => {
    const d = new THREE10.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const m = addGlow(cellarG, new THREE10.CylinderGeometry(0.05, 0.13, d.length(), 12, 1, true), "#fff1cf", 0.3, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    m.quaternion.setFromUnitVectors(new THREE10.Vector3(0, 1, 0), d.normalize());
    m.visible = false;
    return m;
  };
  const windowBeam = beamBetween([0, 2.7, 0], [-1.9, 1.05, -1.0]);
  const reflectBeam = beamBetween([-1.9, 1.05, -1.0], [0, 1.45, -2.4]);
  const doorGlow = new THREE10.Mesh(new THREE10.PlaneGeometry(1.0, 2.1), bm("#ffe2a8"));
  doorGlow.rotation.y = -Math.PI / 2; doorGlow.position.set(3.43, 1.05, 0); doorGlow.visible = false;
  cellarG.add(doorGlow);
  scene.add(cellarG);
  /* ---- 休息室 ---- */
  const restG = new THREE10.Group();
  restG.position.set(16, CY, 0);
  addB(restG, 7, 0.1, 5, "#dcc39b", 0, -0.05, 0);
  addB(restG, 7, 0.14, 0.16, "#c9a27a", 0, 0.07, -2.5);
  addB(restG, 7, 0.14, 0.16, "#c9a27a", 0, 0.07, 2.5);
  addB(restG, 0.16, 0.14, 5, "#c9a27a", -3.5, 0.07, 0);
  addB(restG, 0.16, 0.14, 5, "#c9a27a", 3.5, 0.07, 0);
  addB(restG, 2.6, 0.02, 1.5, "#d6a67c", -0.6, 0.012, 0.4);
  addB(restG, 7, 2.6, 0.12, "#f6e7cf", 0, 1.3, -2.5);
  addB(restG, 7, 2.6, 0.12, "#f6e7cf", 0, 1.3, 2.5);
  addB(restG, 0.12, 2.6, 5, "#f6e7cf", -3.5, 1.3, 0);
  addB(restG, 0.12, 2.6, 5, "#f6e7cf", 3.5, 1.3, 0);
  addB(restG, 7, 0.1, 5, "#fbf3e4", 0, 2.6, 0);
  addB(restG, 2.0, 0.45, 1.5, "#c9a27a", 2.2, 0.225, -1.3);
  addB(restG, 1.9, 0.22, 1.4, "#fbf3e4", 2.2, 0.56, -1.3);
  addB(restG, 0.5, 0.16, 1.0, "#f2c9a0", 2.8, 0.74, -1.3);
  addB(restG, 1.2, 0.06, 1.42, "#e08a4f", 1.7, 0.7, -1.3);
  addB(restG, 1.3, 0.06, 0.7, "#b98a5e", -1.0, 0.75, -1.6);
  [[-1.55, -1.9], [-0.45, -1.9], [-1.55, -1.3], [-0.45, -1.3]].forEach((p) => addB(restG, 0.07, 0.74, 0.07, "#8a6a4a", p[0], 0.37, p[1]));
  addB(restG, 0.34, 0.012, 0.24, "#fffdf6", -1.0, 0.79, -1.55);
  addB(restG, 0.5, 0.06, 0.5, "#b98a5e", -2.15, 0.45, -1.6);
  addB(restG, 0.5, 0.5, 0.06, "#b98a5e", -2.15, 0.72, -1.83);
  addB(restG, 0.9, 0.06, 0.5, "#8a6a4a", 0.6, 0.75, -1.75);
  addB(restG, 0.07, 0.74, 0.5, "#8a6a4a", 0.2, 0.37, -1.75);
  addB(restG, 0.07, 0.74, 0.5, "#8a6a4a", 1.0, 0.37, -1.75);
  addB(restG, 0.62, 0.42, 0.04, "#2b2f33", 0.6, 1.05, -1.95);
  const screen = new THREE10.Mesh(new THREE10.PlaneGeometry(0.56, 0.36), bm("#8fd0ff"));
  screen.position.set(0.6, 1.05, -1.925); screen.rotation.y = 0; restG.add(screen);
  addB(restG, 0.12, 0.012, 0.22, "#2b2f33", 1.9, 0.7, -1.0);
  addB(restG, 1.1, 0.28, 0.22, "#fbf7ee", -0.2, 2.25, -2.35);
  addB(restG, 0.9, 0.03, 0.02, "#c9c2b4", -0.2, 2.16, -2.24);
  addB(restG, 0.08, 2.1, 1.0, "#8a6a4a", -3.44, 1.05, 0);
  const restLight = new THREE10.PointLight("#ffd08a", 24, 12, 1.3);
  restLight.position.set(16, CY + 2.2, 0); scene.add(restLight);
  scene.add(restG);
  cellarG.visible = false; restG.visible = false; cellarLight.visible = false; restLight.visible = false;
  /* ---- 设施清单、拼图与光束 ---- */
  const FACILITIES = [
    { id: "board", name: "\u548C\u5C0F\u79BE\u4E0B\u4E00\u5C40\u4E94\u5B50\u68CB", pos: [-3.6, Y.f2 + 1.3, 0.4], done: () => fieldNotes.has("board") },
    { id: "craft", name: "\u6298\u4E00\u4EF6\u624B\u5DE5", pos: [3.6, Y.f2 + 1.3, 0.4], done: () => ((S.crafts && S.crafts.crane) || 0) + ((S.crafts && S.crafts.star) || 0) > 0 },
    { id: "film", name: "\u770B\u4E00\u573A\u4E09\u697C\u653E\u6620", pos: [6.2, Y.f3 + 1.7, -1.6], done: () => !!S.flags.film },
    { id: "sun", name: "\u5728\u9633\u5149\u623F\u5750\u4E0B\u6652\u592A\u9633", pos: [-4.4, Y.f3 + 1.3, 0.3], done: () => (S.sunK || 0) > 1.5 },
    { id: "slide", name: "\u6ED1\u4E00\u6B21\u65CB\u8F6C\u6ED1\u68AF", pos: [8.68, Y.f3 + 1.1, -5.6], done: () => !!S.flags.slide },
    { id: "bench", name: "\u5728\u6E56\u8FB9\u957F\u6905\u5750\u5750", pos: [0, 1.4, 8.25], done: () => (S.benchK || 0) > 1.5 },
    { id: "grill", name: "\u5728\u5C9B\u5357\u70E4\u70E4\u684C\u70E4\u4E00\u4E32", pos: [4.65, 1.6, 6.58], done: () => fieldNotes.has("grill") },
    { id: "float", name: "\u628A\u6298\u597D\u7684\u7EB8\u653E\u8FDB\u6D45\u6C9F", pos: [12.6, 0.8, 4.5], done: () => !!S.flags.float }
  ];
  const LAMP_POS = [11.4, 1.25, 3.3];
  function facilitiesLeft() { return FACILITIES.filter((f) => !S.done[f.id]).length; }
  function allFacilitiesDone() { return facilitiesLeft() === 0; }
  function nextTarget() {
    if (!S.flags.returned) return null;
    for (const f of FACILITIES) if (!S.done[f.id]) return f;
    return { id: "lamp", name: "\u6D45\u6C9F\u8FB9\u7684\u7559\u8A00\u706F", pos: LAMP_POS };
  }
  function givePiece(text) {
    S.pieces = (S.pieces || 0) + 1;
    UI.toast("\u83B7\u5F97\u4E00\u5757\u62FC\u56FE" + (text ? " \xB7 " + text : ""));
    Snd.gain();
  }
  const guideBeam = addGlow(scene, new THREE10.CylinderGeometry(0.26, 0.6, 7, 24, 1, true), "#fff0c8", 0.1, 0, 0, 0);
  guideBeam.material.depthTest = false;
  guideBeam.renderOrder = 6; guideBeam.visible = false;
  let beamT = 0, storyTick = 0;
  function updateStory(dt) {
    cellarG.visible = player.region === "cellar"; restG.visible = player.region === "rest";
    cellarLight.visible = cellarG.visible; restLight.visible = restG.visible;
    if (S.flags.returned && !S.flags.piece1) { S.flags.piece1 = true; givePiece("\u4E0A\u9762\u5199\u7740\uFF1A\u6E38\u620F\u5F00\u59CB\u4E86"); }
    if (player.region === "in3" && player.sitTarget) S.sunK = (S.sunK || 0) + dt;
    if (player.region === "isle" && player.sitTarget && player.z > 7.2) S.benchK = (S.benchK || 0) + dt;
    storyTick += dt;
    if (storyTick > 0.6) {
      storyTick = 0;
      for (const f of FACILITIES) {
        if (!S.done[f.id] && f.done()) {
          S.done[f.id] = true;
          givePiece(f.name);
          STAT.mood = Math.min(100, STAT.mood + 6);
        }
      }
    }
    const t = nextTarget();
    if (!t || S.flags.cellar) { guideBeam.visible = false; return; }
    guideBeam.visible = true;
    guideBeam.position.set(t.pos[0], t.pos[1] + 3.1, t.pos[2]);
    beamT += dt;
    guideBeam.material.opacity = 0.11 + 0.05 * Math.sin(beamT * 1.6);
    guideBeam.rotation.y += dt * 0.3;
  }
  /* ---- 流程 ---- */
  const CELLAR_VIEW = { pos: [2.9, CY + 2.5, 2.3], look: [-1.0, CY + 1.2, -1.8] };
  const REST_VIEW = { pos: [13.2, CY + 2.45, 2.3], look: [17.0, CY + 0.7, -0.9] };
  async function toCellar() {
    G.locked = true; UI.hideNarr();
    UI.fade(true); await sleep(700);
    if (S.__rate0 === undefined) S.__rate0 = G.timeRate;
    G.timeRate = 0;
    S.flags.cellar = true;
    player.place("cellar", 0.8, 0.6, Math.PI);
    camCine(CELLAR_VIEW); G.cam.cut = true;
    UI.fade(false);
    if (!S.flags.cellarSeen) {
      S.flags.cellarSeen = true;
      await UI.say("\u2026\u2026\u8FD9\u662F\u54EA\u91CC\uFF1F", "\u65C1\u767D");
      await UI.say("\u6CA1\u6709\u697C\u68AF\uFF0C\u4E5F\u6CA1\u6709\u95E8\u3002\u53EA\u6709\u5934\u9876\u7684\u5C0F\u7A97\u900F\u4E0B\u4E00\u70B9\u5149\u3002", "\u65C1\u767D");
      await UI.say("\u6B63\u4E2D\u7684\u5899\u4E0A\u6302\u7740\u4E00\u5E45\u6CA1\u753B\u5B8C\u7684\u753B\u3002", "\u65C1\u767D");
    }
    G.locked = false; UI.hideNarr();
  }
  async function paintingAct() {
    G.locked = true;
    camCine({ pos: [0, CY + 1.55, -0.5], look: [0, CY + 1.45, -2.4] });
    await UI.say(S.flags.painted ? "\u753B\u5B8C\u4E86\uFF1A\u592A\u9633\u843D\u5728\u6E56\u4E0A\uFF0C\u7A97\u91CC\u4EAE\u8D77\u4E00\u76CF\u706F\u3002" : "\u4E00\u5E45\u6CA1\u753B\u5B8C\u7684\u753B\u3002\u5C9B\u3001\u623F\u5B50\u3001\u6E56\u90FD\u5728\uFF0C\u53EA\u5DEE\u6700\u540E\u4E00\u7B14\u2014\u2014\u592A\u9633\uFF0C\u548C\u7A97\u91CC\u7684\u4E00\u76CF\u706F\u3002", "\u65C1\u767D");
    camCine(CELLAR_VIEW);
    G.locked = false; UI.hideNarr();
  }
  async function mirrorAct() {
    G.locked = true;
    if (!S.flags.mirror) {
      await UI.say("\u628A\u4E00\u8DEF\u6512\u4E0B\u7684\u62FC\u56FE\u644A\u5728\u5730\u4E0A\u3002", "\u65C1\u767D");
      await UI.say("\u4E00\u5757\u3001\u4E24\u5757\u2026\u2026\u8FB9\u7F18\u5BF9\u4E0A\u4E86\u3002\u5B83\u4EEC\u5408\u5728\u4E00\u8D77\uFF0C\u662F\u4E00\u9762\u955C\u5B50\u3002", "\u65C1\u767D");
      S.flags.mirror = true;
      mirror.visible = true;
      Snd.gain();
      UI.toast("\u62FC\u56FE\u5408\u6210\u4E86\u4E00\u9762\u955C\u5B50");
    } else {
      await UI.say("\u628A\u955C\u5B50\u67B6\u5728\u53F0\u5B50\u4E0A\uFF0C\u5BF9\u51C6\u5934\u9876\u90A3\u6247\u5C0F\u7A97\u3002", "\u65C1\u767D");
      windowBeam.visible = true; reflectBeam.visible = true;
      Snd.chime(1);
      await sleep(900);
      camCine({ pos: [0, CY + 1.55, -0.5], look: [0, CY + 1.45, -2.4] });
      await sleep(700);
      drawPainting(true);
      S.flags.painted = true;
      doorGlow.visible = true;
      Snd.lamp();
      await UI.say("\u5149\u4ECE\u7A97\u91CC\u843D\u4E0B\u6765\uFF0C\u649E\u5728\u955C\u5B50\u4E0A\uFF0C\u53C8\u8DF3\u5230\u753B\u4E0A\u3002", "\u65C1\u767D");
      await UI.say("\u6700\u540E\u4E00\u7B14\u843D\u4E0B\u4E86\uFF1A\u592A\u9633\uFF0C\u548C\u7A97\u91CC\u7684\u4E00\u76CF\u706F\u3002", "\u65C1\u767D");
      await UI.say("\u753B\u65C1\u8FB9\u7684\u5899\u4EAE\u4E86\u8D77\u6765\uFF0C\u50CF\u4E00\u6247\u95E8\u3002", "\u65C1\u767D");
      camCine(CELLAR_VIEW);
    }
    G.locked = false; UI.hideNarr();
  }
  async function toRest() {
    G.locked = true; UI.hideNarr();
    UI.fade(true); await sleep(700);
    player.place("rest", 16.6, 0.6, Math.PI);
    camCine(REST_VIEW); G.cam.cut = true;
    UI.fade(false);
    if (!S.flags.restSeen) {
      S.flags.restSeen = true;
      await UI.say("\u623F\u95F4\u91CC\u6696\u6696\u7684\uFF0C\u7A7A\u8C03\u55E7\u55E7\u5730\u8F6C\u3002\u65F6\u95F4\u5728\u8FD9\u91CC\u4E0D\u4F1A\u6D41\u901D\u3002", "\u65C1\u767D");
      await UI.say("\u684C\u5B50\u4E0A\u6709\u4E00\u5F20\u7EB8\u6761\u3002", "\u65C1\u767D");
    }
    G.locked = false; UI.hideNarr();
  }
  const NOTE_TEXT2 = "\u5982\u679C\u4F60\u5728 hust \u7684\u6821\u56ED\u91CC\u8D70\u5F97\u592A\u5FEB\u592A\u7D2F\uFF0C\u5C31\u5728\u8FD9\u4F11\u606F\u4E00\u4F1A\u513F\u5427\uFF0C\u8FD9\u91CC\u6CA1\u6709\u4F5C\u4E1A\uFF0C\u6CA1\u6709\u8BFE\u7A0B\uFF0C\u4E5F\u6CA1\u6709\u7EE9\u70B9\u7B49\u5404\u79CD\u538B\u529B\uFF0C\u65F6\u95F4\u4E5F\u4E0D\u4F1A\u6D41\u901D\u3002";
  async function noteAct() {
    G.locked = true;
    camCine({ pos: [15.6, CY + 1.35, -0.4], look: [15.0, CY + 0.8, -1.55] });
    await UI.say(NOTE_TEXT2, "\u7EB8\u6761");
    camCine(REST_VIEW);
    G.locked = false; UI.hideNarr();
  }
  async function bedAct() {
    G.locked = true;
    player.place("rest", 17.0, -0.6, Math.PI / 2);
    player.pose("lie");
    await UI.say("\u88AB\u5B50\u5F88\u8F6F\u3002\u4F60\u8EBA\u4E0B\u6765\uFF0C\u4EC0\u4E48\u90FD\u4E0D\u60F3\u3002", "\u65C1\u767D");
    STAT.sta = 100; STAT.mood = Math.min(100, STAT.mood + 12);
    await UI.say("\u4F53\u529B\u56DE\u6765\u4E86\uFF0C\u5FC3\u60C5\u4E5F\u597D\u591A\u4E86\u3002", "\u65C1\u767D");
    player.pose("stand");
    G.locked = false; UI.hideNarr();
  }
  async function playAct(kind) {
    G.locked = true;
    if (kind === "phone") {
      player.place("rest", 17.0, -0.3, 0);
      await UI.say("\u4F60\u9760\u5728\u5E8A\u5934\uFF0C\u968F\u624B\u5237\u4E86\u4E00\u4F1A\u513F\u624B\u673A\u3002\u6CA1\u6709\u6D88\u606F\uFF0C\u6CA1\u6709\u622A\u6B62\u65F6\u95F4\u3002", "\u65C1\u767D");
    } else {
      player.place("rest", 16.6, -0.9, 0);
      await UI.say("\u7535\u8111\u5F00\u7740\uFF0C\u5C4F\u5E55\u4E0A\u662F\u4E00\u4E2A\u4E0D\u9700\u8981\u8D62\u7684\u6E38\u620F\u3002\u4F60\u73A9\u4E86\u4E00\u4F1A\u513F\u3002", "\u65C1\u767D");
    }
    STAT.mood = Math.min(100, STAT.mood + 8);
    G.locked = false; UI.hideNarr();
  }
  function moodAct() {
    return new Promise((resolve) => {
      const p = document.querySelector("#moodPanel");
      const r = document.querySelector("#moodRange"), v = document.querySelector("#moodVal");
      r.value = Math.round(STAT.mood); v.textContent = r.value;
      r.oninput = () => { v.textContent = r.value; };
      p.classList.remove("hide");
      document.querySelector("#moodOk").onclick = async () => {
        const val = +r.value;
        p.classList.add("hide");
        STAT.mood = val;
        if (val >= 80) await backToReality();
        else UI.toast("\u8FD8\u5DEE\u4E00\u70B9\u3002\u518D\u5F85\u4E00\u4F1A\u513F\uFF0C\u505A\u70B9\u8BA9\u81EA\u5DF1\u8212\u670D\u7684\u4E8B\u5427\u3002");
        resolve();
      };
    });
  }
  async function backToReality() {
    G.locked = true; UI.hideNarr();
    UI.fade(true); await sleep(800);
    S.mode = "ending";
    const eggs = [];
    if (S.flags.returned) eggs.push("\u4F60\u628A\u4E66\u8FD8\u4E86\uFF0C\u628A\u5C9B\u4E0A\u6CA1\u8D70\u5B8C\u7684\u5730\u65B9\u90FD\u8D70\u4E86\u4E00\u904D\u3002");
    if (S.flags.painted) eggs.push("\u5730\u4E0B\u5BA4\u91CC\u90A3\u5E45\u753B\uFF0C\u662F\u4F60\u8865\u5B8C\u7684\u3002");
    if (S.flags.restSeen) eggs.push("\u4F60\u5728\u90A3\u4E2A\u6CA1\u6709\u65F6\u95F4\u7684\u623F\u95F4\u91CC\u5F85\u4E86\u4E00\u4F1A\u513F\u3002");
    UI.fade(false);
    UI.ending("\u4F60\u56DE\u5230\u4E86\u73B0\u5B9E\u4E16\u754C\u3002\u7A97\u5916\u7684\u6E56\u8FD8\u5728\uFF0C\u6865\u8FD8\u5728\uFF0C\u5C9B\u4E0A\u90A3\u680B\u623F\u5B50\u8FD8\u4EAE\u7740\u706F\u3002", eggs, "\u56DE\u5230\u73B0\u5B9E", "\u6E56\u5FC3\u5C9B");
    G.locked = false;
  }
  hs({ id: "painting", region: () => "cellar", stand: () => [0, -1.1], pos: () => [0, CY + 1.45, -2.3], label: () => S.flags.painted ? "\u753B\u5B8C\u4E86" : "\u672A\u5B8C\u6210\u7684\u753B", show: () => player.region === "cellar", act: paintingAct });
  hs({ id: "mirror", region: () => "cellar", stand: () => [-1.5, -0.2], pos: () => [-1.9, CY + 1.05, -1.0], label: () => S.flags.mirror ? "\u628A\u955C\u5B50\u8F6C\u5411\u90A3\u5E45\u753B" : "\u628A\u62FC\u56FE\u62FC\u8D77\u6765", show: () => player.region === "cellar" && !S.flags.painted, act: mirrorAct });
  hs({ id: "cellarDoor", region: () => "cellar", stand: () => [2.5, 0], pos: () => [3.35, CY + 1.05, 0], label: "\u63A8\u5F00\u90A3\u6247\u95E8", show: () => player.region === "cellar" && !!S.flags.painted, act: toRest });
  hs({ id: "restNote", region: () => "rest", stand: () => [15.0, -0.75], pos: () => [15.0, CY + 0.85, -1.55], label: "\u684C\u4E0A\u7684\u7EB8\u6761", show: () => player.region === "rest", act: noteAct });
  hs({ id: "restBed", region: () => "rest", stand: () => [17.2, -0.4], pos: () => [18.2, CY + 0.85, -1.3], label: "\u8EBA\u4E0B\u4F11\u606F", show: () => player.region === "rest", act: bedAct });
  hs({ id: "restPhone", region: () => "rest", stand: () => [17.0, -0.2], pos: () => [17.9, CY + 0.75, -1.0], label: "\u73A9\u624B\u673A", show: () => player.region === "rest", act: () => playAct("phone") });
  hs({ id: "restPc", region: () => "rest", stand: () => [16.6, -0.9], pos: () => [16.6, CY + 1.05, -1.9], label: "\u73A9\u7535\u8111", show: () => player.region === "rest", act: () => playAct("pc") });
  hs({ id: "restMood", region: () => "rest", stand: () => [16.0, -0.95], pos: () => [16.0, CY + 1.75, -2.35], label: "\u5199\u4E0B\u73B0\u5728\u7684\u5FC3\u60C5", show: () => player.region === "rest", act: moodAct });
  /* ================= 自检接口 ================= */
  window.__game = {
    get state() {
      return {
        mode: S.mode, time: Math.round(S.time), region: player.region,
        x: +player.x.toFixed(2), z: +player.z.toFixed(2), y: +player.y.toFixed(2),
        items: Object.keys(S.items).filter((k) => S.items[k]), flags: Object.assign({}, S.flags),
        crafts: Object.assign({}, S.crafts), locked: G.locked, busy: G.busy, gmode: G.mode,
        marks: G.marks.length, riding: !!player.ride, sit: player.sitTarget, pose: player.basePose,
        carry: player.carry ? player.carry.name : null,
        env: { season: env.seasonId, weather: env.weatherId, rate: G.timeRate, night: +(W.nightK || 0).toFixed(2), day: +(W.dayness || 0).toFixed(2) },
        npcs: npcs.map((n) => ({ id: n.id, name: n.name, region: n.region, state: n.state, pose: n.pose, x: +n.x.toFixed(2), z: +n.z.toFixed(2) })),
        animals: [dog, duck].map((a) => ({ name: a.name, kind: a.kind, region: a.region, x: +a.x.toFixed(2), z: +a.z.toFixed(2), held: !!a.held, follow: !!a.follow })),
        cats: [cat].concat(otherCats).map((c) => ({ name: c.name, region: c.region, x: +c.x.toFixed(2), z: +c.z.toFixed(2), follow: !!c.follow })),
        notes: [...fieldNotes.keys()], meals: lunchbox.length,
        look: player.lookKey || null
      };
    },
    start() { UI.onStart(); },
    setGender(g) { applyGender(g); },
    get stats() { return { sta: +STAT.sta.toFixed(1), mood: +STAT.mood.toFixed(1) }; },
    get story() { return { pieces: S.pieces || 0, done: Object.assign({}, S.done), left: facilitiesLeft(), target: (nextTarget() || {}).id || null, stage: S.flags.cellar ? (S.flags.restSeen ? "rest" : "cellar") : "isle" }; },
    markFacility(id) { if (!S.done[id]) { S.done[id] = true; S.pieces = (S.pieces || 0) + 1; } },
    toggleRel(open) { toggleRel(open); },
    get friends() { return Object.keys(FRIEND); },
    get relOpen() { return relOpen; },
    setFlag(k, v) { S.flags[k] = v; },
    get flags() { return Object.assign({}, S.flags); },
    get beam() { return { visible: guideBeam.visible, x: +guideBeam.position.x.toFixed(2), y: +guideBeam.position.y.toFixed(2), z: +guideBeam.position.z.toFixed(2), op: +guideBeam.material.opacity.toFixed(3) }; },
    get secret() { return { cellar: cellarG.visible, rest: restG.visible, mirror: mirror.visible, beams: windowBeam.visible && reflectBeam.visible, door: doorGlow.visible }; },
    toCellar() { return toCellar(); },
    toRest() { return toRest(); },
    get affect() { return Object.assign({}, AFF); },
    addAffect(id, name, v) { addAffect(id, name, v); },
    setMood(v) { STAT.mood = v; },
    get sunPatch() { return sunPatch; },
    goTo(region, x, z, yaw) { player.place(region, x, z, yaw); },
    cine(v) { camCine(v); G.cam.cut = true; },
    snap() { G.cam.cut = true; },
    camFollow() { camFollow(); },
    pose(name) { player.pose(name); },
    act(name, dur) { return player.act(name, dur); },
    hold(name) { pickUp(name === "duck" ? duck : dog); },
    release() { putDown(); },
    setTime(m) { S.time = m; G.skyT = m; G.skyEase = false; },
    setEnv(s, w) { env.set(s, w, true); syncEnvPanel(); },
    hotspots() { return G.hotspots.filter((h) => h.show()).map((h) => h.id); },
    interact(id) {
      const h = G.hotspots.filter((x) => x.id === id)[0];
      if (!h) return Promise.reject(new Error("no hotspot " + id));
      return interact(h);
    },
    choose(text) { window.__choices = window.__choices || []; window.__choices.push(text); },
    get guessNow() { return guessNow; },
    guess(i) { if (G.pending.guess) { const r = G.pending.guess; G.pending.guess = null; r(i); } },
    board(i, j) { if (G.pending.board) G.pending.board({ i, j }); },
    bar(key, action) { if (G.pending[key]) G.pending[key](action); },
    labels() { return Object.keys(UI._lb); },
    get gomoku() { return G.gomoku || null; },
    snow,
    W, I, scene, renderer, camera, player, cat, otherCats, dog, duck, npcs, UI, G, S, env, REGIONS, blocked
  };
})();
