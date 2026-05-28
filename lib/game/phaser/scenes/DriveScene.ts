import Phaser from "phaser";
import {
  GAME_CORRECT_TO_WIN,
  GAME_LOSE_ON_MISTAKE,
  GAME_TIMER_SECONDS,
  GAME_VERSION,
  type GameAnalyticsCallbacks,
  type GameAnswerOutcome,
  type GameOptionId,
  type GameQuestion,
  type GameResult,
} from "../../types";
import { UI } from "../ui/gameUiStyles";
import {
  addFittedText,
  applyFittedText,
  clamp,
  computeGateDimensions,
  type GateDimensions,
} from "../ui/phaserUiHelpers";
import {
  getRoadWidthFromRoute,
  getRouteTileDisplaySize,
  ROUTE_ASSET,
} from "../routeLayout";
import {
  DOM_BUTTON_REGISTRY_KEY,
  type DomButtonState,
} from "../../domButton";

const HUD_BOTTOM = 130;
const GAME_BUTTON_HEIGHT = 50;

type Phase = "start" | "playing" | "feedback" | "won" | "lost";

export class DriveScene extends Phaser.Scene {
  private questions: GameQuestion[] = [];
  private analytics!: GameAnalyticsCallbacks;

  private phase: Phase = "start";
  private questionIndex = 0;
  private correctCount = 0;
  private wrongCount = 0;
  private timeLeft = GAME_TIMER_SECONDS;
  private selectedLane: GameOptionId | null = null;
  private selectionLocked = false;
  private hasStarted = false;
  private hasCompleted = false;

  private roadSpeed = 90;
  private baseRoadSpeed = 90;
  private boostTimer = 0;

  private car!: Phaser.GameObjects.Image;
  private gateA!: Phaser.GameObjects.Container;
  private gateB!: Phaser.GameObjects.Container;
  private gateScrollOffset = 0;
  private gatesActive = false;

  private hudCorrect!: Phaser.GameObjects.Text;
  private hudWrong!: Phaser.GameObjects.Text;
  private hudTimer!: Phaser.GameObjects.Text;
  private questionText!: Phaser.GameObjects.Text;
  private hudBg!: Phaser.GameObjects.Rectangle;
  private qBg!: Phaser.GameObjects.Rectangle;
  private dividerLeft!: Phaser.GameObjects.Rectangle;
  private dividerRight!: Phaser.GameObjects.Rectangle;

  private roadContainer!: Phaser.GameObjects.Container;
  private routeTileA!: Phaser.GameObjects.Image;
  private routeTileB!: Phaser.GameObjects.Image;
  private hudBackdrop!: Phaser.GameObjects.Rectangle;
  private roadAreaBackdrop!: Phaser.GameObjects.Rectangle;
  private lastRouteSegH = 0;
  private lastLayoutW = 0;
  private lastLayoutH = 0;

  private overlayContainer!: Phaser.GameObjects.Container;
  private instructorContainer!: Phaser.GameObjects.Container;
  private timerEvent?: Phaser.Time.TimerEvent;
  private quickFeedbackTimeout?: ReturnType<typeof setTimeout>;

  private currentLaneX = 0;
  private domButtonCallbacks = new Map<number, () => void>();
  private domButtonToken = 0;

  constructor() {
    super({ key: "DriveScene" });
  }

  private get w(): number {
    return this.scale.width;
  }

  private get h(): number {
    return this.scale.height;
  }

  private get roadCenter(): number {
    return this.w / 2;
  }

  private get roadAreaHeight(): number {
    return this.roadBottom - this.roadTop;
  }

  private get routeTileSize(): { width: number; height: number } {
    return getRouteTileDisplaySize(this.w);
  }

  private get routeDisplayWidth(): number {
    return this.routeTileSize.width;
  }

  private get routeSegmentHeight(): number {
    return this.routeTileSize.height;
  }

  private get roadWidth(): number {
    return getRoadWidthFromRoute(this.routeDisplayWidth);
  }

  private get laneAX(): number {
    return this.roadCenter - this.roadWidth / 4;
  }

  private get laneBX(): number {
    return this.roadCenter + this.roadWidth / 4;
  }

  private get roadTop(): number {
    return HUD_BOTTOM;
  }

  private get roadBottom(): number {
    return this.h;
  }

  private get carY(): number {
    return clamp(this.h * 0.78, this.h - 160, this.h - 108);
  }

  private get gateHitY(): number {
    return this.carY - clamp(this.h * 0.07, 50, 80);
  }

  private get gateDims(): GateDimensions {
    return computeGateDimensions(this.roadWidth, this.h);
  }

  create() {
    this.questions = this.game.registry.get("questions") as GameQuestion[];
    this.analytics = this.game.registry.get("analytics") as GameAnalyticsCallbacks;

    this.createRouteLayer();
    this.createCar();
    this.createGates();
    this.createHud();
    this.createOverlayLayer();
    this.setupInput();
    this.game.registry.set(DOM_BUTTON_REGISTRY_KEY, []);
    this.applyLayout();
    this.scale.on("resize", this.applyLayout, this);

    this.showStartScreen();
  }

  shutdown() {
    this.scale.off("resize", this.applyLayout, this);
    this.timerEvent?.remove(false);
    this.clearQuickFeedbackTimeout();
    this.clearDomButtons();
  }

  /** DOM overlay on touch devices — canvas buttons miss taps on mobile Safari. */
  invokeDomButton(token: number) {
    const fn = this.domButtonCallbacks.get(token);
    if (!fn) return;
    this.clearDomButtons();
    fn();
  }

  private useDomButtons(): boolean {
    return this.game.registry.get("domButtonOverlay") === true;
  }

  private registerDomButton(
    label: string,
    centerX: number,
    centerY: number,
    width: number,
    height: number,
    onClick: () => void,
  ) {
    const token = ++this.domButtonToken;
    this.domButtonCallbacks.set(token, onClick);

    const entry: DomButtonState = {
      token,
      label,
      centerX,
      centerY,
      width,
      height,
    };

    const current =
      (this.game.registry.get(DOM_BUTTON_REGISTRY_KEY) as DomButtonState[] | undefined) ??
      [];
    this.game.registry.set(DOM_BUTTON_REGISTRY_KEY, [...current, entry]);
  }

  private clearDomButtons() {
    this.domButtonCallbacks.clear();
    this.game.registry.set(DOM_BUTTON_REGISTRY_KEY, []);
  }

  private applyLayout = () => {
    if (!this.hudBg) return;
    if (this.w === this.lastLayoutW && this.h === this.lastLayoutH) return;
    this.lastLayoutW = this.w;
    this.lastLayoutH = this.h;

    this.hudBg.setPosition(this.w / 2, 34).setSize(this.w - 20, 52);
    this.hudCorrect.setPosition(28, 34);
    this.hudWrong.setPosition(this.w / 2, 34);
    this.hudTimer.setPosition(this.w - 28, 34);
    this.dividerLeft.setPosition(this.w * 0.33, 34);
    this.dividerRight.setPosition(this.w * 0.67, 34);
    this.qBg.setPosition(this.w / 2, 98).setSize(this.w - 20, 62);
    const prompt =
      this.questions[this.questionIndex]?.prompt ?? this.questionText.text;
    applyFittedText(this.questionText, prompt, {
      fontFamily: UI.font,
      color: UI.ink,
      fontStyle: "bold",
      align: "center",
      startSize: 16,
      minSize: 12,
      maxWidth: this.w - 44,
      maxHeight: 52,
      originX: 0.5,
      originY: 0.5,
    });
    this.questionText.setPosition(this.w / 2, 98);

    this.layoutRouteLayer();

    this.gateA.setX(this.laneAX);
    this.gateB.setX(this.laneBX);
    this.layoutGate(this.gateA);
    this.layoutGate(this.gateB);

    this.car.setY(this.carY);
    this.car.setDisplaySize(
      clamp(this.w * 0.08, 64, 96),
      clamp(this.h * 0.11, 84, 120),
    );

    if (this.selectedLane === "A") {
      this.car.setX(this.laneAX);
      this.currentLaneX = this.laneAX;
    } else if (this.selectedLane === "B") {
      this.car.setX(this.laneBX);
      this.currentLaneX = this.laneBX;
    } else {
      this.car.setX(this.laneAX);
      this.currentLaneX = this.laneAX;
    }
  };

  update(_time: number, delta: number) {
    if (this.phase !== "playing") return;

    const dt = delta / 1000;

    if (this.boostTimer > 0) {
      this.boostTimer -= dt;
      if (this.boostTimer <= 0) {
        this.roadSpeed = this.baseRoadSpeed;
      }
    }

    if (this.gatesActive) {
      this.gateScrollOffset += this.roadSpeed * dt;
      this.updateGatePositions();

      if (this.gateA.y >= this.gateHitY) {
        this.resolveGateCollision();
      }
    }

    this.scrollRoute(dt);
    this.bobCar();
  }

  private createRouteLayer() {
    this.hudBackdrop = this.add
      .rectangle(this.w / 2, this.roadTop / 2, this.w, this.roadTop, 0x071d2c, 1)
      .setDepth(15);

    this.roadAreaBackdrop = this.add
      .rectangle(
        this.w / 2,
        this.roadTop + this.roadAreaHeight / 2,
        this.w,
        this.roadAreaHeight,
        0x071d2c,
        1,
      )
      .setDepth(0);

    if (this.textures.exists(ROUTE_ASSET.key)) {
      this.textures
        .get(ROUTE_ASSET.key)
        .setFilter(Phaser.Textures.FilterMode.NEAREST);
    }

    this.roadContainer = this.add.container(0, 0).setDepth(1);

    const { width: segW, height: segH } = this.routeTileSize;
    this.routeTileA = this.add
      .image(this.w / 2, this.roadTop + segH / 2, ROUTE_ASSET.key)
      .setDisplaySize(segW, segH)
      .setOrigin(0.5, 0.5);
    this.routeTileB = this.add
      .image(this.w / 2, this.roadTop + segH * 1.5, ROUTE_ASSET.key)
      .setDisplaySize(segW, segH)
      .setOrigin(0.5, 0.5);

    this.roadContainer.add([this.routeTileA, this.routeTileB]);
    this.lastRouteSegH = segH;
  }

  private layoutRouteLayer() {
    if (!this.roadContainer || !this.routeTileA) return;

    const { width: segW, height: segH } = this.routeTileSize;

    this.hudBackdrop?.setPosition(this.w / 2, this.roadTop / 2);
    this.hudBackdrop?.setSize(this.w, this.roadTop);
    this.roadAreaBackdrop?.setPosition(
      this.w / 2,
      this.roadTop + this.roadAreaHeight / 2,
    );
    this.roadAreaBackdrop?.setSize(this.w, this.roadAreaHeight);

    const prevSegH = this.lastRouteSegH;
    if (prevSegH > 0 && Math.abs(prevSegH - segH) > 0.5) {
      const ratio = segH / prevSegH;
      const anchor = this.roadTop;
      this.routeTileA.setY(anchor + (this.routeTileA.y - anchor) * ratio);
      this.routeTileB.setY(anchor + (this.routeTileB.y - anchor) * ratio);
    } else if (prevSegH === 0) {
      this.routeTileA.setY(this.roadTop + segH / 2);
      this.routeTileB.setY(this.roadTop + segH * 1.5);
    }

    this.lastRouteSegH = segH;

    this.routeTileA.setX(this.w / 2);
    this.routeTileB.setX(this.w / 2);
    this.routeTileA.setDisplaySize(segW, segH);
    this.routeTileB.setDisplaySize(segW, segH);
  }

  private scrollRoute(dt: number) {
    const scroll = this.roadSpeed * dt;
    const segH = this.routeTileA.displayHeight;

    this.routeTileA.y += scroll;
    this.routeTileB.y += scroll;

    const topEdge = this.roadTop - segH / 2;
    if (this.routeTileA.y - segH / 2 > this.roadBottom) {
      this.routeTileA.y = this.routeTileB.y - segH;
    }
    if (this.routeTileB.y - segH / 2 > this.roadBottom) {
      this.routeTileB.y = this.routeTileA.y - segH;
    }
    if (this.routeTileA.y + segH / 2 < topEdge) {
      this.routeTileA.y = this.routeTileB.y + segH;
    }
    if (this.routeTileB.y + segH / 2 < topEdge) {
      this.routeTileB.y = this.routeTileA.y + segH;
    }
  }

  private createCar() {
    this.car = this.add
      .image(this.laneAX, this.carY, "car")
      .setDisplaySize(clamp(this.w * 0.08, 64, 96), clamp(this.h * 0.11, 84, 120))
      .setOrigin(0.5, 0.5)
      .setDepth(10);
    this.currentLaneX = this.laneAX;
  }

  private createGates() {
    this.gateA = this.createGateContainer(this.laneAX, "A");
    this.gateB = this.createGateContainer(this.laneBX, "B");
    this.hideGates();
  }

  private createGateContainer(x: number, label: GameOptionId) {
    const container = this.add.container(x, this.roadTop - 40).setDepth(5);

    const shadow = this.add.rectangle(3, 4, 10, 10, 0x000000, 0.28);
    const bg = this.add
      .rectangle(0, 0, 10, 10, UI.gateNeutralFill, 1)
      .setStrokeStyle(3, UI.gateNeutralStroke);
    const badge = this.add
      .rectangle(0, 0, 10, 10, UI.navy, 1)
      .setStrokeStyle(2, UI.yellow);
    const labelText = this.add
      .text(0, 0, label, {
        fontFamily: UI.font,
        fontSize: "22px",
        fontStyle: "bold",
        color: "#ffc400",
      })
      .setOrigin(0.5);
    const optionText = this.add
      .text(0, 0, "", {
        fontFamily: UI.font,
        fontSize: "14px",
        color: UI.ink,
        align: "center",
        wordWrap: { width: 80, useAdvancedWrap: true },
      })
      .setOrigin(0.5, 0);
    const resultIcon = this.add
      .text(0, 0, "", {
        fontFamily: UI.font,
        fontSize: "22px",
        fontStyle: "bold",
        color: "#ffffff",
      })
      .setOrigin(0.5)
      .setVisible(false);

    container.add([shadow, bg, badge, labelText, optionText, resultIcon]);
    container.setData("shadow", shadow);
    container.setData("bg", bg);
    container.setData("badge", badge);
    container.setData("labelText", labelText);
    container.setData("optionText", optionText);
    container.setData("resultIcon", resultIcon);
    container.setData("label", label);
    container.setData("optionTextValue", "");

    this.layoutGate(container);
    return container;
  }

  private layoutGate(gate: Phaser.GameObjects.Container) {
    const dims = this.gateDims;
    const label = gate.getData("label") as GameOptionId;
    const optionValue = (gate.getData("optionTextValue") as string) || "";

    const shadow = gate.getData("shadow") as Phaser.GameObjects.Rectangle;
    const bg = gate.getData("bg") as Phaser.GameObjects.Rectangle;
    const badge = gate.getData("badge") as Phaser.GameObjects.Rectangle;
    const labelText = gate.getData("labelText") as Phaser.GameObjects.Text;
    const optionText = gate.getData("optionText") as Phaser.GameObjects.Text;
    const resultIcon = gate.getData("resultIcon") as Phaser.GameObjects.Text;

    shadow.setSize(dims.width, dims.height);
    bg.setSize(dims.width, dims.height);

    const badgeSize = dims.badgeSize;
    badge.setSize(badgeSize, badgeSize);

    const labelFontSize = clamp(badgeSize * 0.52, 18, 28);
    labelText.setFontSize(labelFontSize);

    if (dims.horizontalLayout) {
      const badgeX = -dims.width / 2 + dims.padding + badgeSize / 2;
      badge.setPosition(badgeX, -dims.height / 2 + dims.padding + badgeSize / 2);
      labelText.setPosition(badgeX, -dims.height / 2 + dims.padding + badgeSize / 2);

      const textAreaWidth = dims.width - badgeSize - dims.padding * 3;
      const textAreaHeight = dims.height - dims.padding * 2;
      const textX = badgeX + badgeSize / 2 + dims.padding + textAreaWidth / 2;
      const textY = -dims.height / 2 + dims.padding;

      optionText.setPosition(textX, textY);
      applyFittedText(optionText, optionValue, {
        fontFamily: UI.font,
        color: UI.ink,
        align: "center",
        startSize: clamp(dims.height * 0.17, 13, 20),
        minSize: 10,
        maxWidth: textAreaWidth,
        maxHeight: textAreaHeight,
        originX: 0.5,
        originY: 0,
      });
    } else {
      const badgeY = -dims.height / 2 + dims.padding + badgeSize / 2;
      badge.setPosition(0, badgeY);
      labelText.setPosition(0, badgeY);

      const textAreaWidth = dims.width - dims.padding * 2;
      const textAreaHeight =
        dims.height - badgeSize - dims.padding * 3;
      const textY = badgeY + badgeSize / 2 + dims.padding;

      optionText.setPosition(0, textY);
      applyFittedText(optionText, optionValue, {
        fontFamily: UI.font,
        color: UI.ink,
        align: "center",
        startSize: clamp(dims.height * 0.15, 12, 18),
        minSize: 10,
        maxWidth: textAreaWidth,
        maxHeight: textAreaHeight,
        originX: 0.5,
        originY: 0,
      });
    }

    resultIcon.setPosition(
      dims.width / 2 - dims.padding - 4,
      -dims.height / 2 + dims.padding + badgeSize / 2,
    );
    resultIcon.setFontSize(clamp(badgeSize * 0.55, 18, 26));

    gate.setData("gateWidth", dims.width);
    gate.setData("gateHeight", dims.height);
    void label;
  }

  private createHud() {
    this.hudBg = this.add
      .rectangle(this.w / 2, 34, this.w - 20, 52, UI.navy, 0.96)
      .setStrokeStyle(2, UI.laneBorder, 0.85)
      .setDepth(20);

    this.hudCorrect = this.add
      .text(28, 34, "", {
        fontFamily: UI.font,
        fontSize: "14px",
        fontStyle: "bold",
        color: UI.greenText,
      })
      .setOrigin(0, 0.5)
      .setDepth(21);

    this.hudWrong = this.add
      .text(this.w / 2, 34, "", {
        fontFamily: UI.font,
        fontSize: "14px",
        fontStyle: "bold",
        color: UI.redText,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(21);

    this.hudTimer = this.add
      .text(this.w - 28, 34, "", {
        fontFamily: UI.font,
        fontSize: "17px",
        fontStyle: "bold",
        color: "#ffc400",
      })
      .setOrigin(1, 0.5)
      .setDepth(21);

    this.dividerLeft = this.add
      .rectangle(this.w * 0.33, 34, 1, 32, UI.laneBorder, 0.35)
      .setDepth(21);
    this.dividerRight = this.add
      .rectangle(this.w * 0.67, 34, 1, 32, UI.laneBorder, 0.35)
      .setDepth(21);

    this.qBg = this.add
      .rectangle(this.w / 2, 98, this.w - 20, 62, UI.cream, 0.98)
      .setStrokeStyle(2, UI.laneBorder, 0.55)
      .setDepth(20);

    this.questionText = addFittedText(this, this.w / 2, 98, "", {
      fontFamily: UI.font,
      color: UI.ink,
      fontStyle: "bold",
      align: "center",
      startSize: 16,
      minSize: 12,
      maxWidth: this.w - 44,
      maxHeight: 52,
      originX: 0.5,
      originY: 0.5,
    }).setDepth(21);

    this.updateHud();
  }

  private createOverlayLayer() {
    this.overlayContainer = this.add.container(0, 0).setDepth(100);
    this.instructorContainer = this.add.container(0, 0).setDepth(50).setVisible(false);
    this.input.setTopOnly(true);
  }

  private setupInput() {
    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      if (this.phase !== "playing" || this.selectionLocked) return;
      const lane: GameOptionId = pointer.x < this.w / 2 ? "A" : "B";
      this.chooseLane(lane);
    });

    const pickLaneA = () => {
      if (this.phase === "playing" && !this.selectionLocked) {
        this.chooseLane("A");
      }
    };
    const pickLaneB = () => {
      if (this.phase === "playing" && !this.selectionLocked) {
        this.chooseLane("B");
      }
    };

    const keyboard = this.input.keyboard;
    if (!keyboard) return;

    keyboard.on("keydown-LEFT", pickLaneA);
    keyboard.on("keydown-RIGHT", pickLaneB);
    keyboard.on("keydown-A", pickLaneA);
    keyboard.on("keydown-D", pickLaneB);
  }

  private chooseLane(lane: GameOptionId) {
    this.selectedLane = lane;
    const targetX = lane === "A" ? this.laneAX : this.laneBX;
    this.tweens.add({
      targets: this.car,
      x: targetX,
      duration: 180,
      ease: "Sine.easeOut",
    });
    this.currentLaneX = targetX;
    this.updateGateSelection(lane);
  }

  private updateGateSelection(lane: GameOptionId) {
    for (const gate of [this.gateA, this.gateB]) {
      const bg = gate.getData("bg") as Phaser.GameObjects.Rectangle;
      const id = gate.getData("label") as GameOptionId;
      if (id === lane) {
        bg.setStrokeStyle(4, UI.yellow);
      } else {
        bg.setStrokeStyle(3, UI.gateNeutralStroke);
      }
    }
  }

  private bobCar() {
    if (this.phase !== "playing" || this.roadSpeed <= 0) return;
    const bob = Math.sin(this.time.now / 120) * 2;
    this.car.setY(this.carY + bob);
    this.car.setAngle(Math.sin(this.time.now / 200) * 1.2);
  }

  private updateHud() {
    this.hudCorrect.setText(`Correctas ${this.correctCount}/${GAME_CORRECT_TO_WIN}`);
    this.hudWrong.setText(`Fallos ${this.wrongCount}/${GAME_LOSE_ON_MISTAKE}`);
    this.hudTimer.setText(`${this.timeLeft}s`);
    this.hudTimer.setColor(this.timeLeft <= 10 ? UI.redText : "#ffc400");
  }

  private showStartScreen() {
    this.phase = "start";
    this.clearOverlay();
    this.clearDomButtons();
    this.overlayContainer.setVisible(true);

    const bg = this.add.rectangle(this.w / 2, this.h / 2, this.w, this.h, UI.navy, 0.94);
    const title = this.add
      .text(this.w / 2, this.h / 2 - 120, "Ruta de autoescuela", {
        fontFamily: UI.font,
        fontSize: "28px",
        fontStyle: "bold",
        color: UI.white,
        align: "center",
      })
      .setOrigin(0.5);
    const subtitle = this.add
      .text(
        this.w / 2,
        this.h / 2 - 40,
        "Elige el carril correcto para seguir avanzando.\nLlega a 10 correctas antes de cometer 4 fallos.",
        {
          fontFamily: UI.font,
          fontSize: "15px",
          color: UI.light,
          align: "center",
          wordWrap: { width: this.w - 48 },
          lineSpacing: 4,
        },
      )
      .setOrigin(0.5);
    const hint = this.add
      .text(
        this.w / 2,
        this.h / 2 + 36,
        "Toca izquierda (A) o derecha (B)\nEscritorio: A/D o flechas ← →",
        {
          fontFamily: UI.font,
          fontSize: "13px",
          color: UI.muted,
          align: "center",
          lineSpacing: 4,
        },
      )
      .setOrigin(0.5);
    const startBtn = this.createGameButton(
      this.w / 2,
      this.h / 2 + 120,
      "Empezar ruta",
      () => this.startGame(),
      240,
    );

    this.overlayContainer.add([bg, title, subtitle, hint, startBtn]);
  }

  private startGame() {
    if (this.phase === "playing" && this.hasStarted) return;

    this.clearOverlay();
    this.phase = "playing";
    this.questionIndex = 0;
    this.correctCount = 0;
    this.wrongCount = 0;
    this.hasStarted = true;
    this.updateHud();

    this.analytics.onStarted({
      version: GAME_VERSION,
      questionCount: this.questions.length,
      correctToWin: GAME_CORRECT_TO_WIN,
      maxMistakes: GAME_LOSE_ON_MISTAKE,
      timerSeconds: GAME_TIMER_SECONDS,
    });

    this.loadQuestion();
  }

  private loadQuestion() {
    if (this.questionIndex >= this.questions.length) {
      this.finishGame("finished");
      return;
    }

    const question = this.questions[this.questionIndex];
    applyFittedText(this.questionText, question.prompt, {
      fontFamily: UI.font,
      color: UI.ink,
      fontStyle: "bold",
      align: "center",
      startSize: 16,
      minSize: 12,
      maxWidth: this.w - 44,
      maxHeight: 52,
      originX: 0.5,
      originY: 0.5,
    });
    this.questionText.setPosition(this.w / 2, 98);
    this.selectedLane = null;
    this.selectionLocked = false;
    this.gateScrollOffset = 0;
    this.gatesActive = true;
    this.roadSpeed = this.baseRoadSpeed;

    this.setGateOption(this.gateA, question.options[0]);
    this.setGateOption(this.gateB, question.options[1]);
    this.resetGateStyles();
    this.showGates();
    this.updateGatePositions();

    this.timeLeft = GAME_TIMER_SECONDS;
    this.updateHud();
    this.startTimer();
  }

  private setGateOption(
    gate: Phaser.GameObjects.Container,
    option: GameQuestion["options"][number],
  ) {
    gate.setData("optionTextValue", option.text);
    gate.setData("optionId", option.id);
    gate.setData("isCorrect", option.isCorrect);
    const icon = gate.getData("resultIcon") as Phaser.GameObjects.Text;
    icon.setVisible(false);
    this.layoutGate(gate);
  }

  private updateGatePositions() {
    const gateY = this.roadTop - this.gateDims.height / 2 - 20 + this.gateScrollOffset;
    this.gateA.setY(gateY);
    this.gateB.setY(gateY);
  }

  private hideGates() {
    this.gateA.setVisible(false);
    this.gateB.setVisible(false);
  }

  private showGates() {
    this.gateA.setVisible(true);
    this.gateB.setVisible(true);
  }

  private resetGateStyles() {
    for (const gate of [this.gateA, this.gateB]) {
      const bg = gate.getData("bg") as Phaser.GameObjects.Rectangle;
      const icon = gate.getData("resultIcon") as Phaser.GameObjects.Text;
      bg.setFillStyle(UI.gateNeutralFill, 1);
      bg.setStrokeStyle(3, UI.gateNeutralStroke);
      icon.setVisible(false);
    }
  }

  private startTimer() {
    this.timerEvent?.remove(false);
    this.timerEvent = this.time.addEvent({
      delay: 1000,
      loop: true,
      callback: () => {
        if (this.phase !== "playing" || this.selectionLocked) return;
        this.timeLeft -= 1;
        this.updateHud();
        if (this.timeLeft <= 0) {
          this.handleTimeout();
        }
      },
    });
  }

  private pauseTimer() {
    this.timerEvent?.remove(false);
  }

  private clearQuickFeedbackTimeout() {
    if (this.quickFeedbackTimeout === undefined) return;
    clearTimeout(this.quickFeedbackTimeout);
    this.quickFeedbackTimeout = undefined;
  }

  private resolveGateCollision() {
    if (this.selectionLocked) return;
    this.selectionLocked = true;
    this.gatesActive = false;
    this.pauseTimer();

    const question = this.questions[this.questionIndex];
    const lane = this.selectedLane ?? (this.currentLaneX <= this.roadCenter ? "A" : "B");
    const correctOption = question.options.find((o) => o.isCorrect)!;
    const isCorrect = lane === correctOption.id;

    this.flashGates(isCorrect, correctOption.id);
    if (isCorrect) {
      this.trackAnswer(question, lane, correctOption.id, "correct");
      this.handleCorrect();
    } else {
      this.trackAnswer(question, lane, correctOption.id, "wrong");
      this.handleWrong(question, correctOption.id, "wrong");
    }
  }

  private handleTimeout() {
    if (this.selectionLocked) return;
    this.selectionLocked = true;
    this.gatesActive = false;
    this.roadSpeed = 0;
    this.pauseTimer();

    const question = this.questions[this.questionIndex];
    const correctOption = question.options.find((o) => o.isCorrect)!;
    const lane = this.selectedLane ?? (this.currentLaneX <= this.roadCenter ? "A" : "B");

    this.flashBrake();
    this.trackAnswer(question, lane, correctOption.id, "timeout");
    this.handleWrong(question, correctOption.id, "timeout");
  }

  private flashGates(isCorrect: boolean, correctId: GameOptionId) {
    const selected =
      this.selectedLane ?? (this.currentLaneX <= this.roadCenter ? "A" : "B");

    for (const gate of [this.gateA, this.gateB]) {
      const bg = gate.getData("bg") as Phaser.GameObjects.Rectangle;
      const icon = gate.getData("resultIcon") as Phaser.GameObjects.Text;
      const id = gate.getData("label") as GameOptionId;

      if (id === correctId) {
        bg.setFillStyle(UI.green, isCorrect ? 1 : 0.75);
        bg.setStrokeStyle(3, UI.greenDark);
        icon.setText("✓");
        icon.setColor("#166534");
        icon.setVisible(true);
      } else if (!isCorrect && id === selected) {
        bg.setFillStyle(UI.red, 1);
        bg.setStrokeStyle(3, UI.redDark);
        icon.setText("✕");
        icon.setColor("#991b1b");
        icon.setVisible(true);
      }
    }
  }

  private flashBrake() {
    this.car.setTint(0xff6666);
    this.time.delayedCall(400, () => this.car.clearTint());
  }

  private handleCorrect() {
    this.correctCount += 1;
    this.updateHud();
    this.roadSpeed = this.baseRoadSpeed * 1.6;
    this.boostTimer = 0.8;

    if (this.correctCount >= GAME_CORRECT_TO_WIN) {
      this.time.delayedCall(600, () => this.finishGame("won"));
      return;
    }

    this.showQuickFeedback("Bien. Seguimos.", () => {
      this.questionIndex += 1;
      this.loadQuestion();
    });
  }

  private handleWrong(
    question: GameQuestion,
    correctId: GameOptionId,
    outcome: "wrong" | "timeout",
  ) {
    this.wrongCount += 1;
    this.roadSpeed = 0;
    this.updateHud();
    this.flashBrake();

    const prefix =
      outcome === "timeout"
        ? `Se acabó el tiempo. La correcta era ${correctId}.`
        : `Cuidado. La correcta era ${correctId}.`;

    if (this.wrongCount >= GAME_LOSE_ON_MISTAKE) {
      this.showInstructorFeedback(`${prefix}\n${question.explanation}`, () => {
        this.finishGame("lost");
      });
      return;
    }

    this.showInstructorFeedback(`${prefix}\n${question.explanation}`, () => {
      this.questionIndex += 1;
      this.phase = "playing";
      this.instructorContainer.setVisible(false);
      this.instructorContainer.removeAll(true);
      this.loadQuestion();
    });
  }

  private showQuickFeedback(message: string, onDone: () => void) {
    this.phase = "feedback";
    this.instructorContainer.removeAll(true);
    this.instructorContainer.setVisible(true);

    const bubbleWidth = clamp(Math.min(this.w * 0.72, 360), 220, 360);
    const bubbleHeight = 68;
    const bubbleY = this.carY - clamp(this.h * 0.12, 90, 120);

    const toast = this.add.container(this.w / 2, bubbleY);
    const bg = this.add
      .rectangle(0, 0, bubbleWidth, bubbleHeight, UI.navy, 0.96)
      .setStrokeStyle(2, UI.laneBorder, 0.75);
    const label = this.add
      .text(0, -16, "Instructor", {
        fontFamily: UI.font,
        fontSize: "11px",
        fontStyle: "bold",
        color: "#ffc400",
        letterSpacing: 1,
      })
      .setOrigin(0.5);
    const text = this.add
      .text(0, 8, message, {
        fontFamily: UI.font,
        fontSize: "15px",
        fontStyle: "bold",
        color: UI.greenText,
        align: "center",
        wordWrap: { width: bubbleWidth - 24, useAdvancedWrap: true },
      })
      .setOrigin(0.5);

    applyFittedText(text, message, {
      fontFamily: UI.font,
      color: UI.greenText,
      fontStyle: "bold",
      align: "center",
      startSize: 15,
      minSize: 12,
      maxWidth: bubbleWidth - 24,
      maxHeight: 32,
      originX: 0.5,
      originY: 0.5,
    });
    text.setPosition(0, 8);

    toast.add([bg, label, text]);
    this.instructorContainer.add(toast);

    this.clearQuickFeedbackTimeout();
    this.quickFeedbackTimeout = setTimeout(() => {
      this.quickFeedbackTimeout = undefined;
      if (this.phase !== "feedback") return;

      this.instructorContainer.setVisible(false);
      this.instructorContainer.removeAll(true);
      this.phase = "playing";
      onDone();
    }, 900);
  }

  private showInstructorFeedback(message: string, onContinue: () => void) {
    this.phase = "feedback";
    this.instructorContainer.removeAll(true);
    this.clearDomButtons();
    this.instructorContainer.setVisible(true);

    const [headline, ...rest] = message.split("\n");
    const explanation = rest.join("\n").trim();

    const panelWidth = clamp(this.w * 0.88, 280, 520);
    const panelPadding = 20;
    const headlineHeight = 48;
    const explanationMaxHeight = clamp(this.h * 0.18, 56, 96);
    const panelHeight =
      panelPadding * 2 + 28 + headlineHeight + explanationMaxHeight + 64;
    const panelY = this.h * 0.54;

    const dim = this.add.rectangle(
      this.w / 2,
      this.h / 2,
      this.w,
      this.h,
      0x000000,
      0.45,
    );

    const panel = this.add
      .rectangle(this.w / 2, panelY, panelWidth, panelHeight, UI.navySoft, 0.98)
      .setStrokeStyle(2, UI.laneBorder, 0.75);

    const instructorLabel = this.add
      .text(this.w / 2, panelY - panelHeight / 2 + panelPadding + 4, "Instructor", {
        fontFamily: UI.font,
        fontSize: "12px",
        fontStyle: "bold",
        color: "#ffc400",
        letterSpacing: 1.2,
      })
      .setOrigin(0.5, 0);

    const headlineText = addFittedText(
      this,
      this.w / 2,
      panelY - panelHeight / 2 + panelPadding + 28,
      headline,
      {
        fontFamily: UI.font,
        color: UI.redText,
        fontStyle: "bold",
        align: "center",
        startSize: 16,
        minSize: 13,
        maxWidth: panelWidth - panelPadding * 2,
        maxHeight: headlineHeight,
        originX: 0.5,
        originY: 0,
      },
    );

    const explanationText = addFittedText(
      this,
      this.w / 2,
      panelY - panelHeight / 2 + panelPadding + 28 + headlineHeight + 8,
      explanation,
      {
        fontFamily: UI.font,
        color: UI.light,
        align: "center",
        startSize: 14,
        minSize: 11,
        maxWidth: panelWidth - panelPadding * 2,
        maxHeight: explanationMaxHeight,
        originX: 0.5,
        originY: 0,
      },
    );

    const btnY = panelY + panelHeight / 2 - panelPadding - 22;
    const btn = this.createGameButton(
      this.w / 2,
      btnY,
      "Entendido",
      onContinue,
      clamp(panelWidth * 0.55, 180, 240),
    );

    this.instructorContainer.add([
      dim,
      panel,
      instructorLabel,
      headlineText,
      explanationText,
      btn,
    ]);
  }

  private trackAnswer(
    question: GameQuestion,
    selected: GameOptionId,
    correct: GameOptionId,
    outcome: GameAnswerOutcome,
  ) {
    this.analytics.onAnswered({
      version: GAME_VERSION,
      questionId: question.id,
      selectedOptionId: selected,
      correctOptionId: correct,
      outcome,
      correctCount:
        outcome === "correct" ? this.correctCount + 1 : this.correctCount,
      wrongCount: outcome === "correct" ? this.wrongCount : this.wrongCount + 1,
      questionIndex: this.questionIndex,
    });
  }

  private finishGame(result: GameResult) {
    if (this.hasCompleted) return;
    this.hasCompleted = true;
    this.phase =
      result === "won" ? "won" : result === "lost" ? "lost" : "won";
    this.pauseTimer();
    this.clearQuickFeedbackTimeout();
    this.gatesActive = false;
    this.hideGates();
    this.instructorContainer.setVisible(false);
    this.instructorContainer.removeAll(true);

    const questionsAnswered = this.correctCount + this.wrongCount;
    this.analytics.onCompleted({
      version: GAME_VERSION,
      result,
      correct: this.correctCount,
      wrong: this.wrongCount,
      questionsAnswered,
    });

    this.showResultScreen(result);
  }

  private showResultScreen(result: GameResult) {
    this.clearOverlay();
    this.clearDomButtons();
    this.overlayContainer.setVisible(true);

    const isWin = result === "won";
    const isFinished = result === "finished";
    const bg = this.add.rectangle(this.w / 2, this.h / 2, this.w, this.h, UI.navy, 0.94);
    const title = this.add
      .text(
        this.w / 2,
        this.h / 2 - 130,
        isWin
          ? "Ruta completada"
          : isFinished
            ? "Ruta terminada"
            : "Ruta interrumpida",
        {
          fontFamily: UI.font,
          fontSize: "28px",
          fontStyle: "bold",
          color: isWin ? UI.greenText : isFinished ? "#ffc400" : UI.redText,
          align: "center",
        },
      )
      .setOrigin(0.5);
    const subtitle = this.add
      .text(
        this.w / 2,
        this.h / 2 - 72,
        isWin
          ? `Llegaste a ${GAME_CORRECT_TO_WIN} correctas.`
          : isFinished
            ? `Respondiste ${this.correctCount + this.wrongCount} preguntas. Sigue practicando.`
            : `Cometiste ${this.wrongCount} fallos.`,
        {
          fontFamily: UI.font,
          fontSize: "15px",
          color: UI.light,
          align: "center",
          wordWrap: { width: this.w - 48 },
          lineSpacing: 4,
        },
      )
      .setOrigin(0.5);

    const stats = this.add
      .text(
        this.w / 2,
        this.h / 2 - 28,
        `Correctas: ${this.correctCount} · Fallos: ${this.wrongCount}`,
        {
          fontFamily: UI.font,
          fontSize: "14px",
          color: UI.muted,
        },
      )
      .setOrigin(0.5);

    const restartBtn = this.createGameButton(
      this.w / 2,
      this.h / 2 + 24,
      "Jugar otra vez",
      () => this.restartGame(),
      240,
    );
    const practiceBtn = this.createGameButton(
      this.w / 2,
      this.h / 2 + 88,
      "Practicar preguntas",
      () => this.navigateTo("/practice"),
      240,
    );
    const examBtn = this.createGameButton(
      this.w / 2,
      this.h / 2 + 152,
      "Hacer simulacro",
      () => this.navigateTo("/test"),
      240,
      UI.navySoft,
      UI.light,
      UI.laneBorder,
    );
    const exitBtn = this.createGameButton(
      this.w / 2,
      this.h / 2 + 216,
      "Salir",
      () => this.navigateTo("/"),
      240,
      UI.navySoft,
      UI.light,
      UI.laneBorder,
    );

    this.overlayContainer.add([
      bg,
      title,
      subtitle,
      stats,
      restartBtn,
      practiceBtn,
      examBtn,
      exitBtn,
    ]);
  }

  private navigateTo(path: string) {
    window.location.href = path;
  }

  private createGameButton(
    x: number,
    y: number,
    label: string,
    onClick: () => void,
    width = 240,
    fill: number = UI.yellow,
    textColor: string = UI.ink,
    stroke: number = UI.gateNeutralStroke,
  ): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    const bg = this.add
      .rectangle(0, 0, width, GAME_BUTTON_HEIGHT, fill)
      .setStrokeStyle(3, stroke);
    const text = this.add
      .text(0, 0, label, {
        fontFamily: UI.font,
        fontSize: "16px",
        fontStyle: "bold",
        color: textColor,
      })
      .setOrigin(0.5);

    container.add([bg, text]);

    const hitArea = new Phaser.Geom.Rectangle(
      -width / 2,
      -GAME_BUTTON_HEIGHT / 2,
      width,
      GAME_BUTTON_HEIGHT,
    );
    container.setInteractive(hitArea, Phaser.Geom.Rectangle.Contains);

    let activated = false;
    const activate = () => {
      if (activated) return;
      activated = true;
      container.disableInteractive();
      onClick();
    };

    container.on("pointerup", activate);
    container.on(
      "pointerdown",
      (
        _pointer: Phaser.Input.Pointer,
        _localX: number,
        _localY: number,
        event?: Event,
      ) => {
        event?.stopPropagation();
      },
    );

    if (fill === UI.yellow) {
      container.on("pointerover", () => bg.setFillStyle(UI.yellowHover));
      container.on("pointerout", () => bg.setFillStyle(UI.yellow));
    } else {
      container.on("pointerover", () => bg.setFillStyle(UI.navy));
      container.on("pointerout", () => bg.setFillStyle(fill));
    }

    if (this.useDomButtons()) {
      this.registerDomButton(
        label,
        x,
        y,
        width,
        GAME_BUTTON_HEIGHT,
        activate,
      );
    }

    return container;
  }

  private resetRouteScroll() {
    if (!this.routeTileA) return;
    const segH = this.routeSegmentHeight;
    this.routeTileA.setY(this.roadTop + segH / 2);
    this.routeTileB.setY(this.roadTop + segH * 1.5);
  }

  private restartGame() {
    this.hasCompleted = false;
    this.hasStarted = false;
    this.questionIndex = 0;
    this.correctCount = 0;
    this.wrongCount = 0;
    this.selectionLocked = false;
    this.clearQuickFeedbackTimeout();
    this.instructorContainer.setVisible(false);
    this.instructorContainer.removeAll(true);
    this.car.setPosition(this.laneAX, this.carY);
    this.car.clearTint();
    this.currentLaneX = this.laneAX;
    this.resetRouteScroll();
    this.startGame();
  }

  private clearOverlay() {
    if (!this.overlayContainer) return;
    this.overlayContainer.removeAll(true);
    this.overlayContainer.setVisible(false);
    this.clearDomButtons();
  }

  preload() {
    this.load.image("car", "/game/driving-school-car.png");
    this.load.image(ROUTE_ASSET.key, ROUTE_ASSET.path);
  }
}
