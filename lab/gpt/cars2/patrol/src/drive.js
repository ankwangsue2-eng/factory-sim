// EV6 parking clip. World metres, seconds, +Z nose, +Y up.
// The centre of the rear axle follows the curve. A positive steering angle
// turns the front wheels towards local +X. Distance is signed rear-axle travel.
var parkingPose = (function () {
  'use strict';
  const wheelbase = FIT.wb, offset = -FIT.rearZ;
  const startX = -3.45, tangentZ = 1.63, radius = 4.20, ease = 1.95;
  const quarter = Math.PI * .5, arc = radius * quarter + ease;
  const endTime = 11.25, approachTime = 3.8, reverseTime = 4.45;
  const n = 512, step = arc / n;
  const X = new Float64Array(n+1), Z = new Float64Array(n+1);
  // Integral of smoothstep. Both ends of the turn join a straight segment
  // with zero curvature and zero curvature derivative.
  function integral(q) { return q*q*q * (1 - .5*q); }
  function heading(s) {
    const u = Math.min(s, arc-s);
    const h = (ease * integral(Math.min(1, u/ease)) + Math.max(0, u-ease)) / radius;
    return s > arc*.5 ? quarter - h : h;
  }
  Z[0] = tangentZ;
  for (let i=0; i<n; i++) {
    const a = heading(step*i), m = heading(step*(i+.5)), b = heading(step*(i+1));
    X[i+1] = X[i] + step*(Math.sin(a)+4*Math.sin(m)+Math.sin(b))/6;
    Z[i+1] = Z[i] + step*(Math.cos(a)+4*Math.cos(m)+Math.cos(b))/6;
  }
  const approach = X[n]+offset-startX, reverse = arc+tangentZ+offset;
  function progress(t, duration, rise, fall) {
    if (t <= 0) return 0;
    if (t >= duration) return 1;
    const d = duration - (rise + fall)*.5;
    if (t < rise) return rise*integral(t/rise)/d;
    if (t > duration-fall) return 1-fall*integral((duration-t)/fall)/d;
    return (t-rise*.5)/d;
  }
  return function parkingPose(t) {
    if (t<0) {const distance=t*approach/(approachTime-.95);return {x:startX+distance,z:Z[n],yaw:quarter,steer:0,distance}}
    if (t <= reverseTime) {
      const distance = approach * progress(t,approachTime,0,1.90);
      return { x:startX+distance, z:Z[n], yaw:quarter, steer:0, distance };
    }
    if (t >= endTime)
      return { x:0, z:0, yaw:0, steer:0, distance:approach-reverse };
    const backwards = reverse * progress(t-reverseTime,endTime-reverseTime,1.50,1.90);
    const distance = approach-backwards, s = arc-backwards;
    if (s <= 0)
      return { x:0, z:reverse-backwards, yaw:0, steer:0, distance };
    const q = Math.min(1, s/ease, (arc-s)/ease);
    const yaw = heading(s), steer = Math.atan(wheelbase*q*q*(3-2*q)/radius);
    // Integrate the remaining fraction of a sample to avoid interpolation
    // jitter at low speed. Independent of video frame rate and seek order.
    const i = Math.min(n-1, Math.floor(s/step)), u = i*step, k = (s-u)/6;
    const a = heading(u), m = heading((u+s)*.5);
    const x = X[i] + k*(Math.sin(a)+4*Math.sin(m)+Math.sin(yaw)) + offset*Math.sin(yaw);
    const z = Z[i] + k*(Math.cos(a)+4*Math.cos(m)+Math.cos(yaw)) + offset*Math.cos(yaw);
    return { x,z,yaw,steer,distance };
  };
})();
