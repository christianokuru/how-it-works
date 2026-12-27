/**
 * What the graphics chip draws. Colours: blue adds, red takes away, gold is what you are following.
 *
 * Signals travel in "steps": 0 is the picture, 1 is layer 1, 2 is layer 2 and 3 is the answers.
 */
const shared = /* glsl */ `
  uniform float uTime;        // seconds, for the crackle
  uniform float uFront;       // how far up the signal has got, in steps
  uniform float uTrickle;     // 1 keeps small signals running after the first one
  uniform float uCounted;     // inputs added up so far, or -1 when not counting
  uniform float uOpen;        // 1 cuts the entered neuron open
  uniform float uNeutral;     // 1 hides blue and red, before they are explained
  uniform float uShowWeights; // 1 colours the connections by their weight
  uniform float uReturn;      // how far down a correction has got, in steps

  /** A pulse with a sharp front and a fading tail. */
  float pulse(float behind, float fade) {
    return behind < 0. ? 0. : smoothstep(0., .05, behind) * exp(-behind * fade);
  }

  float random(float seed) {
    return fract(sin(seed) * 43758.5453);
  }
`

export const wireVertex = /* glsl */ `
  ${shared}
  attribute vec3 aStart, aEnd;
  attribute vec3 aWire;       // seed, step it starts from, order among its neuron's inputs
  attribute vec3 aLook;       // weight and signal from -1 to 1, focus
  attribute float aCorrection;
  varying float vAcross, vLight, vRest, vSignal, vWeight, vFollowed, vCorrection;

  /** The wire's path: leaves straight up, bends a little, arrives straight up. */
  vec3 path(float along) {
    float reach = (aEnd.y - aStart.y) * .42;
    float left = 1. - along;
    float angle = aWire.x * 6.28;
    vec3 bend = vec3(cos(angle), 0., sin(angle)) * .35;
    vec3 leave = aStart + vec3(0., reach, 0.) + bend;
    vec3 arrive = aEnd - vec3(0., reach, 0.) - bend.zyx * .6;
    return left * left * left * aStart
      + 3. * left * left * along * leave
      + 3. * left * along * along * arrive
      + along * along * along * aEnd;
  }

  void main() {
    float along = position.x;
    float seed = aWire.x;
    float step_ = aWire.y;
    float order = aWire.z;
    float strength = abs(aLook.y);
    float focus = aLook.z;
    float shown = min(focus, 1.);
    vAcross = position.y;
    vFollowed = smoothstep(1.4, 1.9, focus);

    // The signal passes, then smaller ones keep trickling through.
    float behind = fract(uTime * .42 + seed * 7.) * 1.7 - along;
    float trickle = behind < 0. ? 0. : smoothstep(0., .05, behind) * exp(-behind * 4.5);
    float arrived = step(step_ + .95, uFront);
    float light = (pulse(uFront - step_ - along - seed * .25, 3.2) + uTrickle * arrived * trickle * .8) * strength;
    light = mix(light, max(light, trickle * .95), vFollowed);

    // While a neuron adds up, its inputs flash one after another.
    if (uCounted > -.5 && focus > .5) {
      float flash = exp(-(uCounted - order) * .55) * 1.25 + .3 * trickle;
      light = uCounted < order ? 0. : flash * pow(strength, .6);
    }
    light *= shown;

    // Thousands of wires leave the picture together, so each one is dimmer there.
    float crowd = focus > .7 && uCounted < -.5 ? mix(.34, 1., min(step_ * .6, 1.)) : 1.;
    if (vFollowed > .1) crowd = 1.;
    light *= mix(.62, 1., crowd);

    vCorrection = pulse(uReturn - (3. - step_ - along) - seed * .25, 3.) * aCorrection;
    light = max(light, vCorrection);
    vLight = light;
    vSignal = aLook.y;
    vWeight = aLook.x;
    vRest = shown * (.022 + .2 * abs(aLook.x)) * crowd + vFollowed * .35;

    // Electricity: the lit part of the wire jumps about, twenty times a second.
    float bit = floor(along * 12. + .5) + seed * 91.;
    float beat = floor(uTime * 20.);
    vec3 jump = vec3(random(bit + beat * 7.1), random(bit * 1.7 + beat * 3.3), random(bit * 2.3 + beat * 5.7)) - .5;
    vec3 place = path(along) + jump * .34 * min(light, 1.) * sin(3.14 * along);

    // Each wire is a flat ribbon that always faces the camera.
    vec4 here = modelViewMatrix * vec4(place, 1.);
    vec4 next = modelViewMatrix * vec4(path(along + .03), 1.);
    vec2 direction = normalize(next.xy - here.xy + 1e-5);
    float toEnds = abs(along - .5) * 2.;
    float closeness = clamp(-here.z * .09, .16, 1.);
    float width = .024 + .05 * pow(toEnds, 8.) * shown + .05 * abs(aLook.x) * shown + .13 * light + .03 * vFollowed;
    here.xy += vec2(-direction.y, direction.x) * vAcross * closeness * width;
    gl_Position = projectionMatrix * here;
  }
`

export const wireFragment = /* glsl */ `
  uniform float uNeutral, uShowWeights;
  varying float vAcross, vLight, vRest, vSignal, vWeight, vFollowed, vCorrection;

  const vec3 GOLD = vec3(.95, .62, .03);
  const vec3 GOLD_CORE = vec3(1., .9, .5);

  void main() {
    float edge = 1. - vAcross * vAcross;
    float core = exp(-vAcross * vAcross * 40.);
    float halo = exp(-vAcross * vAcross * 5.) * edge;
    bool takesAway = vSignal < 0.;

    vec3 haloColour = takesAway ? vec3(1., .17, .07) : vec3(.12, .5, 1.);
    vec3 coreColour = takesAway ? vec3(1., .64, .45) : vec3(.75, .93, 1.);
    // A followed wire with no signal has no side, so it stays gold.
    float noSide = vFollowed * step(abs(vSignal), .004);
    haloColour = mix(mix(haloColour, vec3(.4, .5, .58), uNeutral), GOLD, noSide);
    coreColour = mix(mix(coreColour, vec3(.8, .88, .92), uNeutral), GOLD_CORE, noSide);

    vec3 weightColour = (vWeight < 0. ? vec3(1., .3, .18) : vec3(.25, .62, 1.)) * 3.4;
    vec3 restColour = mix(vec3(.38, .46, .54), weightColour, uShowWeights);
    vec3 followedColour = mix(haloColour, vec3(.95, .7, .15), noSide);
    vec3 rest = mix(restColour, followedColour, vFollowed) * vRest * edge;

    float correcting = clamp(vCorrection * 3., 0., 1.);
    vec3 lit = mix(haloColour, GOLD, correcting) * halo * .75 + mix(coreColour, GOLD_CORE, correcting) * core;
    gl_FragColor = vec4(rest + lit * vLight, 1.);
  }
`

const neuronAttributes = /* glsl */ `
  attribute vec3 aPlace;
  attribute vec3 aNeuron;     // seed, step it belongs to, 1 for the neuron we are inside
  attribute vec2 aLook;       // glow from 0 to 1, focus

  float glow() {
    float reached = smoothstep(aNeuron.y - .12, aNeuron.y + .12, uFront);
    return abs(aLook.x) * reached * (1. - uNeutral);
  }
`

export const neuronVertex = /* glsl */ `
  ${shared}
  ${neuronAttributes}
  varying vec3 vNormal_, vToEye;
  varying float vGlow, vShown, vOpen, vEntered;

  void main() {
    float bumps = aNeuron.x * 60.;
    vec3 p = position;
    float radius = 1.
      + .13 * sin(p.x * 3. + bumps) * sin(p.y * 3.4 + bumps * 1.3)
      + .1 * sin(p.z * 4. + bumps * 2.);
    vEntered = aNeuron.z;
    vOpen = uOpen * vEntered;
    vGlow = glow();
    vShown = aLook.y;
    float size = .25 + .05 * aNeuron.x + .09 * vGlow + .1 * vEntered;
    vec4 here = modelViewMatrix * vec4(aPlace + p * radius * smoothstep(0., .45, vShown) * size, 1.);
    vNormal_ = normalize(normalMatrix * normalize(p * radius));
    vToEye = normalize(-here.xyz);
    gl_Position = projectionMatrix * here;
  }
`

export const neuronFragment = /* glsl */ `
  varying vec3 vNormal_, vToEye;
  varying float vGlow, vShown, vOpen, vEntered;

  void main() {
    float facing = dot(vNormal_, vToEye);
    // An open neuron loses the side that faces you, so you can look in.
    if (vOpen > .01 && facing > 1.02 - vOpen * .62) discard;
    float sun = max(dot(vNormal_, normalize(vec3(.4, .9, .5))), 0.);
    float rim = pow(1. - max(facing, 0.), 2.);
    vec3 colour = vec3(.20, .22, .26) * (.35 + sun) + vec3(.35, .5, .62) * rim * .7;
    colour += vec3(.42, .82, 1.) * vGlow * (1.25 - rim * .5);
    colour += vec3(.9, .62, .1) * vEntered * rim * .9;
    if (!gl_FrontFacing) colour = vec3(.05, .07, .09);
    gl_FragColor = vec4(colour * vShown, 1.);
  }
`

export const haloVertex = /* glsl */ `
  ${shared}
  ${neuronAttributes}
  varying vec2 vPlace;
  varying float vGlow;

  void main() {
    vPlace = position.xy;
    vGlow = glow() * aLook.y * (1. - uOpen * aNeuron.z);
    vec4 here = modelViewMatrix * vec4(aPlace, 1.);
    here.xy += vPlace * 1.25 * step(.04, vGlow);
    gl_Position = projectionMatrix * here;
  }
`

export const haloFragment = /* glsl */ `
  varying vec2 vPlace;
  varying float vGlow;

  void main() {
    float near = max(0., 1. - length(vPlace));
    gl_FragColor = vec4(vec3(.2, .6, 1.) * vGlow * near * near * near * .8, 1.);
  }
`

export const pixelVertex = /* glsl */ `
  attribute vec3 aPlace;
  attribute vec3 aLook;       // the pixel's number, how brightly to show it, 1 if followed
  varying vec3 vNormal_, vLook;

  void main() {
    vNormal_ = normal;
    vLook = aLook;
    vec3 p = position * vec3(.82, .16 + .5 * aLook.x, .82);
    p.y += .25 * aLook.x;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(aPlace + p, 1.);
  }
`

export const pixelFragment = /* glsl */ `
  varying vec3 vNormal_, vLook;

  void main() {
    float sun = .55 + .45 * vNormal_.y;
    vec3 colour = mix(vec3(.045, .06, .075), vec3(.86, .95, 1.), vLook.x) * sun;
    colour = mix(colour, vec3(1., .79, .24) * sun, vLook.z * .85);
    gl_FragColor = vec4(colour * vLook.y, 1.);
  }
`

export const totalGlowVertex = /* glsl */ `
  varying vec2 vPlace;

  void main() {
    vPlace = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`

export const totalGlowFragment = /* glsl */ `
  uniform vec3 uColour;
  varying vec2 vPlace;

  void main() {
    float near = max(0., 1. - length(vPlace));
    gl_FragColor = vec4(uColour * near * near * .9, 1.);
  }
`
