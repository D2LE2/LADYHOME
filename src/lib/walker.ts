import { move, roomAt, type Built } from "./layout";

/** Estado del visitante en el recorrido: posición, mirada y entradas (teclado, joystick, arrastre). */
export class Walker {
  x: number;
  z: number;
  yaw: number;
  pitch = -0.04;
  bob = 0;
  private target: { x: number; z: number } | null = null;
  private keys = new Set<string>();
  private joy = { x: 0, y: 0 };
  private look = { dx: 0, dy: 0 };

  constructor(private b: Built) {
    this.x = b.start.x;
    this.z = b.start.z;
    this.yaw = b.start.yaw;
  }

  press(k: string) {
    this.keys.add(k);
  }
  release(k: string) {
    this.keys.delete(k);
  }
  clearKeys() {
    this.keys.clear();
  }
  setJoy(x: number, y: number) {
    this.joy = { x, y };
  }
  addLook(dx: number, dy: number) {
    this.look.dx += dx;
    this.look.dy += dy;
  }
  goTo(x: number, z: number) {
    this.target = { x, z };
  }
  room() {
    return roomAt(this.b, this.x, this.z);
  }

  update(dtRaw: number) {
    const dt = Math.min(dtRaw, 0.05);
    this.yaw -= this.look.dx * 0.0042;
    this.pitch = Math.max(-1.1, Math.min(1.1, this.pitch - this.look.dy * 0.0036));
    this.look = { dx: 0, dy: 0 };

    if (this.target) {
      const dx = this.target.x - this.x;
      const dz = this.target.z - this.z;
      if (Math.hypot(dx, dz) < 0.05) this.target = null;
      else {
        const k = Math.min(1, dt * 4);
        this.x += dx * k;
        this.z += dz * k;
      }
      return;
    }

    const k = this.keys;
    let f = (k.has("w") || k.has("arrowup") ? 1 : 0) - (k.has("s") || k.has("arrowdown") ? 1 : 0) - this.joy.y;
    let s = (k.has("d") ? 1 : 0) - (k.has("a") ? 1 : 0) + this.joy.x;
    if (k.has("arrowleft")) this.yaw += dt * 1.8;
    if (k.has("arrowright")) this.yaw -= dt * 1.8;
    const len = Math.hypot(f, s);
    if (len > 1) {
      f /= len;
      s /= len;
    }
    const speed = (k.has("shift") ? 3.4 : 2.1) * dt;
    const fx = -Math.sin(this.yaw);
    const fz = -Math.cos(this.yaw);
    const rx = Math.cos(this.yaw);
    const rz = -Math.sin(this.yaw);
    let mx = (fx * f + rx * s) * speed;
    let mz = (fz * f + rz * s) * speed;
    const steps = Math.ceil(Math.max(Math.abs(mx), Math.abs(mz)) / 0.08) || 1;
    mx /= steps;
    mz /= steps;
    for (let i = 0; i < steps; i++) {
      const n = move(this.b, this.x, this.z, mx, mz);
      this.x = n.x;
      this.z = n.z;
    }
    if (len > 0.05) this.bob += dt * 9;
  }
}
