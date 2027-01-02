/**
 * GTX-A EMU-180 물리 시뮬레이션 엔진
 * - 정출력/정토크 견인 곡선
 * - 데이비스 주행저항 (공기/구름저항)
 * - 구배(‰) 중력 가속/감속
 * - 공기제동통(BC) / 주공기압(MR) 응답 지연
 * - ATC/ATP 자동 속도 보호
 */
export class TrainPhysics {
  constructor(spec) {
    this.spec = spec;
    this.reset();
  }

  reset() {
    this.z = 0;            // 현재 진행 거리 (m)
    this.speed = 0;        // km/h
    this.accel = 0;        // m/s²
    this.notch = 0;        // -5(EB), -4~-1(B4~B1), 0(N), 1~4(P1~P4)
    this.bcBar = 2.8;      // 제동통 압력 (bar)
    this.mrBar = 8.8;      // 주공기압 (bar)
    this.atcOn = true;
    this.doorsOpen = false;
    this.reverser = 1; // 1: 전진(F), -1: 후진(R)
    this.overspeedSec = 0;
    this.harshBrakeCount = 0;
    this.elapsedSec = 0;
    this.t = 0;
  }

  setNotch(val) {
    const clamped = Math.max(-5, Math.min(4, val));
    if (this.sigEb && this.speed > 0.1) return { blocked: true, sigEbLocked: true };
    if (this.sigEb && this.speed <= 0.1 && clamped !== -5) this.sigEb = false;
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

    // 공기제동통 압력 응답 지연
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

    // 주행저항 (Davis)
    if (this.speed > 0.1) {
      net -= (s.dragA + s.dragB * this.speed + s.dragC * this.speed * this.speed) * 0.36;
    }

    // 구배(‰) 중력 영향
    net += -9.81 * Math.sin(sample.pitch) * 0.65;

    // 신호 과속 보호 (운정중앙~수서 ATP: 180제한/185 초과 EB | 수서~동탄 TVM430: 170제한/limit+15 초과 EB!)
    const isTvm = this.z >= 14600;
    const sigMax = isTvm ? 170 : 180;
    const limit = Math.min(sigMax, sample.limit);
    const ebThreshold = isTvm ? (limit + 15) : 185;
    const over = this.speed > limit + 2;
    if (over) {
      this.overspeedSec += dt;
      if (this.atcOn && this.speed > ebThreshold) {
        this.notch = -5;
        this.sigEb = true;
      }
    }
    if (this.sigEb) {
      this.notch = -5;
      net = Math.min(net, -s.ebDecel);
    }

    this.accel = net;
    let nextVms = vMs + net * dt;
    if (nextVms < 0) nextVms = 0;
    if (nextVms > maxCap / 3.6) nextVms = maxCap / 3.6;

    this.speed = nextVms * 3.6;
    this.z = Math.max(0, this.z + nextVms * dt * this.reverser);

    return { limit, over };
  }
}
