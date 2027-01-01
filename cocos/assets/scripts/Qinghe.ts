import {
  _decorator,
  Component,
  AudioSource,
  AudioClip,
  resources,
  game,
  Game,
  Sprite,
  SpriteFrame,
  Texture2D,
  sys,
  UITransform,
  Node,
  EventTouch,
  EventMouse,
  view,
  ResolutionPolicy,
} from "cc";
import { Play } from "./Play";
const { ccclass } = _decorator;
// The bundled constructor assigns these fields at runtime.
type Runtime = InstanceType<typeof Play> & {
  H: number;
  z: number;
  read: (i: number | string) => string;
  write: (i: number | string, data: string) => void;
  opening: { active: boolean; home(data: string): void };
  calc: { open: boolean; down(x: number, y: number): void };
  drawer: { active: boolean; scroll(y: number): boolean };
  planZoom?: (factor: number, x: number, y: number) => void;
  scrollHook?: (x: number, y: number) => boolean;
  panel?: unknown;
  overlay?: unknown;
};

// 每个声部拥有独立节点。读档、静音、退后台后，仍在加载的资源不能补播。
function cocosPlayer(parent: Node) {
  const failed = new Set<string>();
  return {
    start(name: string, loop: boolean, volume: number, ended: () => void) {
      if (failed.has(name)) return;
      let voice: Node | undefined;
      let source: AudioSource | undefined;
      let stopped = false;
      function stop() {
        if (stopped) return;
        stopped = true;
        if (voice?.isValid) {
          voice.off(AudioSource.EventType.ENDED, finish);
          source?.stop();
          voice.destroy();
        }
      }
      function finish() {
        stop();
        ended();
      }
      resources.load("audio/" + name, AudioClip, (err, clip) => {
        if (stopped || !parent.isValid) return;
        if (err || !clip) {
          failed.add(name);
          finish();
          return;
        }
        voice = new Node("audio-" + name);
        parent.addChild(voice);
        source = voice.addComponent(AudioSource);
        source.playOnAwake = false;
        source.clip = clip;
        source.loop = loop;
        source.volume = volume;
        voice.on(AudioSource.EventType.ENDED, finish);
        source.play();
      });
      return {
        gain(value: number) {
          volume = value;
          if (source) source.volume = value;
        },
        stop,
      };
    },
  };
}

// 新适配层。保留旧场景的脚本引用，用恢复版的帧、按压和滚动接口。
@ccclass("Qinghe")
export class Qinghe extends Component {
  private game?: Runtime;
  private sound?: ReturnType<Runtime["attachAudio"]>;
  private hideSound() { this.sound?.hide(true); }
  private showSound() { this.sound?.hide(false); }
  private tex?: Texture2D;
  private canvas!: HTMLCanvasElement;
  private elapsed = 0;
  private moved = 0;
  private active = new Set<number>();
  protected start() {
    view.setDesignResolutionSize(432, 768, ResolutionPolicy.SHOW_ALL);
    const ttApi = (globalThis as unknown as { tt?: { createCanvas?: () => HTMLCanvasElement } }).tt;
    const canvas = (this.canvas =
      typeof ttApi !== "undefined" && ttApi?.createCanvas
        ? ttApi.createCanvas()
        : document.createElement("canvas"));
    canvas.width = 864;
    canvas.height = 1536;
    const read = (i: number | string) => {
      try {
        return sys.localStorage.getItem("street-v10-" + i) || "";
      } catch {
        return "";
      }
    };
    const write = (i: number | string, data: string) => {
      try {
        sys.localStorage.setItem("street-v10-" + i, data);
      } catch {}
    };
    const p = (this.game = new Play(
      canvas.getContext("2d")!,
      (v: string) => write(0, v),
      "",
      () => {},
      true,
    ) as Runtime);
    p.H = 768;
    p.read = read;
    p.write = write;
    p.opening.home(read(0));
    this.sound = p.attachAudio(cocosPlayer(this.node));
    game.on(Game.EVENT_HIDE, this.hideSound, this);
    game.on(Game.EVENT_SHOW, this.showSound, this);
    p.draw(0);
    const tex = (this.tex = new Texture2D());
    tex.reset({
      width: 864,
      height: 1536,
      format: Texture2D.PixelFormat.RGBA8888,
    });
    tex.uploadData(canvas);
    const frame = new SpriteFrame();
    frame.texture = tex;
    const node = new Node("青禾路");
    node.layer = this.node.layer;
    this.node.addChild(node);
    const sprite = node.addComponent(Sprite);
    sprite.sizeMode = Sprite.SizeMode.CUSTOM;
    sprite.spriteFrame = frame;
    node.getComponent(UITransform)!.setContentSize(432, 768);
    const type = Node.EventType;
    const point = (e: EventTouch | EventMouse) => {
      const a = e.getUILocation();
      const size = view.getVisibleSize();
      return { x: a.x - size.width / 2 + 216, y: 384 + size.height / 2 - a.y };
    };
    node.on(type.TOUCH_START, (e: EventTouch) => {
      this.sound?.unlock();
      if (p.busy) return;
      const a = point(e);
      this.active.add(e.getID() ?? 0);
      this.moved = this.active.size > 1 ? 99 : 0;
      if (this.active.size > 1) p.pressEnd();
      else if (!p.pressStart(a.x, a.y)) p.calc.down(a.x, a.y);
    });
    node.on(type.TOUCH_MOVE, (e: EventTouch) => {
      if (p.busy || !this.active.has(e.getID() ?? 0)) return;
      const d = e.getUIDelta(),
        a = point(e),
        touches = e.getAllTouches();
      this.moved += d.length();
      if (touches.length >= 2) {
        if (e.getID() === touches[0].getID()) {
          const old = touches[0]
            .getPreviousLocation()
            .subtract(touches[1].getPreviousLocation())
            .length();
          const now = touches[0]
            .getLocation()
            .subtract(touches[1].getLocation())
            .length();
          const size = view.getVisibleSize();
          const p0 = touches[0].getUILocation(),
            p1 = touches[1].getUILocation();
          const mx = (p0.x + p1.x) / 2 - size.width / 2 + 216,
            my = 384 + size.height / 2 - (p0.y + p1.y) / 2;
          if (old > 1) p.zoom((p.z * now) / old, mx, my);
        }
        this.moved = 99;
      } else if (!p.pressMove(a.x, a.y) && this.moved > 5) p.pan(d.x, -d.y);
    });
    node.on(type.TOUCH_END, (e: EventTouch) => {
      if (!this.active.delete(e.getID() ?? 0)) return;
      const a = point(e);
      if (!p.pressEnd() && !p.busy && this.moved <= 5) p.tap(a.x, a.y);
    });
    node.on(type.TOUCH_CANCEL, () => {
      this.active.clear();
      p.pressEnd();
    });
    node.on(type.MOUSE_WHEEL, (e: EventMouse) => {
      if (p.busy || p.opening.active) return;
      const a = point(e),
        step = e.getScrollY() > 0 ? 1 : -1,
        factor = step > 0 ? 1.4 : 0.7;
      p.pressEnd();
      if (p.calc.open) return;
      if (p.planZoom && !p.drawer.active) return p.planZoom(factor, a.x, a.y);
      if (
        p.drawer.scroll(step * 42) ||
        p.scrollHook?.(0, step * 42) ||
        p.panel ||
        p.overlay
      )
        return;
      p.zoom(p.z * factor, a.x, a.y);
    });
  }
  update(dt: number) {
    this.elapsed += dt;
    if (!this.game || !this.tex || this.elapsed < 1 / 30) return;
    this.elapsed = 0;
    if (this.game.frame()) this.tex.uploadData(this.canvas);
  }
  onDestroy() {
    game.off(Game.EVENT_HIDE, this.hideSound, this);
    game.off(Game.EVENT_SHOW, this.showSound, this);
    this.hideSound();
    this.tex?.destroy();
  }
}
