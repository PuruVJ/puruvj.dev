// @ts-nocheck
import {flushSync} from 'svelte';
// counts real timers, per version
const S=(...a)=>native_set(...a),C=(...a)=>native_clear(...a);const native_set=globalThis.setInterval.bind(globalThis),native_clear=globalThis.clearInterval.bind(globalThis);
export function rig(Interval,kind,onTick){const live=new Set();let made=0,speed=$state(1000),iv,own=false;
 const wrap=f=>{const s=window.setInterval,c=window.clearInterval;window.setInterval=(fn,d)=>{const id=S(fn,d);live.add(id);made++;return id};window.clearInterval=id=>{live.delete(id);C(id)};try{return f()}finally{window.setInterval=s;window.clearInterval=c}};
 const cls=wrap;let stop;wrap(()=>{stop=$effect.root(()=>{if(kind==='effect'){iv=new Interval(speed,()=>onTick());}else if(kind==='effectfn'){iv=new Interval(()=>speed,()=>onTick())}else{iv=new Interval(kind==='step1'?speed:()=>speed);let first=true;$effect(()=>{wrap(()=>iv.current);if(first)first=false;else onTick()})}});flushSync()});
 return{get live(){return live.size},get made(){return made},set(v){wrap(()=>{speed=v;flushSync()})},fix(v){wrap(()=>{iv.duration=v;flushSync()})},stop(){wrap(()=>{stop();flushSync()})},kill(){for(const i of live)C(i);live.clear()}}}
