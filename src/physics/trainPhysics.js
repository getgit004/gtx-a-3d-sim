export class TrainPhysics {
  constructor(spec) {
    this.spec = spec;
    this.reset();
  }

  reset() {
    this.z = 0;
    this.speed = 0;
    this.accel = 0;
    this.latG = 0;
    this.notch = 0;
    this.bcBar = 2.8;
    this.mrBar = 8.8;
    this.atcOn = true;
    this.doorsOpen = false;
    this.reverser = 1;
    this.overspeedSec = 0;
    this.harshBrakeCount = 0;
    this.elapsedSec = 0;
    this.t = 0;
    this.prevYaw = 0;
  }

  setNotch(val) {
    const clamped = Math.max(-5, Math.min(4, val));
    if (this.doorsOpen && clamped > 0) return { blocked: true };
    const prev = this.notch;
    this.notch = clamped;
    let harsh = false;
    if (prev >= 0 && clamped <= -4 && this.speed > 45) {
      this.harshBrakeCount++;
      harsh = true;
    }
    return { changed: clamped !== prev, prev, next: clamped, harsh };
  }

  step(dt, sample) {
    this.t += dt;
    this.elapsedSec += dt;
    const s = this.spec;
    const maxCap = s.designMaxSpeed || s.maxSpeed;
    const vMs = this.speed / 3.6;

    const targetBC = this.notch < 0 ? (this.notch === -5 ? 4.8 : Math.abs(this.notch) * 0.9) : 0;
    this.bcBar += (targetBC - this.bcBar) * Math.min(1, dt * 4.2);
    this.mrBar = 8.5 + Math.sin(this.t * 0.7) * 0.1 - this.bcBar * 0.035;

    let net = 0;
    if (this.notch > 0) {
      const ratio = this.notch / 4;
      const taper = this.speed <= s.powerSpeed ? 1.0 : Math.max(0.28, s.powerSpeed / this.speed);
      net += s.accel * ratio * taper;
    } else if (this.notch < 0) {
      const maxB = this.notch === -5 ? s.ebDecel : s.brakeDecel;
      net -= maxB * Math.min(1.0, this.bcBar / 3.4);
    }

    if (this.speed > 0.1) {
      net -= (s.dragA + s.dragB * this.speed + s.dragC * this.speed * this.speed) * 0.36;
    }

    net += -9.81 * Math.sin(sample.pitch) * 0.65;

    const dYaw = (sample.yaw - this.prevYaw) / Math.max(0.016, dt);
    this.prevYaw = sample.yaw;
    this.latG = Math.max(-1.8, Math.min(1.8, dYaw * vMs * 0.25));

    const limit = Math.min(s.maxSpeed, sample.limit);
    const over = this.speed > limit + 2;
    if (over) {
      this.overspeedSec += dt;
      if (this.atcOn && this.speed > limit + 4) {
        net = Math.min(net, -0.85);
      }
    }

    this.accel = net;
    let nextVms = vMs + net * dt;
    if (nextVms < 0) nextVms = 0;
    if (nextVms > maxCap / 3.6) nextVms = maxCap / 3.6;

    this.speed = nextVms * 3.6;
    this.z = Math.max(0, this.z + nextVms * dt * this.reverser);

    return { limit, over, latG: this.latG };
  }
}
